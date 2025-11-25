import { GoogleGenAI, Type, FunctionDeclaration, Modality } from "@google/genai";
import { LiturgyPart, LiturgyCategory } from "../types";

// Helper to get a fresh AI client instance
const getAI = (apiKey: string) => {
  return new GoogleGenAI({ apiKey });
};

export const generateVariableParts = async (date: Date): Promise<LiturgyPart[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = getAI(process.env.API_KEY);
  const dateString = date.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const prompt = `
    You are an expert in the Byzantine Ukrainian Catholic/Orthodox Rite.
    Generate the variable parts of the Divine Liturgy (Liturgy of St. John Chrysostom) for this specific date: ${dateString}.
    
    Include:
    1. The Troparion (Tone of the week or Feast) -> Category: Entrance.
    2. The Kontakion -> Category: Entrance.
    3. The Epistle Reading -> Category: Word.
    4. The Gospel Reading -> Category: Word.
    
    Provide the output strictly in JSON format matching the schema.
    Ensure "ukrainian" text is in Cyrillic Ukrainian.
    Ensure "spanish" text is a respectful liturgical translation.
    Add "transliteration" for the Ukrainian text (Latin characters, optimized for Spanish speakers phonetic pronunciation, e.g. use 'j' for 'h' sound).
    Set "category" to either "Ritos Iniciales" or "Liturgia de la Palabra".
    Set "section" to "Lecturas Variables: [Name of Feast/Sunday]".
    Set "speaker" appropriately.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            parts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  category: { type: Type.STRING, enum: ["Ritos Iniciales", "Liturgia de la Palabra", "Liturgia Eucarística", "Ritos de Conclusión"] },
                  section: { type: Type.STRING },
                  speaker: { type: Type.STRING, enum: ["Priest", "Deacon", "Choir", "People", "Reader"] },
                  ukrainian: { type: Type.STRING },
                  spanish: { type: Type.STRING },
                  transliteration: { type: Type.STRING },
                  isVariable: { type: Type.BOOLEAN },
                },
                required: ["id", "category", "section", "speaker", "ukrainian", "spanish", "isVariable"]
              }
            }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    // Type casting the parsed JSON to match LiturgyPart interface
    const parsed = JSON.parse(jsonText);
    return parsed.parts.map((p: any) => ({
        ...p,
        category: p.category as LiturgyCategory
    })) || [];

  } catch (error) {
    console.error("Error generating liturgy parts:", error);
    throw error;
  }
};

export const explainLiturgyPart = async (textUk: string, textEs: string): Promise<string> => {
  if (!process.env.API_KEY) return "Configure API Key for explanations.";

  const ai = getAI(process.env.API_KEY);
  const prompt = `
    Explain briefly (max 2 sentences) the theological or historical significance of this liturgical text in Spanish.
    Text (UA): ${textUk}
    Text (ES): ${textEs}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text || "No se pudo generar una explicación.";
  } catch (error) {
    return "Error al conectar con el asistente.";
  }
};

/* --- LIVE API IMPLEMENTATION --- */

// Helper to convert Float32 AudioBuffer to Base64 Int16 PCM
export function base64EncodeAudio(float32Array: Float32Array): string {
  const int16Array = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    let s = Math.max(-1, Math.min(1, float32Array[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  
  let binary = '';
  const bytes = new Uint8Array(int16Array.buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const updateLiturgyPositionTool: FunctionDeclaration = {
  name: "updateLiturgyPosition",
  description: "Call this function when you identify a part of the liturgy from the audio.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      id: {
        type: Type.STRING,
        description: "The ID of the liturgy part detected.",
      },
    },
    required: ["id"],
  },
};

export interface LiveConnection {
  sendAudio: (base64PCM: string) => void;
  close: () => void;
}

export const connectLiturgyLive = async (
  apiKey: string,
  liturgyParts: LiturgyPart[],
  sampleRate: number,
  onMatch: (id: string) => void,
  onTranscript: (text: string) => void,
  onError: (error: any) => void,
  onClose: () => void
): Promise<LiveConnection> => {
  const ai = getAI(apiKey);

  const contextData = liturgyParts.map(p => ({
    id: p.id,
    ua: p.ukrainian,
    es: p.spanish,
    phon: p.transliteration
  }));

  const systemInstruction = `
    You are a liturgical tracking assistant.
    Your task is to listen to the audio stream and identify which part of the Divine Liturgy is being spoken or sung.
    
    Reference Data: ${JSON.stringify(contextData)}
    
    Instructions:
    1. Listen to the incoming audio.
    2. Compare the audio against the 'ua' (Ukrainian), 'es' (Spanish), and 'phon' (Phonetic) fields in the Reference Data.
    3. Look for melodic patterns and key phrases.
    4. When you detect a match with reasonable confidence, call the 'updateLiturgyPosition' tool with the matching 'id'.
    5. Do not generate spoken output. Only use the tool.
  `;

  try {
    const session = await ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
            systemInstruction: systemInstruction,
            tools: [{ functionDeclarations: [updateLiturgyPositionTool] }],
            // Model requires AUDIO modality config to initialize correctly
            responseModalities: [Modality.AUDIO], 
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
            },
            // Input Audio Transcription DISABLED to prevent "Internal Error" instability
        },
        callbacks: {
            onopen: () => {
                console.log("Gemini Live Session Connected");
            },
            onmessage: async (msg) => {
                if (msg.toolCall) {
                    for (const fc of msg.toolCall.functionCalls) {
                        if (fc.name === 'updateLiturgyPosition') {
                            const id = (fc.args as any).id;
                            if (id) onMatch(id);
                            
                            session.sendToolResponse({
                                functionResponses: {
                                    id: fc.id,
                                    name: fc.name,
                                    response: { result: "ok" }
                                }
                            });
                        }
                    }
                }
            },
            onclose: (e) => {
                console.log("Session closed", e);
                onClose();
            },
            onerror: (e) => {
                console.error("Session error", e);
                onError(e);
            }
        }
    });

    return {
        sendAudio: (base64PCM: string) => {
            session.sendRealtimeInput({
                media: {
                    mimeType: `audio/pcm;rate=${Math.floor(sampleRate)}`,
                    data: base64PCM
                }
            });
        },
        close: () => {
            session.close();
        }
    };

  } catch (error) {
    console.error("Failed to connect to Live API:", error);
    throw error;
  }
};
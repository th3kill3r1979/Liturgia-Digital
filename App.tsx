import React, { useState, useEffect, useRef } from 'react';
import { STATIC_LITURGY } from './constants';
import { LiturgyPart, ViewMode, ThemeSize, LiturgyCategory } from './types';
import { generateVariableParts, connectLiturgyLive, LiveConnection, base64EncodeAudio } from './services/geminiService';
import { LiturgyRow } from './components/LiturgyRow';
import { ApiKeyModal } from './components/ApiKeyModal';
import { Onboarding } from './components/Onboarding';
import { 
  BookOpen, 
  Calendar, 
  Type, 
  Languages,
  Menu,
  X,
  ChevronRight,
  Scroll,
  Mic,
  MicOff,
  Activity,
  HelpCircle,
  BarChart3,
  Ear,
  WifiOff,
  Radio
} from 'lucide-react';

const App: React.FC = () => {
  const [liturgyData, setLiturgyData] = useState<LiturgyPart[]>(STATIC_LITURGY);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Dual);
  const [textSize, setTextSize] = useState<ThemeSize>(ThemeSize.Medium);
  const [isLoadingVariable, setIsLoadingVariable] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeCategory, setActiveCategory] = useState<LiturgyCategory>(LiturgyCategory.Entrance);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Audio Tracking State
  const [isListening, setIsListening] = useState(false);
  const [activePartId, setActivePartId] = useState<string | null>(null);
  const [listeningWindowIds, setListeningWindowIds] = useState<string[]>([]); 
  const [connectionError, setConnectionError] = useState<string | null>(null);
  
  // Refs
  const liveSessionRef = useRef<LiveConnection | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const visualizerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Refs for scrolling to sections
  const entranceRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const eucharistRef = useRef<HTMLDivElement>(null);
  const conclusionRef = useRef<HTMLDivElement>(null);

  // Check for onboarding status
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenLiturgyOnboarding');
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  // Handle API Key in session storage
  useEffect(() => {
    const key = sessionStorage.getItem('GEMINI_API_KEY');
    if (key) {
      process.env.API_KEY = key;
    }
  }, []);

  // Cleanup recording on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  // Start Visualizer when isListening becomes true
  useEffect(() => {
    if (isListening) {
      drawVisualizer();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  }, [isListening]);

  const handleFinishOnboarding = () => {
    localStorage.setItem('hasSeenLiturgyOnboarding', 'true');
    setShowOnboarding(false);
  };

  const updateActivePart = (id: string | null) => {
    setActivePartId(id);
    if (id) {
        const part = liturgyData.find(p => p.id === id);
        if (part && part.category !== activeCategory) {
            setActiveCategory(part.category);
        }
    }
  };

  const handleGenerateReadings = async () => {
    if (!process.env.API_KEY) {
      setIsApiKeyModalOpen(true);
      return;
    }

    setIsLoadingVariable(true);
    try {
      const variableParts = await generateVariableParts(currentDate);
      
      setLiturgyData(prevData => {
        const newData = [...prevData];
        const placeholderIndex = newData.findIndex(p => p.id === 'variable-readings-placeholder');
        
        if (placeholderIndex !== -1 && variableParts.length > 0) {
          newData.splice(placeholderIndex, 1, ...variableParts);
        }
        return newData;
      });

    } catch (error) {
      alert("Error generando las lecturas. Verifica tu API Key o conexión.");
    } finally {
      setIsLoadingVariable(false);
    }
  };

  const startListening = async () => {
    if (!process.env.API_KEY) {
      setIsApiKeyModalOpen(true);
      return;
    }
    
    setConnectionError(null);
    setIsListening(true); 

    try {
      // 1. Initialize Audio Context
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass(); 
      
      // 2. Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: { 
              channelCount: 1,
              echoCancellation: true,
              noiseSuppression: true,
          } 
      });
      streamRef.current = stream;

      // 3. Connect to Gemini Live
      const session = await connectLiturgyLive(
          process.env.API_KEY,
          liturgyData,
          audioContext.sampleRate, 
          (matchedId) => {
              updateActivePart(matchedId);
          },
          (transcript) => {
              // Transcription disabled for stability
          },
          (error) => {
              console.error("Live API Error:", error);
              if (error.message && error.message.includes("429")) {
                  setConnectionError("Límite de cuota excedido.");
              } else if (error.message && error.message.toLowerCase().includes("internal")) {
                  setConnectionError("Error interno (reconectando...)");
              } else if (error.message && error.message.includes("voices")) {
                  setConnectionError("Error de configuración de voz.");
              } else {
                  setConnectionError("Error de conexión.");
              }
          },
          () => {
              console.log("Live Session Closed");
              stopListening();
          }
      );
      
      liveSessionRef.current = session;

      // 4. Setup Audio Processing Pipeline
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      const processor = audioContext.createScriptProcessor(4096, 1, 1);

      analyser.fftSize = 256;
      
      source.connect(analyser);
      analyser.connect(processor);
      processor.connect(audioContext.destination);

      // Add small delay to ensure session is ready before flooding with data
      setTimeout(() => {
          processor.onaudioprocess = (e) => {
              if (!liveSessionRef.current) return;
              
              const inputData = e.inputBuffer.getChannelData(0);
              const base64PCM = base64EncodeAudio(inputData);
              try {
                liveSessionRef.current.sendAudio(base64PCM);
              } catch(e) {
                // Silently ignore send errors if session closed mid-frame
              }
          };
      }, 500);

      // Store refs for cleanup
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      processorRef.current = processor;

    } catch (err) {
      console.error("Error starting live session:", err);
      setConnectionError("Error de micrófono/red.");
      setIsListening(false);
    }
  };

  const stopListening = () => {
    // 1. Stop Audio Context & Processor
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current.onaudioprocess = null;
        processorRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close().catch(console.error);
        audioContextRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
    }
    
    // 2. Close Gemini Session
    if (liveSessionRef.current) {
        try {
            liveSessionRef.current.close();
        } catch (e) { console.error("Error closing session", e)}
        liveSessionRef.current = null;
    }

    // 3. Reset State
    analyserRef.current = null;
    setIsListening(false);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
  };

  const drawVisualizer = () => {
    if (!analyserRef.current) return;
    animationFrameRef.current = requestAnimationFrame(drawVisualizer);
    if (!visualizerRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);

    let sum = 0;
    for(let i = 0; i < bufferLength; i++) sum += dataArray[i];
    const average = sum / bufferLength;
    
    const width = Math.min(100, Math.max(5, average * 1.5)); 
    visualizerRef.current.style.width = `${width}%`;
    
    if (average > 100) {
        visualizerRef.current.style.backgroundColor = '#22c55e';
    } else if (average > 50) {
        visualizerRef.current.style.backgroundColor = '#86efac';
    } else {
        visualizerRef.current.style.backgroundColor = '#d1d5db';
    }
  };

  const handleSaveApiKey = (key: string) => {
    process.env.API_KEY = key;
    sessionStorage.setItem('GEMINI_API_KEY', key);
    setIsApiKeyModalOpen(false);
  };

  const toggleViewMode = () => {
    if (viewMode === ViewMode.Dual) setViewMode(ViewMode.Ukrainian);
    else if (viewMode === ViewMode.Ukrainian) setViewMode(ViewMode.Spanish);
    else setViewMode(ViewMode.Dual);
  };

  const toggleSize = () => {
    if (textSize === ThemeSize.Medium) setTextSize(ThemeSize.Large);
    else if (textSize === ThemeSize.Large) setTextSize(ThemeSize.ExtraLarge);
    else setTextSize(ThemeSize.Medium);
  };

  const scrollToSection = (category: LiturgyCategory) => {
    setActiveCategory(category);
    setIsMobileMenuOpen(false);
    
    let ref = entranceRef;
    if (category === LiturgyCategory.Word) ref = wordRef;
    if (category === LiturgyCategory.Eucharist) ref = eucharistRef;
    if (category === LiturgyCategory.Conclusion) ref = conclusionRef;

    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getPartsByCategory = (cat: LiturgyCategory) => {
    return liturgyData.filter(p => p.category === cat);
  };

  return (
    <div className="min-h-screen bg-church-parchment flex flex-col font-sans text-church-text">
      
      {/* Onboarding Overlay */}
      {showOnboarding && <Onboarding onFinish={handleFinishOnboarding} />}

      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)}
        onSave={handleSaveApiKey}
      />
      
      {/* Help Modal */}
      {isHelpModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 relative">
             <button 
               onClick={() => setIsHelpModalOpen(false)}
               className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
             >
               <X className="w-6 h-6" />
             </button>
             <h3 className="text-xl font-display font-bold text-church-blue mb-4 flex items-center gap-2">
               <Radio className="w-5 h-5" />
               Navegación por Patrones
             </h3>
             <div className="space-y-4 text-sm text-gray-700">
                <p className="text-church-text mb-4">
                    El sistema escucha <strong>patrones clave</strong> (melodías o frases únicas) en lugar de intentar entender cada palabra.
                </p>
               <div className="flex gap-3">
                 <div className="bg-blue-50 p-2 rounded h-fit text-church-blue font-bold">1</div>
                 <p>
                   <strong>Detecta el lugar:</strong> Si el sacerdote dice una frase distintiva, la app saltará inmediatamente allí.
                 </p>
               </div>
               <div className="flex gap-3">
                 <div className="bg-blue-50 p-2 rounded h-fit text-church-blue font-bold">2</div>
                 <p>
                   <strong>Ignora el ruido:</strong> No te preocupes si hay silencio o murmullos, el sistema espera a la siguiente frase clara.
                 </p>
               </div>
               <div className="mt-4 pt-4 border-t border-gray-100 flex justify-center">
                  <button 
                    onClick={() => {
                        setIsHelpModalOpen(false);
                        setShowOnboarding(true);
                    }}
                    className="text-church-red font-bold text-xs hover:underline"
                  >
                    Ver Tutorial de Bienvenida
                  </button>
               </div>
             </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-church-gold shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-church-gold/10 p-2 rounded-lg">
              <BookOpen className="w-6 h-6 text-church-gold" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg md:text-xl text-church-red leading-tight">
                Divina Liturgia
              </h1>
              <p className="text-xs text-gray-500 hidden md:block">San Juan Crisóstomo / Святого Іоана Золотоустого</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            
            {/* Audio Controls */}
            <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-lg border border-gray-100 mr-2">
                <button
                  onClick={isListening ? stopListening : startListening}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded transition-all text-sm font-medium ${
                    isListening 
                      ? 'bg-red-50 text-red-600 border border-red-200' 
                      : 'bg-church-blue text-white hover:bg-blue-800'
                  }`}
                >
                  {isListening ? (
                    <>
                      <Activity className="w-4 h-4 animate-pulse" />
                      En Vivo
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      Seguir Audio
                    </>
                  )}
                </button>
                
                {/* Visualizer Bar */}
                {isListening && (
                    <div className="w-20 h-8 bg-gray-200 rounded overflow-hidden relative flex items-center justify-center border border-gray-300 mx-1" title="Nivel de Audio">
                        <div 
                           ref={visualizerRef}
                           className="absolute left-0 top-0 bottom-0 bg-gray-300 transition-all duration-75 ease-linear w-0"
                        />
                        <BarChart3 className="w-3 h-3 text-gray-500 relative z-10 opacity-50" />
                    </div>
                )}

                <button 
                  onClick={() => setIsHelpModalOpen(true)}
                  className="p-1.5 text-gray-400 hover:text-church-blue hover:bg-blue-50 rounded-full transition-colors"
                  title="¿Cómo funciona?"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
            </div>

            <button 
              onClick={handleGenerateReadings}
              disabled={isLoadingVariable}
              className="flex items-center gap-2 px-3 py-1.5 bg-church-red text-white rounded hover:bg-red-800 transition-colors text-sm font-medium mr-4 disabled:opacity-50"
            >
              <Calendar className="w-4 h-4" />
              {isLoadingVariable ? 'Cargando...' : 'Lecturas'}
            </button>

            <div className="flex bg-gray-100 rounded-lg p-1">
              <button 
                onClick={toggleViewMode}
                className="p-2 hover:bg-white rounded transition-all text-gray-600 font-bold text-xs"
                title="Cambiar Idioma"
              >
                {viewMode === ViewMode.Dual ? '2L' : viewMode === ViewMode.Ukrainian ? 'UA' : 'ES'}
              </button>
              <button 
                onClick={toggleSize}
                className="p-2 hover:bg-white rounded transition-all text-gray-600"
                title="Tamaño de Texto"
              >
                <Type className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex md:hidden gap-2">
            <button
               onClick={isListening ? stopListening : startListening}
               className={`p-2 rounded-full ${isListening ? 'bg-red-100 text-red-600' : 'text-church-blue'}`}
            >
              {isListening ? <Activity className="w-5 h-5 animate-pulse" /> : <Mic className="w-5 h-5" />}
            </button>
            <button 
              className="p-2 text-church-red"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Connection Error Banner */}
        {connectionError && (
             <div className="bg-red-500 text-white text-xs py-1 px-4 text-center font-bold flex items-center justify-center gap-2 animate-in slide-in-from-top">
                 <WifiOff className="w-3 h-3" />
                 {connectionError}
             </div>
        )}

        {/* Live Caption Bar (Updated for Pattern Status) */}
        {isListening && !connectionError && (
            <div className="bg-gray-900 text-white text-xs py-2 px-4 flex items-center justify-center gap-2 animate-in fade-in slide-in-from-top-2">
                <Ear className="w-3 h-3 text-green-400" />
                <span className="opacity-70">Estado:</span>
                <span className="font-medium italic text-green-100 animate-pulse">
                    Escuchando...
                </span>
            </div>
        )}

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white p-4 space-y-4 shadow-lg h-[80vh] overflow-y-auto">
             
             {/* Mobile Audio Controls */}
             <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-gray-500 uppercase">Seguimiento en Vivo</span>
                  <button onClick={() => setIsHelpModalOpen(true)} className="text-church-blue">
                    <HelpCircle className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-2">
                   <button
                    onClick={isListening ? stopListening : startListening}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded transition-all text-sm font-medium ${
                      isListening 
                        ? 'bg-red-50 text-red-600 border border-red-200' 
                        : 'bg-church-blue text-white'
                    }`}
                  >
                    {isListening ? 'Detener' : 'Activar Micrófono'}
                  </button>
                </div>
                {isListening && (
                    <div className="mt-2 w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                       <div 
                           ref={visualizerRef}
                           className="h-full bg-green-500 transition-all duration-75 w-0"
                           id="mobile-visualizer"
                       />
                    </div>
                )}
             </div>

             <div className="grid grid-cols-2 gap-3 mb-6">
              <button 
                onClick={toggleViewMode}
                className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded text-gray-700"
              >
                <Languages className="w-4 h-4" />
                {viewMode === ViewMode.Dual ? 'Doble' : viewMode === ViewMode.Ukrainian ? 'Solo Ukr' : 'Solo Esp'}
              </button>
              <button 
                onClick={toggleSize}
                className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 rounded text-gray-700"
              >
                <Type className="w-4 h-4" />
                Texto
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs uppercase text-gray-400 font-bold mb-2">Navegación del Libro</p>
              {Object.values(LiturgyCategory).map((cat) => (
                <button
                  key={cat}
                  onClick={() => scrollToSection(cat)}
                  className={`w-full text-left px-4 py-3 rounded flex items-center justify-between ${
                    activeCategory === cat ? 'bg-church-gold/10 text-church-red font-bold' : 'text-gray-600'
                  }`}
                >
                  {cat}
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
              ))}
            </div>

            <button 
              onClick={() => {
                handleGenerateReadings();
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-church-gold text-white rounded font-medium mt-4"
            >
              <Calendar className="w-5 h-5" />
              Cargar Lecturas del Día
            </button>
          </div>
        )}
      </header>

      <div className="flex flex-1 max-w-7xl mx-auto w-full px-0 md:px-4 py-6 md:py-10 gap-6">
        <aside className="hidden lg:block w-64 sticky top-24 h-fit">
          <nav className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-display font-bold text-church-red mb-4 flex items-center gap-2">
              <Scroll className="w-5 h-5" />
              Estructura
            </h3>
            <ul className="space-y-1">
              {Object.values(LiturgyCategory).map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => scrollToSection(cat)}
                    className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                      activeCategory === cat 
                        ? 'bg-church-gold/10 text-church-red font-semibold border-l-4 border-church-gold' 
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-6 border-t border-gray-100 text-xs text-gray-500 italic">
              <p>Guía fonética simplificada para hispanohablantes incluida.</p>
            </div>
          </nav>
        </aside>

        <main className="flex-1 min-w-0">
          <div className="bg-white md:shadow-2xl md:rounded-lg border-x md:border-y border-gray-200 min-h-[80vh] relative overflow-hidden">
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-gray-200 to-transparent z-10"></div>

            <div className="divide-y divide-gray-100">
              <div ref={entranceRef} className="scroll-mt-24">
                 <div className="bg-church-red text-white py-3 px-6 text-center font-display font-bold tracking-widest text-lg">
                   {LiturgyCategory.Entrance}
                 </div>
                 {getPartsByCategory(LiturgyCategory.Entrance).map((part, index) => (
                   <SectionWrapper 
                    key={part.id} 
                    part={part} 
                    prevPart={getPartsByCategory(LiturgyCategory.Entrance)[index-1]} 
                    viewMode={viewMode} 
                    textSize={textSize} 
                    isLoading={isLoadingVariable} 
                    isActive={activePartId === part.id}
                    isListeningCandidate={listeningWindowIds.includes(part.id)}
                   />
                 ))}
              </div>

              <div ref={wordRef} className="scroll-mt-24">
                 <div className="bg-church-red text-white py-3 px-6 text-center font-display font-bold tracking-widest text-lg mt-0">
                   {LiturgyCategory.Word}
                 </div>
                 {getPartsByCategory(LiturgyCategory.Word).map((part, index) => (
                   <SectionWrapper 
                    key={part.id} 
                    part={part} 
                    prevPart={getPartsByCategory(LiturgyCategory.Word)[index-1]} 
                    viewMode={viewMode} 
                    textSize={textSize} 
                    isLoading={isLoadingVariable}
                    isActive={activePartId === part.id}
                    isListeningCandidate={listeningWindowIds.includes(part.id)}
                   />
                 ))}
              </div>

              <div ref={eucharistRef} className="scroll-mt-24">
                 <div className="bg-church-red text-white py-3 px-6 text-center font-display font-bold tracking-widest text-lg mt-0">
                   {LiturgyCategory.Eucharist}
                 </div>
                 {getPartsByCategory(LiturgyCategory.Eucharist).map((part, index) => (
                   <SectionWrapper 
                    key={part.id} 
                    part={part} 
                    prevPart={getPartsByCategory(LiturgyCategory.Eucharist)[index-1]} 
                    viewMode={viewMode} 
                    textSize={textSize} 
                    isLoading={isLoadingVariable}
                    isActive={activePartId === part.id}
                    isListeningCandidate={listeningWindowIds.includes(part.id)}
                   />
                 ))}
              </div>

              <div ref={conclusionRef} className="scroll-mt-24">
                 <div className="bg-church-red text-white py-3 px-6 text-center font-display font-bold tracking-widest text-lg mt-0">
                   {LiturgyCategory.Conclusion}
                 </div>
                 {getPartsByCategory(LiturgyCategory.Conclusion).map((part, index) => (
                   <SectionWrapper 
                    key={part.id} 
                    part={part} 
                    prevPart={getPartsByCategory(LiturgyCategory.Conclusion)[index-1]} 
                    viewMode={viewMode} 
                    textSize={textSize} 
                    isLoading={isLoadingVariable}
                    isActive={activePartId === part.id}
                    isListeningCandidate={listeningWindowIds.includes(part.id)}
                   />
                 ))}
              </div>

            </div>

            <div className="p-12 text-center opacity-50">
               <div className="w-16 h-px bg-church-gold mx-auto mb-2"></div>
               <p className="font-display text-church-gold text-xs">†</p>
               <div className="w-16 h-px bg-church-gold mx-auto mt-2"></div>
            </div>
          </div>
        </main>
      </div>

      <footer className="bg-white border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        <p>© {new Date().getFullYear()} Divina Liturgia Digital.</p>
        <p className="text-xs mt-1">
          Traducciones y fonética asistidas por IA.
        </p>
      </footer>
    </div>
  );
};

const SectionWrapper: React.FC<{
  part: LiturgyPart;
  prevPart?: LiturgyPart;
  viewMode: ViewMode;
  textSize: ThemeSize;
  isLoading: boolean;
  isActive: boolean;
  isListeningCandidate: boolean;
}> = ({ part, prevPart, viewMode, textSize, isLoading, isActive, isListeningCandidate }) => {
  const showHeader = !prevPart || prevPart.section !== part.section;

  return (
    <div>
      {showHeader && (
        <div className="bg-church-parchment/95 backdrop-blur border-b border-church-gold/30 py-2 px-4 text-center">
          <h2 className="font-display font-bold text-church-gold text-xs uppercase tracking-widest">
            {part.section}
          </h2>
        </div>
      )}
      <LiturgyRow 
        part={part} 
        viewMode={viewMode} 
        textSize={textSize}
        isVariableLoading={isLoading}
        isActive={isActive}
        isListeningCandidate={isListeningCandidate}
      />
    </div>
  );
}

export default App;
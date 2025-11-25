import React, { useState, useEffect, useRef } from 'react';
import { LiturgyPart, ViewMode, ThemeSize } from '../types';
import { Info, Loader2, Mic, Radio } from 'lucide-react';
import { explainLiturgyPart } from '../services/geminiService';

interface LiturgyRowProps {
  part: LiturgyPart;
  viewMode: ViewMode;
  textSize: ThemeSize;
  isVariableLoading?: boolean;
  isActive?: boolean;
  isListeningCandidate?: boolean;
}

export const LiturgyRow: React.FC<LiturgyRowProps> = ({ 
  part, 
  viewMode, 
  textSize, 
  isVariableLoading, 
  isActive,
  isListeningCandidate 
}) => {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loadingExplainer, setLoadingExplainer] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when active
  useEffect(() => {
    if (isActive && rowRef.current) {
      rowRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isActive]);

  const handleExplain = async () => {
    if (explanation) {
      setExplanation(null);
      return;
    }
    setLoadingExplainer(true);
    const text = await explainLiturgyPart(part.ukrainian, part.spanish);
    setExplanation(text);
    setLoadingExplainer(false);
  };

  const speakerLabel = (speaker: string) => {
    switch (speaker) {
      case 'Priest': return 'Sacerdote / Священик';
      case 'Deacon': return 'Diácono / Диякон';
      case 'Choir': return 'Coro / Хор';
      case 'People': return 'Pueblo / Люди';
      case 'Reader': return 'Lector / Читець';
      default: return speaker;
    }
  };

  const getSpeakerColor = (speaker: string) => {
    switch (speaker) {
      case 'Priest': return 'text-church-red font-bold';
      case 'Deacon': return 'text-church-blue font-semibold';
      case 'Choir': return 'text-church-gold font-semibold italic';
      default: return 'text-gray-500 font-medium';
    }
  };

  if (part.isVariable && part.id === 'variable-readings-placeholder' && isVariableLoading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-church-gold animate-pulse bg-white/50 my-4 rounded-lg border border-church-gold/20">
        <Loader2 className="w-8 h-8 animate-spin mb-2" />
        <p className="font-display">Generando lecturas del día...</p>
      </div>
    );
  }

  const renderContent = () => (
    <>
       {/* Ukrainian Column */}
       {(viewMode === ViewMode.Dual || viewMode === ViewMode.Ukrainian) && (
        <div className={`flex-1 p-4 ${viewMode === ViewMode.Dual ? 'border-r border-church-gold/10' : ''}`}>
          <p className={`${textSize} font-serif text-church-text leading-relaxed relative z-10`}>
            {part.ukrainian}
          </p>
          {part.transliteration && (
            <div className="mt-3 flex gap-2 items-start text-gray-500 relative z-10">
               <Mic className="w-3 h-3 mt-1 flex-shrink-0 opacity-50" />
               <p className="text-sm font-sans italic text-church-blue/70">
                 {part.transliteration}
               </p>
            </div>
          )}
        </div>
      )}

      {/* Spanish Column */}
      {(viewMode === ViewMode.Dual || viewMode === ViewMode.Spanish) && (
        <div className="flex-1 p-4 relative z-10">
          <p className={`${textSize} font-serif text-gray-800 leading-relaxed`}>
            {part.spanish}
          </p>
        </div>
      )}
    </>
  );

  return (
    <div 
      ref={rowRef}
      className={`group relative transition-all duration-700 ease-in-out ${
        isActive 
          ? 'my-8 rounded-xl border-4 border-yellow-400 bg-yellow-50 shadow-2xl shadow-yellow-500/20 scale-[1.02] z-30' 
          : isListeningCandidate
            ? 'border-b border-church-blue/10 bg-blue-50/20' 
            : 'border-b border-church-gold/10 hover:bg-amber-50/50'
      }`}
    >
      {/* Background Animation for Active State */}
      {isActive && (
        <div className="absolute inset-0 bg-yellow-100/40 animate-pulse-slow rounded-xl -z-0" />
      )}

      {/* Background Animation for Candidate State */}
      {isListeningCandidate && !isActive && (
        <div className="absolute inset-0 bg-blue-50/10 animate-pulse rounded-none -z-0" />
      )}

      {/* Left Accent Bar for Active State */}
      {isActive && (
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-yellow-500 rounded-l-lg z-20 shadow-[2px_0_8px_rgba(234,179,8,0.4)]" />
      )}

      {/* Left Accent Bar for Candidate State */}
      {isListeningCandidate && !isActive && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-church-blue/30 z-20" />
      )}

      {/* Header for the section/speaker */}
      <div className="px-4 pt-4 flex justify-between items-center opacity-90 relative z-10">
        <div className="flex items-center gap-2">
            <span className={`text-xs uppercase tracking-widest ${isActive ? 'text-yellow-700 font-bold' : getSpeakerColor(part.speaker)}`}>
            {speakerLabel(part.speaker)}
            </span>
            {isActive && (
                <div className="flex items-center gap-1 text-yellow-600 bg-yellow-200 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider animate-bounce">
                    <Radio className="w-3 h-3" />
                    En vivo
                </div>
            )}
            {isListeningCandidate && !isActive && (
                <div className="flex items-center gap-1 text-church-blue/50" title="Escuchando esta sección...">
                    <Radio className="w-3 h-3 animate-pulse" />
                </div>
            )}
        </div>
        
        <button 
          onClick={handleExplain}
          className="text-church-gold opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-church-gold/10 rounded-full"
          title="Explicación teológica"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Content Area */}
      <div className="flex flex-col md:flex-row relative z-10">
        {renderContent()}
      </div>

      {/* AI Explanation Popover (Inline) */}
      {(loadingExplainer || explanation) && (
        <div className="mx-4 mb-4 p-4 bg-white/80 border-l-4 border-church-blue rounded text-sm text-church-blue font-sans shadow-sm relative z-20">
          {loadingExplainer ? (
             <div className="flex items-center gap-2">
               <Loader2 className="w-3 h-3 animate-spin" />
               <span>Consultando asistente teológico...</span>
             </div>
          ) : (
            <p>{explanation}</p>
          )}
        </div>
      )}
    </div>
  );
};
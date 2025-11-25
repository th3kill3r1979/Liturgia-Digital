import React, { useState } from 'react';
import { BookOpen, Mic, Calendar, Languages, ChevronRight, Check } from 'lucide-react';

interface OnboardingProps {
  onFinish: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onFinish }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Bienvenido a la Divina Liturgia",
      description: "Una guía digital bilingüe (Ucraniano - Español) diseñada para ayudarte a seguir la misa con facilidad y devoción.",
      icon: <BookOpen className="w-16 h-16 text-church-red mb-4" />,
      color: "bg-church-red"
    },
    {
      title: "Seguimiento Inteligente",
      description: "Activa el micrófono y la aplicación escuchará patrones melódicos y frases clave para llevarte automáticamente al lugar exacto de la lectura.",
      icon: <Mic className="w-16 h-16 text-church-blue mb-4" />,
      color: "bg-church-blue"
    },
    {
      title: "Lecturas del Día",
      description: "Utiliza Inteligencia Artificial para generar las lecturas variables (Epístola y Evangelio) correspondientes a la fecha actual.",
      icon: <Calendar className="w-16 h-16 text-church-gold mb-4" />,
      color: "bg-church-gold"
    },
    {
      title: "Fonética y Aprendizaje",
      description: "Incluye transliteración fonética adaptada al español para que puedas pronunciar y cantar en ucraniano.",
      icon: <Languages className="w-16 h-16 text-green-600 mb-4" />,
      color: "bg-green-600"
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onFinish();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-church-parchment flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col relative border border-church-gold/20">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
          <div 
            className={`h-full transition-all duration-500 ease-out ${steps[step].color}`}
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div className="p-8 flex flex-col items-center text-center flex-1 py-12">
          <div className={`p-6 rounded-full bg-opacity-10 mb-6 animate-pulse-slow ${steps[step].color.replace('bg-', 'bg-')}`}>
             <div className={`${steps[step].color.replace('bg-', 'text-')}`}>
                {steps[step].icon}
             </div>
          </div>
          
          <h2 className="text-2xl font-display font-bold text-gray-800 mb-4 animate-in fade-in slide-in-from-bottom-4 duration-500 key={step}">
            {steps[step].title}
          </h2>
          
          <p className="text-gray-600 leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-700 delay-100 key={step}-desc">
            {steps[step].description}
          </p>
        </div>

        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div 
                key={i}
                className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                  i === step ? 'bg-church-gold scale-125' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all transform active:scale-95 ${
              step === steps.length - 1 ? 'bg-church-red hover:bg-red-800' : 'bg-church-blue hover:bg-blue-800'
            }`}
          >
            {step === steps.length - 1 ? (
              <>
                Comenzar <Check className="w-5 h-5" />
              </>
            ) : (
              <>
                Siguiente <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
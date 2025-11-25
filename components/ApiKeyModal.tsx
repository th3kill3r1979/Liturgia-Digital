import React, { useState } from 'react';
import { Key, AlertTriangle } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onSave: (key: string) => void;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onSave, onClose }) => {
  const [inputKey, setInputKey] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4 text-church-red">
          <AlertTriangle className="w-6 h-6" />
          <h3 className="text-xl font-display font-bold">API Key Necesaria</h3>
        </div>
        <p className="text-gray-600 mb-4 text-sm">
          Para generar las partes variables del día (lecturas y troparions) o explicaciones, 
          se necesita una API Key de Google Gemini.
        </p>
        <div className="relative mb-4">
          <Key className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
          <input
            type="password"
            placeholder="Pega tu API Key aquí"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-church-gold focus:border-transparent outline-none"
          />
        </div>
        <div className="flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancelar
          </button>
          <button
            onClick={() => onSave(inputKey)}
            disabled={!inputKey}
            className="px-4 py-2 bg-church-gold text-white font-semibold rounded hover:bg-yellow-600 disabled:opacity-50 transition-colors"
          >
            Guardar y Continuar
          </button>
        </div>
        <p className="mt-4 text-xs text-gray-400 text-center">
          La clave se guarda temporalmente en la memoria de tu navegador.
        </p>
      </div>
    </div>
  );
};
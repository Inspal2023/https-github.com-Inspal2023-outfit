import React, { useState, useEffect } from 'react';
import { Outfit } from '../types';
import { X, Send, Loader2, Undo2, Check } from 'lucide-react';
import { editOutfit } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  outfit: Outfit | null;
  onUpdateOutfit: (id: string, newImageUrl: string) => void;
}

const EditModal: React.FC<EditModalProps> = ({ isOpen, onClose, outfit, onUpdateOutfit }) => {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  // Reset state when outfit changes or modal opens
  useEffect(() => {
    if (outfit?.imageUrl) {
      setCurrentImage(outfit.imageUrl);
      setHistory([outfit.imageUrl]);
      setPrompt('');
      setError(null);
    }
  }, [outfit]);

  if (!isOpen || !outfit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !currentImage) return;

    setIsGenerating(true);
    setError(null);

    try {
      const newImage = await editOutfit(currentImage, prompt);
      setCurrentImage(newImage);
      setHistory(prev => [...prev, newImage]);
      setPrompt('');
    } catch (err) {
      setError(t('modal_error'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUndo = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop(); // Remove current
      setCurrentImage(newHistory[newHistory.length - 1]);
      setHistory(newHistory);
    }
  };

  const handleSave = () => {
    if (currentImage) {
      onUpdateOutfit(outfit.id, currentImage);
      onClose();
    }
  };

  const suggestions = [
    t('sugg_retro'),
    t('sugg_shoes'),
    t('sugg_color'),
    t('sugg_jacket'),
    t('sugg_bag')
  ];

  const getStyleLabel = (style: string) => {
    const key = `style_${style.toLowerCase().replace(' ', '_')}`;
    return t(key);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col md:flex-row overflow-hidden shadow-2xl">
        
        {/* Image Preview Area */}
        <div className="w-full md:w-1/2 bg-slate-100 relative min-h-[300px] md:h-auto flex items-center justify-center">
           {currentImage ? (
             <img 
               src={currentImage} 
               alt="Editing" 
               className="w-full h-full object-contain max-h-[60vh] md:max-h-full"
             />
           ) : (
             <div className="text-slate-400">{t('modal_no_image')}</div>
           )}
           
           {isGenerating && (
             <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] flex items-center justify-center z-10">
                <div className="bg-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3">
                   <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                   <span className="font-medium text-slate-700">{t('modal_loading')}</span>
                </div>
             </div>
           )}

           {/* Undo Button */}
           {history.length > 1 && !isGenerating && (
             <button 
               onClick={handleUndo}
               className="absolute top-4 left-4 p-2 bg-white/90 rounded-full shadow-lg hover:bg-white text-slate-700 transition-all"
               title={t('modal_undo')}
             >
               <Undo2 className="w-5 h-5" />
             </button>
           )}
        </div>

        {/* Controls Area */}
        <div className="w-full md:w-1/2 flex flex-col bg-white">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">{t('modal_title')}</h2>
              <p className="text-sm text-slate-500">{getStyleLabel(outfit.style)} {t('modal_style_label')}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <div className="flex-1 p-6 flex flex-col overflow-y-auto">
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">{t('modal_instr_title')}</h3>
              <p className="text-slate-600 text-sm mb-4">
                {t('modal_instr_desc')}
              </p>
              
              <div className="space-y-2 mb-4">
                 <p className="text-xs font-semibold text-slate-400">{t('modal_try_asking')}</p>
                 <div className="flex flex-wrap gap-2">
                    {suggestions.map((suggestion) => (
                      <button 
                        key={suggestion}
                        onClick={() => setPrompt(suggestion)}
                        className="text-xs bg-slate-50 hover:bg-purple-50 hover:text-purple-600 border border-slate-200 hover:border-purple-200 px-3 py-1.5 rounded-full transition-colors text-slate-600"
                      >
                        {suggestion}
                      </button>
                    ))}
                 </div>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-start gap-2">
                <span className="mt-0.5">⚠️</span>
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="mt-auto">
              <div className="relative">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t('modal_placeholder')}
                  className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                  disabled={isGenerating}
                />
                <button
                  type="submit"
                  disabled={!prompt.trim() || isGenerating}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:hover:bg-purple-600 transition-colors"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            </form>
          </div>

          <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
            <button 
              onClick={onClose}
              className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
            >
              {t('modal_cancel')}
            </button>
            <button 
              onClick={handleSave}
              className="px-6 py-2.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 shadow-lg shadow-slate-300/50 flex items-center gap-2 transition-all"
            >
              <Check className="w-4 h-4" />
              {t('modal_save')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditModal;

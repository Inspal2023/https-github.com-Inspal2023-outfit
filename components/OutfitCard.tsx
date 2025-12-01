import React from 'react';
import { Outfit } from '../types';
import { Sparkles, AlertCircle, Edit, User, Maximize2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface OutfitCardProps {
  outfit: Outfit;
  onEditClick: (outfit: Outfit) => void;
  onTryOnClick: (outfit: Outfit) => void;
  onRetry: (outfit: Outfit) => void;
  onZoomClick: (outfit: Outfit) => void;
}

const OutfitCard: React.FC<OutfitCardProps> = ({ outfit, onEditClick, onTryOnClick, onRetry, onZoomClick }) => {
  const { t } = useLanguage();

  // Helper to translate style keys
  const getStyleLabel = (style: string) => {
    const key = `style_${style.toLowerCase().replace(' ', '_')}`;
    return t(key);
  };

  return (
    <div className="group relative bg-white rounded-xl shadow-lg overflow-hidden border border-slate-100 hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white z-10">
        <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
          {outfit.style === 'Casual' && <span className="text-blue-500">👟</span>}
          {outfit.style === 'Business' && <span className="text-slate-700">💼</span>}
          {outfit.style === 'Night Out' && <span className="text-purple-500">✨</span>}
          {getStyleLabel(outfit.style)}
        </h3>
        <div className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-full">
          {t('card_ai_generated')}
        </div>
      </div>

      {/* Image Area */}
      <div className="relative aspect-[3/4] bg-slate-50 w-full overflow-hidden">
        {outfit.isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
            <Sparkles className="w-8 h-8 animate-pulse text-purple-400 mb-2" />
            <p className="text-sm font-medium animate-pulse">{t('card_designing')}</p>
          </div>
        ) : outfit.error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-4 text-center">
            <AlertCircle className="w-8 h-8 mb-2" />
            <p className="text-sm mb-3">{t('card_failed')}</p>
            <button 
              onClick={() => onRetry(outfit)}
              className="px-4 py-2 bg-white border border-red-200 text-red-500 rounded-lg hover:bg-red-50 text-xs font-medium transition-colors"
            >
              {t('card_retry')}
            </button>
          </div>
        ) : outfit.imageUrl ? (
          <>
            <img 
              src={outfit.imageUrl} 
              alt={`${outfit.style} outfit`} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/10 transition-colors duration-300 opacity-0 group-hover:opacity-100 flex flex-col justify-between p-4">
               
               {/* Top Right: Zoom Button */}
               <div className="flex justify-end transform translate-y-[-10px] group-hover:translate-y-0 transition-transform duration-300">
                  <button
                    onClick={() => onZoomClick(outfit)}
                    className="p-2 bg-white/90 text-slate-700 rounded-lg shadow-md hover:bg-white transition-colors"
                    title={t('card_zoom')}
                  >
                    <Maximize2 className="w-5 h-5" />
                  </button>
               </div>

               {/* Center/Bottom: Main Actions */}
               <div className="flex flex-col items-center gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75 mb-6">
                  <button 
                    onClick={() => onEditClick(outfit)}
                    className="bg-white text-slate-900 px-6 py-2.5 rounded-full font-semibold shadow-xl flex items-center gap-2 hover:bg-purple-50 w-40 justify-center"
                  >
                    <Edit className="w-4 h-4" />
                    {t('card_customize')}
                  </button>

                  <button 
                    onClick={() => onTryOnClick(outfit)}
                    className="bg-slate-900 text-white px-6 py-2.5 rounded-full font-semibold shadow-xl flex items-center gap-2 hover:bg-slate-800 w-40 justify-center"
                  >
                    <User className="w-4 h-4" />
                    {t('card_try_on')}
                  </button>
               </div>
            </div>
          </>
        ) : null}
      </div>
      
      {/* Footer */}
      <div className="p-3 bg-white border-t border-slate-100">
        <p className="text-xs text-slate-500 text-center">
          {outfit.isLoading 
            ? t('card_analyzing')
            : t('card_refine_hint')}
        </p>
      </div>
    </div>
  );
};

export default OutfitCard;
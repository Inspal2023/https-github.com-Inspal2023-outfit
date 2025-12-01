import React, { useState, useEffect } from 'react';
import { Outfit } from '../types';
import { X, Sparkles, User, Loader2, AlertCircle, Download, Maximize2 } from 'lucide-react';
import { generateTryOn, TryOnParams } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface TryOnModalProps {
  isOpen: boolean;
  onClose: () => void;
  outfit: Outfit | null;
}

const TryOnModal: React.FC<TryOnModalProps> = ({ isOpen, onClose, outfit }) => {
  const { t } = useLanguage();
  
  // Form State
  const [params, setParams] = useState<TryOnParams>({
    gender: 'Female',
    country: 'China / East Asian',
    bodyType: 'Average',
    time: 'Daytime',
    scene: 'Urban Street',
    customScene: ''
  });

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Reset state when outfit changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setGeneratedImage(null);
      setError(null);
      setIsGenerating(false);
      setIsFullscreen(false);
    }
  }, [isOpen, outfit]);

  if (!isOpen || !outfit || !outfit.imageUrl) return null;

  const handleParamChange = (key: keyof TryOnParams, value: string) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleGenerate = async () => {
    if (!outfit.imageUrl) return;

    if (params.scene === 'Custom' && !params.customScene?.trim()) {
      setError(t('scene_custom_placeholder'));
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateTryOn(outfit.imageUrl, outfit.style, params);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err?.message || t('tryon_error'));
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `try-on-${outfit.style.toLowerCase().replace(' ', '-')}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStyleLabel = (style: string) => {
    const key = `style_${style.toLowerCase().replace(' ', '_')}`;
    return t(key);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
        <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          
          {/* Header */}
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white z-10 shrink-0">
            <div>
               <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                 <User className="w-5 h-5 text-purple-600" />
                 {t('tryon_title')}
               </h2>
               <p className="text-sm text-slate-500">
                 {getStyleLabel(outfit.style)} • {t('tryon_desc')}
               </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
            <div className="flex flex-col lg:flex-row gap-6 h-full">
              
              {/* Input / Control Column */}
              <div className="w-full lg:w-1/3 flex flex-col gap-6">
                
                {/* Reference Image Card */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm shrink-0">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{t('your_item')}</h3>
                  <div className="aspect-[3/4] rounded-lg overflow-hidden bg-slate-100 relative h-48 w-full">
                    <img src={outfit.imageUrl} alt="Outfit Flat Lay" className="w-full h-full object-contain" />
                  </div>
                </div>

                {/* Controls */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col">
                   <h3 className="font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-100">{t('tryon_select_model')}</h3>
                   
                   <div className="space-y-4">
                      {/* Gender */}
                      <div className="grid grid-cols-2 gap-2">
                         <button
                           onClick={() => handleParamChange('gender', 'Female')}
                           className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${params.gender === 'Female' ? 'bg-purple-50 border-purple-500 text-purple-700' : 'bg-white border-slate-200 text-slate-600'}`}
                         >
                           👩 {t('tryon_female')}
                         </button>
                         <button
                           onClick={() => handleParamChange('gender', 'Male')}
                           className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${params.gender === 'Male' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-slate-200 text-slate-600'}`}
                         >
                           👨 {t('tryon_male')}
                         </button>
                      </div>

                      {/* Country */}
                      <div>
                         <label className="text-xs font-semibold text-slate-500 mb-1 block">{t('label_country')}</label>
                         <select 
                           value={params.country}
                           onChange={(e) => handleParamChange('country', e.target.value)}
                           className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                         >
                            <option value="China / East Asian">{t('country_china')}</option>
                            <option value="Japan">{t('country_japan')}</option>
                            <option value="Korea">{t('country_korea')}</option>
                            <option value="USA / Western">{t('country_usa')}</option>
                            <option value="Northern Europe">{t('country_europe')}</option>
                            <option value="India">{t('country_india')}</option>
                            <option value="Africa">{t('country_africa')}</option>
                            <option value="Latin America">{t('country_latin')}</option>
                         </select>
                      </div>

                      {/* Body Type */}
                      <div>
                         <label className="text-xs font-semibold text-slate-500 mb-1 block">{t('label_body')}</label>
                         <select 
                           value={params.bodyType}
                           onChange={(e) => handleParamChange('bodyType', e.target.value)}
                           className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                         >
                            <option value="Slim & Tall">{t('body_slim_tall')}</option>
                            <option value="Average">{t('body_average')}</option>
                            <option value="Petite & Slim">{t('body_short_slim')}</option>
                            <option value="Petite & Curvy">{t('body_short_chubby')}</option>
                            <option value="Plus Size / Chubby">{t('body_chubby')}</option>
                         </select>
                      </div>

                      {/* Time */}
                      <div>
                         <label className="text-xs font-semibold text-slate-500 mb-1 block">{t('label_time')}</label>
                         <select 
                           value={params.time}
                           onChange={(e) => handleParamChange('time', e.target.value)}
                           className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                         >
                            <option value="Daytime">{t('time_day')}</option>
                            <option value="Night">{t('time_night')}</option>
                         </select>
                      </div>

                      {/* Scene */}
                      <div>
                         <label className="text-xs font-semibold text-slate-500 mb-1 block">{t('label_scene')}</label>
                         <select 
                           value={params.scene}
                           onChange={(e) => handleParamChange('scene', e.target.value)}
                           className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                         >
                            <option value="Urban Street">{t('scene_urban')}</option>
                            <option value="Office">{t('scene_office')}</option>
                            <option value="Cafe">{t('scene_cafe')}</option>
                            <option value="Park">{t('scene_park')}</option>
                            <option value="School / University">{t('scene_school')}</option>
                            <option value="Shopping Mall">{t('scene_mall')}</option>
                            <option value="Night Club">{t('scene_club')}</option>
                            <option value="Outdoor Sports">{t('scene_outdoor_sports')}</option>
                            <option value="Custom">{t('scene_custom')}</option>
                         </select>
                      </div>

                      {/* Custom Scene Input */}
                      {params.scene === 'Custom' && (
                         <div className="animate-fade-in-up">
                           <input
                             type="text"
                             value={params.customScene}
                             onChange={(e) => handleParamChange('customScene', e.target.value)}
                             placeholder={t('scene_custom_placeholder')}
                             className="w-full p-2.5 bg-white border border-purple-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                           />
                         </div>
                      )}
                   </div>

                   <div className="mt-8 pt-4 border-t border-slate-100">
                     <button
                       onClick={handleGenerate}
                       disabled={isGenerating}
                       className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                     >
                       {isGenerating ? (
                         <>
                           <Loader2 className="w-5 h-5 animate-spin" />
                           {t('tryon_generating')}
                         </>
                       ) : (
                         <>
                           <Sparkles className="w-5 h-5 text-yellow-300" />
                           {t('tryon_generate')}
                         </>
                       )}
                     </button>

                     {error && (
                        <div className="mt-3 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-start gap-2">
                           <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                           {error}
                        </div>
                     )}
                   </div>
                </div>
              </div>

              {/* Result Column */}
              <div className="w-full lg:w-2/3 flex flex-col">
                 <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 overflow-hidden relative min-h-[500px] group">
                    {generatedImage ? (
                      <>
                        <img 
                          src={generatedImage} 
                          alt="Generated Try On" 
                          className="w-full h-full object-contain bg-slate-100" 
                        />
                        {/* Action Buttons Overlay */}
                        <div className="absolute top-4 right-4 flex gap-2">
                           <button 
                             onClick={downloadImage}
                             className="p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-slate-200 hover:bg-white text-slate-700 transition-all"
                             title={t('tryon_download')}
                           >
                              <Download className="w-5 h-5" />
                           </button>
                           <button 
                             onClick={() => setIsFullscreen(true)}
                             className="p-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-slate-200 hover:bg-white text-slate-700 transition-all"
                             title={t('tryon_fullscreen')}
                           >
                              <Maximize2 className="w-5 h-5" />
                           </button>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-100/50">
                         {isGenerating ? (
                           <div className="flex flex-col items-center">
                              <Sparkles className="w-12 h-12 text-purple-400 animate-pulse mb-4" />
                              <p className="font-medium text-slate-600 animate-pulse">{t('tryon_generating')}</p>
                           </div>
                         ) : (
                           <div className="flex flex-col items-center">
                              <User className="w-16 h-16 text-slate-300 mb-4" />
                              <p className="max-w-md">{t('tryon_generate')}</p>
                           </div>
                         )}
                      </div>
                    )}
                 </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && generatedImage && (
        <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center animate-fade-in">
          <button 
            onClick={() => setIsFullscreen(false)}
            className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            title={t('tryon_close_preview')}
          >
             <X className="w-8 h-8" />
          </button>

          <img 
            src={generatedImage} 
            alt="Fullscreen Try On" 
            className="max-w-full max-h-screen p-4 object-contain"
          />

          <button 
             onClick={downloadImage}
             className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 bg-white text-slate-900 rounded-full font-semibold shadow-2xl hover:bg-slate-200 transition-colors flex items-center gap-2"
          >
             <Download className="w-5 h-5" />
             {t('tryon_download')}
          </button>
        </div>
      )}
    </>
  );
};

export default TryOnModal;
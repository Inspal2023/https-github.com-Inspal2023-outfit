import React, { useState, useCallback } from 'react';
import { Outfit } from './types';
import { generateOutfit } from './services/geminiService';
import ImageUpload from './components/ImageUpload';
import OutfitCard from './components/OutfitCard';
import EditModal from './components/EditModal';
import TryOnModal from './components/TryOnModal';
import PreviewModal from './components/PreviewModal';
import { Shirt, Sparkles, LayoutDashboard, History, Languages, ArrowRight } from 'lucide-react';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';

const INITIAL_OUTFITS: Outfit[] = [
  { id: '1', style: 'Casual', imageUrl: null, isLoading: false, error: null },
  { id: '2', style: 'Business', imageUrl: null, isLoading: false, error: null },
  { id: '3', style: 'Night Out', imageUrl: null, isLoading: false, error: null },
];

function AppContent() {
  const { t, language, setLanguage } = useLanguage();
  const [originalImages, setOriginalImages] = useState<string[]>([]);
  const [hasStarted, setHasStarted] = useState(false);
  const [outfits, setOutfits] = useState<Outfit[]>(INITIAL_OUTFITS);
  
  // Selection states
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  
  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isTryOnModalOpen, setIsTryOnModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  const triggerGeneration = useCallback(async (images: string[], outfitId?: string) => {
    // Determine which outfits to generate (all or just one specific retry)
    const targets = outfitId 
      ? outfits.filter(o => o.id === outfitId) 
      : outfits;

    // Update loading state
    setOutfits(prev => prev.map(o => 
      targets.find(t => t.id === o.id) 
        ? { ...o, isLoading: true, error: null } 
        : o
    ));

    // Launch requests in parallel
    targets.forEach(async (target) => {
      try {
        const generatedImage = await generateOutfit(images, target.style);
        
        setOutfits(prev => prev.map(o => 
          o.id === target.id 
            ? { ...o, imageUrl: generatedImage, isLoading: false } 
            : o
        ));
      } catch (error: any) {
        setOutfits(prev => prev.map(o => 
          o.id === target.id 
            ? { ...o, isLoading: false, error: error?.message || "Failed to generate outfit." } 
            : o
        ));
      }
    });
  }, [outfits]);

  const handleImagesChanged = (images: string[]) => {
    setOriginalImages(images);
    // Don't trigger generation automatically anymore
  };

  const handleStartGeneration = () => {
    if (originalImages.length === 0) return;
    setHasStarted(true);
    setOutfits(INITIAL_OUTFITS);
    triggerGeneration(originalImages);
  };

  const handleEditClick = (outfit: Outfit) => {
    setSelectedOutfit(outfit);
    setIsEditModalOpen(true);
  };

  const handleTryOnClick = (outfit: Outfit) => {
    setSelectedOutfit(outfit);
    setIsTryOnModalOpen(true);
  };

  const handleZoomClick = (outfit: Outfit) => {
    setSelectedOutfit(outfit);
    setIsPreviewModalOpen(true);
  };

  const handleUpdateOutfit = (id: string, newImageUrl: string) => {
    setOutfits(prev => prev.map(o => 
      o.id === id ? { ...o, imageUrl: newImageUrl } : o
    ));
  };

  const handleRetry = (outfit: Outfit) => {
    if (originalImages.length > 0) {
      triggerGeneration(originalImages, outfit.id);
    }
  };

  const handleReset = () => {
    setOriginalImages([]);
    setHasStarted(false);
    setOutfits(INITIAL_OUTFITS);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 text-white p-2 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t('app_title')}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Languages className="w-4 h-4" />
              {language === 'en' ? '中文' : 'English'}
            </button>
            
            {hasStarted && (
              <button 
                onClick={handleReset}
                className="text-sm font-medium text-slate-500 hover:text-purple-600 flex items-center gap-2 transition-colors"
              >
                <History className="w-4 h-4" />
                {t('start_over')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {!hasStarted ? (
          // Upload View
          <div className="max-w-2xl mx-auto mt-12 animate-fade-in-up">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
                {t('upload_title')} <span className="text-purple-600">{t('upload_title_highlight')}</span>
              </h2>
              <p className="text-lg text-slate-600 max-w-lg mx-auto">
                {t('upload_desc')}
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50">
               <ImageUpload 
                 selectedImages={originalImages} 
                 onImagesChanged={handleImagesChanged} 
                 isProcessing={false} 
               />
               
               {originalImages.length > 0 && (
                 <div className="mt-6 animate-fade-in">
                   <button 
                     onClick={handleStartGeneration}
                     className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg shadow-lg hover:bg-slate-800 hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
                   >
                     <Sparkles className="w-5 h-5 text-yellow-300" />
                     {t('btn_start_generating')}
                     <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                   </button>
                 </div>
               )}
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center opacity-60">
               <div className="p-4">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shirt className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-slate-900">{t('step_1_title')}</h3>
                  <p className="text-sm">{t('step_1_desc')}</p>
               </div>
               <div className="p-4">
                  <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <LayoutDashboard className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-slate-900">{t('step_2_title')}</h3>
                  <p className="text-sm">{t('step_2_desc')}</p>
               </div>
               <div className="p-4">
                  <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-slate-900">{t('step_3_title')}</h3>
                  <p className="text-sm">{t('step_3_desc')}</p>
               </div>
            </div>
          </div>
        ) : (
          // Results View
          <div className="animate-fade-in">
            <div className="flex flex-col md:flex-row gap-8 items-start mb-8">
              {/* Original Items Preview Sidebar */}
              <div className="w-full md:w-1/4">
                 <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm sticky top-24">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{t('your_item')}</h3>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {originalImages.map((img, idx) => (
                        <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-slate-100 relative border border-slate-100">
                          <img src={img} alt={`Item ${idx}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={handleReset}
                      className="w-full py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      {t('upload_different')}
                    </button>
                 </div>
              </div>

              {/* Generated Outfits Grid */}
              <div className="w-full md:w-3/4">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">{t('generated_styles')}</h2>
                  <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    {t('powered_by')}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {outfits.map((outfit) => (
                    <OutfitCard 
                      key={outfit.id} 
                      outfit={outfit} 
                      onEditClick={handleEditClick}
                      onTryOnClick={handleTryOnClick}
                      onRetry={handleRetry}
                      onZoomClick={handleZoomClick}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <EditModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        outfit={selectedOutfit}
        onUpdateOutfit={handleUpdateOutfit}
      />

      <TryOnModal
        isOpen={isTryOnModalOpen}
        onClose={() => setIsTryOnModalOpen(false)}
        outfit={selectedOutfit}
      />

      <PreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        imageUrl={selectedOutfit?.imageUrl || null}
      />
      
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
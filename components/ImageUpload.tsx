import React, { useCallback, useState } from 'react';
import { Upload, Loader2, X, Plus, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ImageUploadProps {
  selectedImages: string[];
  onImagesChanged: (images: string[]) => void;
  isProcessing: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ selectedImages, onImagesChanged, isProcessing }) => {
  const { t } = useLanguage();
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  }, [selectedImages]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = (files: File[]) => {
    if (isProcessing) return;
    
    // Filter for images
    const imageFiles = files.filter(f => f.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      alert(t('upload_alert'));
      return;
    }

    const remainingSlots = 3 - selectedImages.length;
    if (remainingSlots <= 0) {
      alert(t('upload_limit_alert'));
      return;
    }

    const filesToProcess = imageFiles.slice(0, remainingSlots);

    const newImages: string[] = [];
    let processedCount = 0;

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result as string);
        processedCount++;
        if (processedCount === filesToProcess.length) {
          onImagesChanged([...selectedImages, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    onImagesChanged(newImages);
  };

  // If we have images, show the grid view
  if (selectedImages.length > 0) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {selectedImages.map((img, idx) => (
            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
              <img src={img} alt={`Item ${idx + 1}`} className="w-full h-full object-cover" />
              <button 
                onClick={() => removeImage(idx)}
                className="absolute top-2 right-2 p-1.5 bg-white/90 text-slate-500 hover:text-red-500 rounded-full shadow-md transition-colors"
                title={t('upload_remove')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}

          {selectedImages.length < 3 && (
            <label className="relative aspect-square border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-purple-400 transition-colors">
              <input
                type="file"
                className="hidden"
                onChange={handleChange}
                accept="image/*"
                multiple
                disabled={isProcessing}
              />
              <Plus className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-sm font-medium text-slate-500">{t('upload_add_more')}</span>
            </label>
          )}
        </div>
        <p className="text-xs text-slate-400 mt-3 text-right">
          {selectedImages.length}/3 {t('step_1_desc')}
        </p>
      </div>
    );
  }

  // Initial Empty State
  return (
    <div 
      className={`relative w-full h-64 border-2 border-dashed rounded-2xl transition-all duration-300 ease-in-out flex flex-col items-center justify-center p-6 text-center
        ${dragActive ? 'border-purple-500 bg-purple-50' : 'border-slate-300 bg-white hover:bg-slate-50'}
        ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        type="file"
        id="file-upload"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        onChange={handleChange}
        disabled={isProcessing}
        accept="image/*"
        multiple
      />
      
      <div className="flex flex-col items-center pointer-events-none">
        {isProcessing ? (
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mb-4" />
        ) : (
          <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-4">
             <Upload className="w-8 h-8" />
          </div>
        )}
        
        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          {t('upload_cta')}
        </h3>
        <p className="text-slate-500 max-w-xs">
          {t('upload_drag')}
        </p>
      </div>
    </div>
  );
};

export default ImageUpload;
import React, { useState, useEffect } from 'react';
import type { Scene } from '../types';
import { ImageIcon, TextIcon, RefreshIcon } from './icons';
import { LoadingSpinner } from './LoadingSpinner';

interface StoryboardPanelProps {
  scene: Scene;
  styleGuide: string;
  imageStatus: {
    url: string | null;
    isLoading: boolean;
    error: string | null;
  };
  onUpdatePrompt: (newPrompt: string) => void;
  onRegenerate: () => void;
}

export const StoryboardPanel: React.FC<StoryboardPanelProps> = ({ scene, styleGuide, imageStatus, onUpdatePrompt, onRegenerate }) => {
  const [editablePrompt, setEditablePrompt] = useState(scene.imagePromptEnglish);
  const [showEdit, setShowEdit] = useState(false);
  
  useEffect(() => {
    setEditablePrompt(scene.imagePromptEnglish);
  }, [scene.imagePromptEnglish]);

  const handleRegenerateClick = () => {
    onUpdatePrompt(editablePrompt);
    onRegenerate();
  };
  
  return (
    <div 
      className="bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-shadow duration-300 group flex flex-col"
      onMouseEnter={() => setShowEdit(true)}
      onMouseLeave={() => setShowEdit(false)}
    >
      <div className="relative w-full h-56 bg-gray-700 flex items-center justify-center flex-shrink-0">
        {imageStatus?.isLoading && <LoadingSpinner />}
        {imageStatus?.error && !imageStatus.isLoading && (
            <div className="p-4 text-center">
                <p className="text-red-400 font-bold">خطا</p>
                <p className="text-sm text-gray-400">{imageStatus.error}</p>
            </div>
        )}
        {imageStatus?.url && !imageStatus.isLoading && (
          <img src={imageStatus.url} alt={`تصویر صحنه ${scene.sceneNumber}`} className="w-full h-full object-cover" />
        )}
        <div className="absolute top-2 right-2 bg-indigo-600 text-white w-10 h-10 flex items-center justify-center rounded-full font-bold text-lg shadow-md">
          {scene.sceneNumber}
        </div>
      </div>
      <div className="p-4 space-y-4 flex-grow flex flex-col">
        <div>
          <h4 className="font-bold text-indigo-400 flex items-center gap-2 mb-2">
            <TextIcon />
            توضیحات صحنه (فارسی)
          </h4>
          <p className="text-gray-300 bg-gray-700/50 p-3 rounded-lg text-sm leading-relaxed">
            {scene.sceneDescriptionPersian}
          </p>
        </div>
        <div className={`flex-grow flex flex-col transition-opacity duration-300 ${showEdit || imageStatus?.isLoading ? 'opacity-100' : 'opacity-0'}`}>
          <h4 className="font-bold text-purple-400 flex items-center gap-2 mb-2">
            <ImageIcon />
            پرامپت تصویر (انگلیسی)
          </h4>
          <div className="flex-grow flex flex-col gap-2">
             <textarea 
               value={editablePrompt}
               onChange={(e) => setEditablePrompt(e.target.value)}
               className="w-full flex-grow text-gray-300 bg-purple-900/30 p-2 rounded-lg text-xs font-mono leading-relaxed resize-none focus:ring-2 focus:ring-purple-500 transition"
               rows={4}
             />
             <button
               onClick={handleRegenerateClick}
               disabled={imageStatus?.isLoading}
               className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-purple-600 text-white font-bold rounded-full hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
             >
               <RefreshIcon />
               <span>ساخت مجدد</span>
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};
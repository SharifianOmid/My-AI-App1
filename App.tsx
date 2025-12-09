import React, { useState, useCallback } from 'react';
import type { StoryInput, Scene } from './types';
import { StoryInputForm } from './components/StoryInputForm';
import { StoryboardPanel } from './components/StoryboardPanel';
import { LoadingSpinner } from './components/LoadingSpinner';
import { generateStoryboardFromInputs, generateImageFromPrompt } from './services/geminiService';
import { HeaderIcon } from './components/icons';

type ImageStatus = {
  url: string | null;
  isLoading: boolean;
  error: string | null;
};

const App: React.FC = () => {
  const [storyInputs, setStoryInputs] = useState<StoryInput | null>(null);
  const [storyboard, setStoryboard] = useState<Scene[]>([]);
  const [styleGuide, setStyleGuide] = useState<string>('');
  const [imageStatuses, setImageStatuses] = useState<Record<number, ImageStatus>>({});
  const [isGeneratingStoryboard, setIsGeneratingStoryboard] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchImagesSequentially = async (scenes: Scene[], guide: string) => {
    for (const scene of scenes) {
      try {
        const fullPrompt = `${guide}. ${scene.imagePromptEnglish}`;
        const generatedImageUrl = await generateImageFromPrompt(fullPrompt);
        setImageStatuses((prev) => ({
          ...prev,
          [scene.sceneNumber]: { url: generatedImageUrl, isLoading: false, error: null },
        }));
      } catch (err) {
        console.error(`Failed to generate image for scene ${scene.sceneNumber}`, err);
        const errorMessage = err instanceof Error ? err.message : 'خطا در ساخت تصویر';
        setImageStatuses((prev) => ({
          ...prev,
          [scene.sceneNumber]: { url: `https://picsum.photos/seed/${scene.sceneNumber}/500/500`, isLoading: false, error: errorMessage },
        }));
      }
    }
  };

  const handleGenerateStoryboard = useCallback(async (inputs: StoryInput) => {
    setIsGeneratingStoryboard(true);
    setError(null);
    setStoryboard([]);
    setStyleGuide('');
    setImageStatuses({});
    setStoryInputs(inputs);

    try {
      const { styleGuideEnglish, scenes } = await generateStoryboardFromInputs(inputs);
      setStoryboard(scenes);
      setStyleGuide(styleGuideEnglish);

      const initialStatuses: Record<number, ImageStatus> = {};
      scenes.forEach(scene => {
        initialStatuses[scene.sceneNumber] = { url: null, isLoading: true, error: null };
      });
      setImageStatuses(initialStatuses);
      
      // Start fetching images one by one
      await fetchImagesSequentially(scenes, styleGuideEnglish);

    } catch (err) {
      console.error(err);
      setError('متاسفانه در ساخت استوری‌برد مشکلی پیش آمد. لطفا دوباره تلاش کنید.');
    } finally {
      setIsGeneratingStoryboard(false);
    }
  }, []);
  
  const handleRegenerateImage = useCallback(async (sceneNumber: number) => {
    const scene = storyboard.find(s => s.sceneNumber === sceneNumber);
    if (!scene || !styleGuide) return;

    setImageStatuses(prev => ({
      ...prev,
      [sceneNumber]: { ...prev[sceneNumber], isLoading: true, error: null },
    }));

    try {
      const fullPrompt = `${styleGuide}. ${scene.imagePromptEnglish}`;
      const newUrl = await generateImageFromPrompt(fullPrompt);
      setImageStatuses(prev => ({
        ...prev,
        [sceneNumber]: { url: newUrl, isLoading: false, error: null },
      }));
    } catch (err) {
      console.error(`Failed to regenerate image for scene ${sceneNumber}`, err);
      const errorMessage = err instanceof Error ? err.message : 'خطا در ساخت تصویر';
      setImageStatuses(prev => ({
        ...prev,
        [sceneNumber]: { ...prev[sceneNumber], isLoading: false, error: errorMessage },
      }));
    }
  }, [storyboard, styleGuide]);

  const handleUpdateScenePrompt = useCallback((sceneNumber: number, newPrompt: string) => {
    setStoryboard(prev => 
      prev.map(scene => 
        scene.sceneNumber === sceneNumber 
          ? { ...scene, imagePromptEnglish: newPrompt } 
          : scene
      )
    );
  }, []);


  const handleReset = () => {
    setStoryInputs(null);
    setStoryboard([]);
    setStyleGuide('');
    setError(null);
    setIsGeneratingStoryboard(false);
    setImageStatuses({});
  };

  return (
    <div className="min-h-screen text-gray-200 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-4 bg-gray-800/70 backdrop-blur-sm p-4 rounded-2xl shadow-lg">
            <HeaderIcon />
            <h1 className="text-3xl md:text-4xl font-bold text-indigo-400">
              مولد استوری‌برد هوش مصنوعی
            </h1>
          </div>
          <p className="mt-4 text-lg text-indigo-300">
            داستان‌های شگفت‌انگیز خود را به تصاویر رنگارنگ تبدیل کنید!
          </p>
        </header>

        <main>
          {!storyInputs ? (
            <StoryInputForm onGenerate={handleGenerateStoryboard} />
          ) : (
            <div>
              {isGeneratingStoryboard && (
                <div className="flex flex-col items-center justify-center gap-4 text-center p-8 bg-gray-800/80 rounded-2xl shadow-md">
                  <LoadingSpinner />
                  <p className="text-xl font-semibold text-indigo-400 animate-pulse">
                    داریم طرح کلی داستان شما را آماده می‌کنیم...
                  </p>
                  <p className="text-gray-400">
                    این کار ممکن است کمی طول بکشد. لطفا صبور باشید.
                  </p>
                </div>
              )}

              {error && (
                <div className="text-center p-8 bg-red-900/50 border border-red-500 text-red-300 rounded-2xl shadow-md">
                  <p className="font-bold text-xl mb-4">خطا!</p>
                  <p>{error}</p>
                  <button
                    onClick={handleReset}
                    className="mt-6 bg-red-500 text-white font-bold py-2 px-6 rounded-full hover:bg-red-600 transition-colors duration-300 shadow-lg"
                  >
                    شروع دوباره
                  </button>
                </div>
              )}

              {storyboard.length > 0 && (
                <div className="space-y-8">
                  <div className="text-center p-6 bg-gray-800/80 rounded-2xl shadow-md">
                     <h2 className="text-2xl font-bold text-indigo-400 mb-4">استوری‌برد شما آماده است!</h2>
                     <p className="text-gray-400 mb-4">در حال ساخت تصاویر... لطفاً منتظر بمانید.</p>
                     <button
                        onClick={handleReset}
                        className="bg-indigo-500 text-white font-bold py-2 px-6 rounded-full hover:bg-indigo-600 transition-colors duration-300 shadow-lg"
                      >
                        ساخت یک داستان جدید
                      </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {storyboard.map((scene) => (
                      <StoryboardPanel 
                        key={scene.sceneNumber} 
                        scene={scene} 
                        styleGuide={styleGuide}
                        imageStatus={imageStatuses[scene.sceneNumber]}
                        onUpdatePrompt={(newPrompt) => handleUpdateScenePrompt(scene.sceneNumber, newPrompt)}
                        onRegenerate={() => handleRegenerateImage(scene.sceneNumber)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
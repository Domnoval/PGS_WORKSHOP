import React, { useState, useCallback, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Canvas } from './components/Canvas';
import { Gallery } from './components/Gallery';
import { Loader } from './components/Loader';
import { CreativeQuiz } from './components/CreativeQuiz';
import { AppMode, GeneratedImage, AspectRatio, ProjectAnalysisResult } from './types';
import * as geminiService from './services/geminiService';

const App: React.FC = () => {
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [mode, setMode] = useState<AppMode>(AppMode.GENERATE);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [galleryImages, setGalleryImages] = useState<GeneratedImage[]>([]);
  const [canvasImages, setCanvasImages] = useState<GeneratedImage[]>([]);
  const [analysisResult, setAnalysisResult] = useState('');
  const [activeImage, setActiveImage] = useState<GeneratedImage | null>(null);
  const [projectAnalysis, setProjectAnalysis] = useState<ProjectAnalysisResult | null>(null);

  const [sidebarPrompt, setSidebarPrompt] = useState('');
  const [sidebarKey, setSidebarKey] = useState(0);

  const galleryImageIds = useMemo(() => new Set(galleryImages.map(img => img.id)), [galleryImages]);

  const handleApiCall = async <T,>(
    apiFunc: () => Promise<T>,
    loadingMsg: string,
    onSuccess: (result: T) => void,
    clearActiveImageOnStart: boolean = true,
  ) => {
    setIsLoading(true);
    setLoadingMessage(loadingMsg);
    setError(null);
    setCanvasImages([]);
    setAnalysisResult('');
    setProjectAnalysis(null);
    if (clearActiveImageOnStart) {
        setActiveImage(null);
    }

    try {
      const result = await apiFunc();
      onSuccess(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = useCallback(async (prompt: string, numImages: number, aspectRatio: AspectRatio) => {
    await handleApiCall(
      () => geminiService.generateImages(prompt, numImages, aspectRatio),
      'Generating images...',
      (imageUrls) => {
        const newImages: GeneratedImage[] = imageUrls.map(src => ({
            id: self.crypto.randomUUID(),
            src,
            prompt,
            mimeType: 'image/png'
        }));
        setCanvasImages(newImages);
      }
    );
  }, []);

  const handleEnhancePrompt = useCallback(async (prompt: string): Promise<string> => {
    let enhancedPrompt = prompt;
    await handleApiCall(
      () => geminiService.enhancePrompt(prompt),
      'Enhancing prompt...',
      (result) => { enhancedPrompt = result; }
    );
    return enhancedPrompt;
  }, []);
  
  const handleAnalyze = useCallback(async (file: File) => {
    await handleApiCall(
        () => geminiService.analyzeImage(file),
        'Analyzing image...',
        (result) => {
            setAnalysisResult(result);
        }
    );
  }, []);

  const handleEdit = useCallback(async (file: File, prompt: string) => {
    await handleApiCall(
        () => geminiService.editImage(file, prompt),
        'Applying edits...',
        (imageUrl) => {
            if (imageUrl) {
                 const newImage: GeneratedImage = {
                    id: self.crypto.randomUUID(),
                    src: imageUrl,
                    prompt: `Edit: ${prompt}`,
                    mimeType: file.type
                };
                setCanvasImages([newImage]);
            } else {
                setError('Could not edit the image. The model did not return an image.');
            }
        }
    );
  }, []);

  const handleGetPromptSuggestions = useCallback(async (prompt: string): Promise<string[]> => {
    if (!prompt || prompt.trim().length < 10) {
      return [];
    }
    try {
      const suggestions = await geminiService.getPromptSuggestions(prompt);
      return suggestions;
    } catch (err) {
      console.warn("Could not fetch prompt suggestions:", err);
      return [];
    }
  }, []);

  const handleSaveToGallery = useCallback((imageToSave: GeneratedImage) => {
    if (!galleryImageIds.has(imageToSave.id)) {
        setGalleryImages(prev => [imageToSave, ...prev]);
    }
  }, [galleryImageIds]);

  const handleSelectFromGallery = (image: GeneratedImage) => {
    setActiveImage(image);
    setCanvasImages([]);
    setAnalysisResult('');
    setProjectAnalysis(null);
  }

  const handleDeselectImage = () => {
    setActiveImage(null);
  };
  
  // --- Idea Fruitioner Handlers ---
  const handleUsePrompt = (prompt: string) => {
    setMode(AppMode.GENERATE);
    setSidebarPrompt(prompt);
    setSidebarKey(k => k + 1); // Force re-mount of sidebar with new prompt
    setActiveImage(null);
    setProjectAnalysis(null);
  };
  
  const handleUseForEdit = (image: GeneratedImage) => {
    setActiveImage(image);
    setMode(AppMode.EDIT);
    setProjectAnalysis(null);
  };
  
  const handleAnalyzeProject = useCallback(async (image: GeneratedImage) => {
    const imageFile = await fetch(image.src)
        .then(res => res.blob())
        .then(blob => new File([blob], "project-image.png", { type: image.mimeType }));

    await handleApiCall(
        () => geminiService.analyzeProject(imageFile),
        'Analyzing project potential...',
        (result) => {
            setActiveImage(null);
            setProjectAnalysis(result);
        },
        false // Do not clear activeImage before the call
    );
  }, []);

  const handleQuizComplete = (prompt: string) => {
    setSidebarPrompt(prompt);
    setIsQuizCompleted(true);
  };

  if (!isQuizCompleted) {
    return <CreativeQuiz onComplete={handleQuizComplete} />;
  }

  return (
    <div className="h-screen w-screen flex bg--gray-900 font-sans antialiased relative">
      <Sidebar
        key={sidebarKey}
        mode={mode}
        setMode={setMode}
        onGenerate={handleGenerate}
        onEnhancePrompt={handleEnhancePrompt}
        onAnalyze={handleAnalyze}
        onEdit={handleEdit}
        onGetSuggestions={handleGetPromptSuggestions}
        isLoading={isLoading}
        activeImage={activeImage}
        onDeselectImage={handleDeselectImage}
        initialPrompt={sidebarPrompt}
      />
      <main className="flex-1 flex flex-col relative">
        <div className="flex-grow flex relative">
          <Canvas
            canvasImages={canvasImages}
            analysisResult={analysisResult}
            activeImage={activeImage}
            galleryImageIds={galleryImageIds}
            projectAnalysis={projectAnalysis}
            onSaveToGallery={handleSaveToGallery}
            onUsePrompt={handleUsePrompt}
            onUseForEdit={handleUseForEdit}
            onAnalyzeProject={handleAnalyzeProject}
          />
          <Gallery images={galleryImages} onSelectImage={handleSelectFromGallery} />
        </div>
        {error && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-6 py-2 rounded-lg shadow-lg text-sm">
                Error: {error}
            </div>
        )}
      </main>
      {isLoading && <Loader message={loadingMessage} />}
    </div>
  );
};

export default App;
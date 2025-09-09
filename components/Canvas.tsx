
import React, { useState, useEffect } from 'react';
import { GeneratedImage, ProjectAnalysisResult } from '../types';
import { SparklesIcon, MagnifyingGlassIcon, PaintBrushIcon, BookmarkIcon, BookmarkSolidIcon, ClipboardDocumentIcon, CurrencyDollarIcon, ArrowTrendingUpIcon, LightBulbIcon } from './icons';
import { Tooltip } from './Tooltip';

interface CanvasProps {
  canvasImages: GeneratedImage[];
  analysisResult: string;
  activeImage: GeneratedImage | null;
  galleryImageIds: Set<string>;
  projectAnalysis: ProjectAnalysisResult | null;
  onSaveToGallery: (image: GeneratedImage) => void;
  onUsePrompt: (prompt: string) => void;
  onUseForEdit: (image: GeneratedImage) => void;
  onAnalyzeProject: (image: GeneratedImage) => void;
}

const PromptingGuide: React.FC = () => (
    <div className="text-center text-gray-400 max-w-4xl p-8 bg-gray-800/50 rounded-2xl border border-gray-700 backdrop-blur-sm">
        <h2 className="text-3xl font-bold text-gray-100 mb-4">The Artist & The Oracle: A New Creative Dialogue</h2>
        <p className="mb-8 max-w-3xl mx-auto">
            Just as photography freed painters from the need for realism, AI is liberating artists to explore uncharted creative territories. This workshop is your space to engage in that exploration. Your prompt is not a command, but the opening line in a conversation with a new kind of collaborator.
        </p>
        <div className="grid md:grid-cols-3 gap-6 text-left">
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <h3 className="font-semibold text-cyan-400 mb-2 flex items-center"><SparklesIcon className="w-5 h-5 mr-2" /> Speak in Visions</h3>
                <p className="text-sm">Don't just describe a thing; paint a picture with your words. Infuse your prompt with mood, lighting, composition, and emotion. The more vivid your language, the more nuanced the AI's interpretation.</p>
            </div>
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <h3 className="font-semibold text-cyan-400 mb-2 flex items-center"><MagnifyingGlassIcon className="w-5 h-5 mr-2" /> Learn the Lingua Franca</h3>
                <p className="text-sm">The AI has studied art history. Using terms like "cinematic," "by Monet," "vaporwave," or "low-angle shot" is like speaking a shared language, allowing you to guide the conversation toward a specific aesthetic dialect.</p>
            </div>
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <h3 className="font-semibold text-cyan-400 mb-2 flex items-center"><PaintBrushIcon className="w-5 h-5 mr-2" /> Embrace the Unexpected</h3>
                <p className="text-sm">Your collaborator will surprise you. Don't see "mistakes" as failures, but as creative pivots. A strange artifact in an image could be the seed of a brilliant new idea. This is the essence of co-creation.</p>
            </div>
        </div>
        <p className="mt-8 text-lg">What new worlds will you discover together?</p>
    </div>
);

const GeneratedImageCard: React.FC<{
    image: GeneratedImage;
    isSaved: boolean;
    onSave: (image: GeneratedImage) => void;
}> = ({ image, isSaved, onSave }) => {
    const [saved, setSaved] = useState(isSaved);

    useEffect(() => {
        setSaved(isSaved);
    }, [isSaved]);

    const handleSave = () => {
        onSave(image);
        setSaved(true);
    };

    return (
        <div className="relative group rounded-lg overflow-hidden border-2 border-transparent hover:border-cyan-400 transition-all duration-300">
            <img src={image.src} alt={image.prompt} className="w-full h-full object-contain" />
            <div className="absolute top-2 right-2">
                <button
                    onClick={handleSave}
                    className="p-2 bg-black/50 rounded-full text-white hover:bg-cyan-500/80 transition-colors"
                    aria-label={saved ? "Saved to gallery" : "Save to gallery"}
                >
                    {saved ? <BookmarkSolidIcon className="w-5 h-5 text-cyan-400" /> : <BookmarkIcon className="w-5 h-5" />}
                </button>
            </div>
        </div>
    );
};

const IdeaFruitioner: React.FC<{
    image: GeneratedImage;
    onUsePrompt: (prompt: string) => void;
    onUseForEdit: (image: GeneratedImage) => void;
    onAnalyzeProject: (image: GeneratedImage) => void;
}> = ({ image, onUsePrompt, onUseForEdit, onAnalyzeProject }) => (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-8 w-full max-w-6xl">
        <div className="flex-shrink-0 w-full lg:w-1/2">
            <img src={image.src} alt="Selected art" className="rounded-lg shadow-2xl max-h-[70vh] w-full object-contain"/>
        </div>
        <div className="flex-shrink-0 w-full lg:w-1/3 space-y-6 bg-gray-800/50 p-6 rounded-lg border border-gray-700">
            <h2 className="text-2xl font-bold text-white">Idea Fruitioner</h2>
            <div>
                <h3 className="text-xs uppercase tracking-widest text-gray-400 mb-2">Original Prompt</h3>
                <p className="text-sm bg-gray-900/50 p-3 rounded-md border border-gray-600 font-mono">{image.prompt}</p>
            </div>
            <div className="space-y-3">
                 <button onClick={() => onUsePrompt(image.prompt)} className="w-full flex items-center justify-center gap-2 text-sm font-semibold bg-gray-700 hover:bg-gray-600 transition-colors py-3 px-4 rounded-lg">
                    <ClipboardDocumentIcon className="w-5 h-5" />
                    Use Prompt
                </button>
                <button onClick={() => onUseForEdit(image)} className="w-full flex items-center justify-center gap-2 text-sm font-semibold bg-gray-700 hover:bg-gray-600 transition-colors py-3 px-4 rounded-lg">
                    <PaintBrushIcon className="w-5 h-5" />
                    Edit Image
                </button>
                <button onClick={() => onAnalyzeProject(image)} className="w-full flex items-center justify-center gap-2 text-sm font-semibold bg-gray-700 hover:bg-gray-600 transition-colors py-3 px-4 rounded-lg">
                    <MagnifyingGlassIcon className="w-5 h-5" />
                    Analyze Project
                </button>
            </div>
        </div>
    </div>
);

const ProjectAnalysisView: React.FC<{
    analysis: ProjectAnalysisResult;
    onUsePrompt: (prompt: string) => void;
}> = ({ analysis, onUsePrompt }) => {
    return (
        <div className="w-full max-w-5xl p-8 bg-gray-800/60 rounded-2xl border border-gray-700 backdrop-blur-sm text-gray-200">
            <h2 className="text-3xl font-bold text-gray-100 mb-2 text-center">Project Analysis</h2>
            <p className="text-center text-gray-400 mb-8 max-w-2xl mx-auto">{analysis.analysis}</p>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <h3 className="font-semibold text-cyan-400 mb-3 flex items-center gap-2 text-lg">
                            <CurrencyDollarIcon className="w-6 h-6" />
                            Monetization Routes
                        </h3>
                        <div className="space-y-3">
                            {analysis.monetization.map(item => (
                                <div key={item.idea} className="bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                                    <p className="font-bold text-sm text-white">{item.idea}</p>
                                    <p className="text-xs text-gray-400 mt-1">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                     <div>
                        <h3 className="font-semibold text-cyan-400 mb-3 flex items-center gap-2 text-lg">
                            <ArrowTrendingUpIcon className="w-6 h-6" />
                            Creative Continuations
                        </h3>
                        <div className="space-y-3">
                            {analysis.continuations.map(item => (
                                <div key={item.idea} className="bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                                    <p className="font-bold text-sm text-white">{item.idea}</p>
                                    <p className="text-xs text-gray-400 mt-1">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold text-cyan-400 mb-3 flex items-center gap-2 text-lg">
                        <LightBulbIcon className="w-6 h-6" />
                        Prompt Drafts
                    </h3>
                    <div className="space-y-3">
                        {analysis.prompts.map((prompt, i) => (
                            <div key={i} className="bg-gray-900/50 p-3 rounded-lg border border-gray-700 group">
                                <p className="text-sm font-mono text-gray-300">{prompt}</p>
                                <div className="text-right mt-2">
                                     <button onClick={() => onUsePrompt(prompt)} className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-semibold bg-gray-700 hover:bg-cyan-600 py-1 px-2 rounded-md flex items-center gap-1.5 ml-auto">
                                        <SparklesIcon className="w-3.5 h-3.5" />
                                        Use Prompt
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};


export const Canvas: React.FC<CanvasProps> = (props) => {
  const { canvasImages, analysisResult, activeImage, galleryImageIds, projectAnalysis, onSaveToGallery, onUsePrompt, onUseForEdit, onAnalyzeProject } = props;

  const renderContent = () => {
    if (projectAnalysis) {
        return <ProjectAnalysisView analysis={projectAnalysis} onUsePrompt={onUsePrompt} />;
    }

    if (activeImage) {
        return <IdeaFruitioner image={activeImage} onUsePrompt={onUsePrompt} onUseForEdit={onUseForEdit} onAnalyzeProject={onAnalyzeProject} />;
    }
    
    if (analysisResult) {
        return (
            <div className="bg-gray-800 rounded-lg p-6 max-w-2xl text-gray-300 prose prose-invert prose-sm">
                <h3 className="text-cyan-400 font-bold mb-4">Image Analysis</h3>
                <p className="whitespace-pre-wrap">{analysisResult}</p>
            </div>
        );
    }
    
    if (canvasImages.length > 0) {
        return (
             <div className={`grid gap-4 ${canvasImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} max-w-4xl mx-auto`}>
                {canvasImages.map((image) => (
                    <GeneratedImageCard
                        key={image.id}
                        image={image}
                        isSaved={galleryImageIds.has(image.id)}
                        onSave={onSaveToGallery}
                    />
                ))}
            </div>
        );
    }

    return <PromptingGuide />;
  };

  return (
    <div className="flex-1 bg-gray-900/80 p-8 flex items-center justify-center relative overflow-y-auto">
      {renderContent()}
    </div>
  );
};

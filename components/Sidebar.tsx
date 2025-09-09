
import React, { useState, useEffect } from 'react';
import { AppMode, StylePreset, AspectRatio, GeneratedImage } from '../types';
import { STYLE_PRESETS, ASPECT_RATIOS } from '../constants';
import { MagicWandIcon, PaintBrushIcon, SparklesIcon, MagnifyingGlassIcon, InformationCircleIcon, XMarkIcon, ArrowUpTrayIcon, LightBulbIcon, PlusCircleIcon } from './icons';
import { Tooltip } from './Tooltip';

interface SidebarProps {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  onGenerate: (prompt: string, numImages: number, aspectRatio: AspectRatio) => void;
  onEnhancePrompt: (prompt: string) => Promise<string>;
  onAnalyze: (file: File) => void;
  onEdit: (file: File, prompt: string) => void;
  onGetSuggestions: (prompt: string) => Promise<string[]>;
  isLoading: boolean;
  activeImage: GeneratedImage | null;
  onDeselectImage: () => void;
  initialPrompt?: string;
}

const ModeButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex flex-col items-center justify-center p-3 text-xs font-medium border-b-2 transition-all duration-300 ${
      isActive
        ? 'bg-gray-700/50 border-cyan-400 text-cyan-300'
        : 'border-transparent text-gray-400 hover:bg-gray-700/30 hover:text-white'
    }`}
  >
    {icon}
    <span className="mt-1">{label}</span>
  </button>
);

const InfoBox: React.FC<{ onDismiss: () => void; children: React.ReactNode }> = ({ onDismiss, children }) => (
    <div className="bg-gray-700/50 border border-gray-600 rounded-lg p-3 text-xs text-gray-300 relative mb-4">
        <div className="flex items-start">
            <InformationCircleIcon className="w-5 h-5 mr-2 text-cyan-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{children}</div>
        </div>
        <button onClick={onDismiss} className="absolute top-1 right-1 p-1 text-gray-500 hover:text-white rounded-full">
            <XMarkIcon className="w-3 h-3" />
        </button>
    </div>
);

const GeneratePanel: React.FC<Pick<SidebarProps, 'onGenerate' | 'onEnhancePrompt' | 'isLoading' | 'initialPrompt' | 'onGetSuggestions'> & { showTip: boolean; onDismissTip: () => void }> = ({ onGenerate, onEnhancePrompt, isLoading, showTip, onDismissTip, initialPrompt, onGetSuggestions }) => {
  const [prompt, setPrompt] = useState(initialPrompt || '');
  const [numImages, setNumImages] = useState(1);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [selectedStyle, setSelectedStyle] = useState<StylePreset | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);

  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    const promptElement = document.getElementById('prompt');
    if (!promptElement || document.activeElement !== promptElement || prompt.trim().length < 10) {
      setSuggestions([]);
      return;
    }

    const handler = setTimeout(() => {
      const fetchSuggestions = async () => {
        setIsFetchingSuggestions(true);
        const result = await onGetSuggestions(prompt);
        if (document.activeElement === promptElement) { // Only update if user is still typing in the prompt box
            setSuggestions(result);
        }
        setIsFetchingSuggestions(false);
      };
      fetchSuggestions();
    }, 750); // Debounce time

    return () => {
      clearTimeout(handler);
    };
  }, [prompt, onGetSuggestions]);

  const handleEnhance = async () => {
    if (!prompt || isLoading) return;
    const enhanced = await onEnhancePrompt(prompt);
    setPrompt(enhanced);
  };
  
  const handleStyleClick = (style: StylePreset) => {
    setSelectedStyle(style);
    setPrompt(prev => {
        const basePrompt = STYLE_PRESETS.reduce((p, s) => p.replace(new RegExp(`,? ${s.prompt}`, 'g'), ''), prev);
        return `${basePrompt.trim()}, ${style.prompt}`.trim().replace(/^,/, '').trim();
    });
  };

  const handleAddSuggestion = (suggestion: string) => {
    setPrompt(prev => {
        const trimmed = prev.trim();
        if (trimmed.length === 0) return suggestion;
        return trimmed.endsWith(',') ? `${trimmed} ${suggestion}` : `${trimmed}, ${suggestion}`;
    });
    setSuggestions([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
          Your Creative Prompt
        </label>
        {showTip && (
            <InfoBox onDismiss={onDismissTip}>
                Your prompt begins a creative dialogue with the AI. Think of it less as an instruction, and more as the opening line in a conversation about art. Describe the subject, style, lighting, and composition to guide the collaboration.
            </InfoBox>
        )}
        <div className="relative">
          <textarea
            id="prompt"
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
            placeholder="A neon hologram of a cat driving at top speed..."
          />
          <Tooltip text="Enhance Prompt with AI">
            <button
                onClick={handleEnhance}
                disabled={isLoading}
                className="absolute bottom-2 right-2 p-1.5 bg-gray-700 hover:bg-cyan-500 rounded-full text-gray-300 hover:text-white transition duration-200 disabled:opacity-50"
            >
                <MagicWandIcon className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      </div>
       
      {(isFetchingSuggestions || suggestions.length > 0) && (
        <div className="pt-2">
            <h4 className="text-xs font-semibold text-gray-400 mb-2 flex items-center">
                <LightBulbIcon className="w-4 h-4 mr-1.5 text-cyan-400" />
                Prompt Assistant
            </h4>
            {isFetchingSuggestions && suggestions.length === 0 ? (
                <p className="text-xs text-gray-500 italic">Thinking of ideas...</p>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {suggestions.map((s, i) => (
                        <button 
                            key={i} 
                            onClick={() => handleAddSuggestion(s)}
                            className="flex items-center gap-1.5 bg-gray-700 hover:bg-cyan-600 text-gray-200 text-xs px-2.5 py-1 rounded-full transition-colors"
                        >
                            <PlusCircleIcon className="w-3.5 h-3.5" />
                            {s}
                        </button>
                    ))}
                </div>
            )}
        </div>
      )}

      <div>
        <h3 className="text-sm font-medium text-gray-300 mb-3">Style Presets</h3>
        <div className="grid grid-cols-3 gap-2">
          {STYLE_PRESETS.map((style) => (
             <Tooltip text={style.prompt} key={style.name}>
                <button 
                    onClick={() => handleStyleClick(style)}
                    className={`relative rounded-lg overflow-hidden border-2 transition ${selectedStyle?.name === style.name ? 'border-cyan-400' : 'border-transparent hover:border-gray-500'}`}
                >
                    <img src={style.imageUrl} alt={style.name} className="w-full h-16 object-cover" />
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-end justify-center">
                        <span className="text-xs font-semibold pb-1">{style.name}</span>
                    </div>
                </button>
            </Tooltip>
          ))}
        </div>
      </div>
      
      <div>
        <h3 className="text-sm font-medium text-gray-300 mb-3">Settings</h3>
        <div className="space-y-4">
            <div>
                <label className="text-xs text-gray-400">Aspect Ratio</label>
                <div className="flex items-center space-x-2 mt-2">
                    {ASPECT_RATIOS.map(ar => (
                        <button key={ar} onClick={() => setAspectRatio(ar)} className={`px-3 py-1.5 text-xs rounded-md transition ${aspectRatio === ar ? 'bg-cyan-500 text-gray-900 font-bold' : 'bg-gray-700 hover:bg-gray-600'}`}>{ar}</button>
                    ))}
                </div>
            </div>
            <div>
                 <label htmlFor="numImages" className="text-xs text-gray-400">Number of Images: {numImages}</label>
                <input id="numImages" type="range" min="1" max="4" value={numImages} onChange={(e) => setNumImages(parseInt(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 mt-2" />
            </div>
        </div>
      </div>

      <button
        onClick={() => onGenerate(prompt, numImages, aspectRatio)}
        disabled={isLoading || !prompt}
        className="w-full flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 px-4 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        <SparklesIcon className="w-5 h-5 mr-2" />
        Generate
      </button>
    </div>
  );
};

const EditAnalyzePanel: React.FC<{
    mode: AppMode;
    onAction: (file: File, prompt?: string) => void;
    isLoading: boolean;
    activeImage: GeneratedImage | null;
    onClearActiveImage: () => void;
    showTip: boolean;
    onDismissTip: () => void;
}> = ({ mode, onAction, isLoading, activeImage, onClearActiveImage, showTip, onDismissTip }) => {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (activeImage) {
            setPreview(activeImage.src);
            setFile(null);
        } else if (!file) {
            setPreview(null);
        }
    }, [activeImage, file]);
    
    const handleFileSelect = (selectedFile: File) => {
        if (selectedFile && selectedFile.type.startsWith('image/')) {
            onClearActiveImage(); // Deselect gallery image if a new one is uploaded
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
        }
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleClearSelection = () => {
        setFile(null);
        onClearActiveImage();
    };
    
    const handleAction = () => {
        const imageToProcess = file || activeImage;
        if (!imageToProcess) return;

        const process = (finalFile: File) => {
            if (mode === AppMode.EDIT && prompt) {
                onAction(finalFile, prompt);
            } else if (mode === AppMode.ANALYZE) {
                onAction(finalFile);
            }
        };

        if (imageToProcess instanceof File) {
            process(imageToProcess);
        } else { // It's a GeneratedImage
            fetch(imageToProcess.src)
                .then(res => res.blob())
                .then(blob => {
                    const fileFromBlob = new File([blob], "active-image.png", {type: imageToProcess.mimeType});
                    process(fileFromBlob);
                });
        }
    };

    const actionText = mode === AppMode.EDIT ? 'Apply Edit' : 'Describe Image';
    const actionIcon = mode === AppMode.EDIT ? <PaintBrushIcon className="w-5 h-5 mr-2" /> : <MagnifyingGlassIcon className="w-5 h-5 mr-2" />;
    const isButtonDisabled = isLoading || !(file || activeImage) || (mode === AppMode.EDIT && !prompt);
    
    const tipText = mode === AppMode.EDIT
        ? "Describe the change you want to make. E.g., 'make the sky purple' or 'add a hat on the cat'."
        : "Upload an image or select one from your history to get a detailed AI-powered description and a prompt to create similar images.";

    return (
        <div className="space-y-6">
            {showTip && (
                <InfoBox onDismiss={onDismissTip}>
                    {tipText}
                </InfoBox>
            )}
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                    Source Image
                </label>
                <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`w-full h-48 bg-gray-900 border-2 rounded-lg flex items-center justify-center text-center p-2 relative group transition-colors ${
                        isDragging ? 'border-solid border-cyan-400' : 'border-dashed border-gray-600 hover:border-cyan-400'
                    }`}
                >
                   {preview ? (
                       <>
                           <img src={preview} alt="preview" className="max-h-full max-w-full object-contain rounded"/>
                           <button 
                                onClick={handleClearSelection} 
                                className="absolute top-2 right-2 p-1 bg-gray-900/60 text-white rounded-full hover:bg-red-600 transition-colors z-10"
                                aria-label="Clear selection"
                            >
                                <XMarkIcon className="w-4 h-4" />
                            </button>
                       </>
                   ) : (
                       <div className="flex flex-col items-center text-gray-500 pointer-events-none">
                           <ArrowUpTrayIcon className={`w-8 h-8 mb-2 text-gray-600 transition-colors ${!isDragging && 'group-hover:text-cyan-400'}`} />
                           <p className={`text-sm font-semibold text-gray-400 transition-colors ${!isDragging && 'group-hover:text-white'}`}>
                               {isDragging ? 'Drop image here' : 'Click or drag to upload'}
                           </p>
                           <p className="text-xs mt-1">or select one from your history</p>
                       </div>
                   )}
                   <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept="image/*" />
                </div>
            </div>

            {mode === AppMode.EDIT && (
                <div>
                    <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                        Editing Instruction
                    </label>
                    <textarea
                        id="edit-prompt"
                        rows={3}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                        placeholder="Add a futuristic helmet to the subject..."
                    />
                </div>
            )}
            
            <button
                onClick={handleAction}
                disabled={isButtonDisabled}
                className="w-full flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 px-4 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
                {actionIcon}
                {actionText}
            </button>
        </div>
    );
};

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const { mode, setMode, onEnhancePrompt, onGenerate, onAnalyze, onEdit, isLoading, activeImage, onDeselectImage, initialPrompt, onGetSuggestions } = props;
  const [showTips, setShowTips] = useState({
      generate: true,
      edit: true,
      analyze: true,
  });
    
  const handleDismissTip = (tip: keyof typeof showTips) => {
      setShowTips(prev => ({...prev, [tip]: false}));
  };

  const renderPanel = () => {
    switch (mode) {
      case AppMode.GENERATE:
        return <GeneratePanel 
                    onGenerate={onGenerate} 
                    onEnhancePrompt={onEnhancePrompt} 
                    onGetSuggestions={onGetSuggestions}
                    isLoading={isLoading} 
                    showTip={showTips.generate}
                    onDismissTip={() => handleDismissTip('generate')}
                    initialPrompt={initialPrompt}
                />;
      case AppMode.EDIT:
        return <EditAnalyzePanel 
                    mode={AppMode.EDIT} 
                    onAction={(file, prompt) => onEdit(file, prompt!)} 
                    isLoading={isLoading} 
                    activeImage={activeImage}
                    onClearActiveImage={onDeselectImage}
                    showTip={showTips.edit}
                    onDismissTip={() => handleDismissTip('edit')}
                />;
      case AppMode.ANALYZE:
        return <EditAnalyzePanel 
                    mode={AppMode.ANALYZE} 
                    onAction={(file) => onAnalyze(file)} 
                    isLoading={isLoading} 
                    activeImage={activeImage}
                    onClearActiveImage={onDeselectImage}
                    showTip={showTips.analyze}
                    onDismissTip={() => handleDismissTip('analyze')}
                />;
      default:
        return null;
    }
  };

  return (
    <div className="w-96 bg-gray-800/50 backdrop-blur-xl border-r border-gray-700 flex flex-col h-full">
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold text-center tracking-wider text-white">
          AI Art <span className="text-cyan-400">Workshop</span>
        </h1>
      </div>
      <div className="flex border-b border-gray-700">
        <ModeButton label="Generate" icon={<SparklesIcon className="w-5 h-5"/>} isActive={mode === AppMode.GENERATE} onClick={() => setMode(AppMode.GENERATE)} />
        <ModeButton label="Edit" icon={<PaintBrushIcon className="w-5 h-5"/>} isActive={mode === AppMode.EDIT} onClick={() => setMode(AppMode.EDIT)} />
        <ModeButton label="Analyze" icon={<MagnifyingGlassIcon className="w-5 h-5"/>} isActive={mode === AppMode.ANALYZE} onClick={() => setMode(AppMode.ANALYZE)} />
      </div>
      <div className="flex-grow p-6 overflow-y-auto">
        {renderPanel()}
      </div>
    </div>
  );
};

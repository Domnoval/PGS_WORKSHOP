import React, { useState, useMemo } from 'react';

interface CreativeQuizProps {
  onComplete: (prompt: string) => void;
}

enum QuestionType {
  TEXT,
  CHOICE,
}

interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  placeholder?: string;
  options?: {
    label: string;
    value: string;
    imageUrl?: string;
  }[];
}

const quizSteps: QuizQuestion[] = [
  {
    id: 'subject',
    type: QuestionType.TEXT,
    question: "Let's build a prompt. What's the main subject of your image?",
    placeholder: "e.g., 'a majestic lion', 'a hidden cyberpunk alley', 'a serene forest'",
  },
  {
    id: 'style',
    type: QuestionType.CHOICE,
    question: "Choose an artistic style.",
    options: [
      { label: 'Photorealistic', value: 'photorealistic, hyperrealistic, 85mm lens, sharp focus', imageUrl: 'https://picsum.photos/id/24/200/200' },
      { label: 'Anime', value: 'anime style, vibrant colors, studio ghibli inspired', imageUrl: 'https://picsum.photos/id/31/200/200' },
      { label: 'Fantasy Art', value: 'fantasy art, epic, detailed, magical, matte painting', imageUrl: 'https://picsum.photos/id/48/200/200' },
      { label: 'Watercolor', value: 'watercolor painting, soft colors, paper texture', imageUrl: 'https://picsum.photos/id/119/200/200' },
    ],
  },
  {
    id: 'mood',
    type: QuestionType.CHOICE,
    question: 'What is the mood or lighting?',
    options: [
      { label: 'Dramatic', value: 'dramatic lighting, high contrast, cinematic' },
      { label: 'Dreamy', value: 'soft lighting, ethereal, dreamlike, pastel colors' },
      { label: 'Cyberpunk', value: 'neon lighting, futuristic, glowing signs, cyberpunk aesthetic' },
      { label: 'Golden Hour', value: 'warm lighting, golden hour, soft shadows, nostalgic' },
    ],
  },
  {
    id: 'composition',
    type: QuestionType.CHOICE,
    question: 'How should the image be composed?',
    options: [
      { label: 'Wide Angle', value: 'wide angle shot, epic scale, panoramic' },
      { label: 'Close-Up', value: 'detailed close-up, macro shot, intricate details' },
      { label: 'Low Angle', value: 'shot from a low angle, powerful, imposing subject' },
      { label: 'Symmetrical', value: 'symmetrical composition, balanced, harmonious' },
    ],
  },
  {
    id: 'wildcard',
    type: QuestionType.CHOICE,
    question: 'Add a final, unique touch.',
    options: [
      { label: 'Surreal Twist', value: 'surreal, unexpected elements, bizarre' },
      { label: 'Minimalist', value: 'minimalist, simple, clean background' },
      { label: 'Action Packed', value: 'dynamic action shot, motion blur, energetic' },
      { label: 'No Extra Touch', value: '' },
    ],
  },
];

export const CreativeQuiz: React.FC<CreativeQuizProps> = ({ onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [textInputValue, setTextInputValue] = useState('');

  const currentStep = quizSteps[currentStepIndex];

  const constructedPrompt = useMemo(() => {
    const parts = quizSteps.map(step => answers[step.id]).filter(Boolean);
    if (currentStep.type === QuestionType.TEXT && textInputValue) {
        parts.unshift(textInputValue);
    }
    return parts.join(', ');
  }, [answers, textInputValue, currentStepIndex]);

  const handleNext = (value: string) => {
    const newAnswers = { ...answers, [currentStep.id]: value };
    setAnswers(newAnswers);

    if (currentStepIndex < quizSteps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
      setTextInputValue('');
    } else {
      const finalPrompt = Object.values(newAnswers).filter(Boolean).join(', ');
      onComplete(finalPrompt);
    }
  };

  const isNextDisabled = currentStep.type === QuestionType.TEXT && !textInputValue.trim();

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-gray-900 font-sans antialiased p-4 text-gray-100">
      <div className="w-full max-w-3xl flex flex-col h-full justify-center">

        {/* Progress Bar */}
        <div className="w-full bg-gray-700 rounded-full h-1.5 mb-8">
            <div className="bg-cyan-400 h-1.5 rounded-full" style={{ width: `${((currentStepIndex + 1) / quizSteps.length) * 100}%`, transition: 'width 0.5s ease-in-out' }}></div>
        </div>

        <div key={currentStepIndex} className="animate-fade-in text-center flex-grow">
          <p className="text-sm font-bold tracking-widest text-cyan-400 uppercase mb-4">
            Prompt Architect ({currentStepIndex + 1}/{quizSteps.length})
          </p>
          <h1 className="text-2xl md:text-3xl font-semibold mb-8">
            {currentStep.question}
          </h1>

          {currentStep.type === QuestionType.TEXT && (
            <div className="flex flex-col items-center gap-4">
                <input
                    type="text"
                    value={textInputValue}
                    onChange={(e) => setTextInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !isNextDisabled && handleNext(textInputValue)}
                    className="w-full max-w-lg bg-gray-800 border-2 border-gray-600 rounded-lg p-4 text-lg text-center focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
                    placeholder={currentStep.placeholder}
                    autoFocus
                />
                 <button
                    onClick={() => handleNext(textInputValue)}
                    disabled={isNextDisabled}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-2 px-8 rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Next
                </button>
            </div>
          )}
          
          {currentStep.type === QuestionType.CHOICE && (
             <div className={`grid gap-4 ${currentStep.id === 'style' ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2'}`}>
                {currentStep.options?.map((option) => (
                    <button
                        key={option.label}
                        onClick={() => handleNext(option.value)}
                        className="p-4 rounded-lg border-2 border-gray-700 text-center transition-all duration-300 hover:border-cyan-500 hover:bg-gray-800/50 transform hover:scale-105"
                    >
                        {option.imageUrl && <img src={option.imageUrl} alt={option.label} className="w-full h-24 object-cover rounded-md mb-3" />}
                        <span className="font-semibold">{option.label}</span>
                    </button>
                ))}
             </div>
          )}
        </div>

        <div className="w-full text-center py-4 h-28">
            <h3 className="text-xs uppercase tracking-widest text-gray-400 mb-2">Prompt Preview</h3>
            <p className="text-sm text-gray-300 bg-gray-800/50 p-3 rounded-md border border-gray-700 min-h-[4rem] flex items-center justify-center">
                {constructedPrompt || <span className="text-gray-500">Your prompt will appear here...</span>}
            </p>
        </div>

      </div>
    </div>
  );
};

const style = document.createElement('style');
style.innerHTML = `
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fade-in 0.5s ease-out forwards;
  }
`;
document.head.appendChild(style);

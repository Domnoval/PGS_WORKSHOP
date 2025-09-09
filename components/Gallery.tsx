
import React, { useState } from 'react';
import { GeneratedImage } from '../types';
import { ChevronRightIcon, ChevronLeftIcon } from './icons';

interface GalleryProps {
  images: GeneratedImage[];
  onSelectImage: (image: GeneratedImage) => void;
}

export const Gallery: React.FC<GalleryProps> = ({ images, onSelectImage }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) {
    return (
      <div className="flex items-center h-full bg-gray-800/50 border-l border-gray-700">
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 bg-gray-700 hover:bg-cyan-500 rounded-l-md transition-colors"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-48 bg-gray-800/50 backdrop-blur-xl border-l border-gray-700 flex flex-col transition-width duration-300">
      <div className="flex items-center justify-between p-3 border-b border-gray-700">
        <h2 className="text-sm font-bold tracking-wider">History</h2>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1 hover:bg-gray-700 rounded"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-grow p-2 overflow-y-auto space-y-2">
        {images.length === 0 && (
            <p className="text-xs text-gray-500 text-center p-4">Your generated images will appear here.</p>
        )}
        {images.map((image) => (
          <div
            key={image.id}
            onClick={() => onSelectImage(image)}
            className="cursor-pointer group relative rounded-md overflow-hidden border-2 border-transparent hover:border-cyan-400 transition"
          >
            <img src={image.src} alt="Generated art" className="w-full h-auto object-cover" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

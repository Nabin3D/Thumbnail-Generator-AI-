import React, { useState } from 'react';
import { TextOverlayConfig, ThumbnailData, SearchSource } from '../types';
import { RefreshCcw, Type, Move, Palette, Layers, Sparkles, Undo, Redo, Wand2, Link } from 'lucide-react';

interface ControlsProps {
  data: ThumbnailData;
  overlay: TextOverlayConfig;
  searchSources: SearchSource[];
  onDataChange: (data: Partial<ThumbnailData>) => void;
  onOverlayChange: (data: Partial<TextOverlayConfig>) => void;
  onGenerate: () => void;
  onEditImage: (prompt: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isGenerating: boolean;
  isEditing: boolean;
  hasImage: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  data,
  overlay,
  searchSources,
  onDataChange,
  onOverlayChange,
  onGenerate,
  onEditImage,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  isGenerating,
  isEditing,
  hasImage
}) => {
  const [editPrompt, setEditPrompt] = useState('');

  return (
    <div className="flex flex-col h-full bg-dark-800 text-white overflow-y-auto custom-scrollbar border-l border-gray-800">
      
      {/* --- Section 1: Content & AI Generation --- */}
      <div className="p-5 border-b border-gray-700">
        <div className="flex items-center gap-2 mb-4 text-brand-500">
           <Sparkles size={20} />
           <h2 className="font-bold uppercase tracking-wider text-sm">AI Content</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">VIDEO TITLE</label>
            <input
              type="text"
              value={data.title}
              onChange={(e) => {
                onDataChange({ title: e.target.value });
                // Auto-update overlay text if it matches current title or is default
                if (overlay.text === "YOUR TITLE HERE" || overlay.text === data.title || overlay.text.length === 0) {
                    onOverlayChange({ text: e.target.value });
                }
              }}
              placeholder="e.g. How to Bake a Cake"
              className="w-full bg-dark-900 border border-gray-700 rounded p-2 text-sm focus:border-brand-500 focus:outline-none transition-colors"
            />
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">DESCRIPTION</label>
            <textarea
              value={data.description}
              onChange={(e) => onDataChange({ description: e.target.value })}
              placeholder="Briefly describe the video content..."
              className="w-full bg-dark-900 border border-gray-700 rounded p-2 text-sm h-20 focus:border-brand-500 focus:outline-none resize-none transition-colors"
            />
          </div>

          <div>
             <label className="block text-xs font-semibold text-gray-400 mb-1">VISUAL STYLE</label>
             <select 
               value={data.style}
               onChange={(e) => onDataChange({ style: e.target.value })}
               className="w-full bg-dark-900 border border-gray-700 rounded p-2 text-sm focus:border-brand-500 focus:outline-none"
             >
               <option value="Hyper-realistic, cinematic lighting, 8k">Cinematic / Realistic</option>
               <option value="Bright, vibrant colors, high contrast, youtube style">Vibrant / Clickbaity</option>
               <option value="Minimalist, clean, flat design, vector art">Minimalist / Vector</option>
               <option value="Dark, mysterious, neon lights, cyberpunk">Dark / Neon</option>
               <option value="Comic book style, bold outlines, pop art">Comic / Illustrated</option>
               <option value="Surreal, dreamlike, abstract shapes">Abstract / Surreal</option>
             </select>
          </div>

          <button
            onClick={onGenerate}
            disabled={isGenerating || !data.title}
            className={`w-full py-3 rounded-lg font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all
              ${isGenerating 
                ? 'bg-gray-600 cursor-not-allowed opacity-75' 
                : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:scale-[1.02] hover:shadow-brand-900/50'
              }`}
          >
            {isGenerating ? (
              <>
                <RefreshCcw className="animate-spin" size={18} /> Generating...
              </>
            ) : (
              <>
                <Sparkles size={18} /> GENERATE BACKGROUND
              </>
            )}
          </button>
          
          {searchSources.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <label className="block text-xs font-semibold text-gray-400 mb-2 flex items-center gap-1">
                <Link size={12} /> SEARCH SOURCES
              </label>
              <div className="space-y-2">
                {searchSources.map((source, idx) => (
                  <a 
                    key={idx}
                    href={source.uri} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block text-xs text-brand-400 hover:text-brand-300 truncate hover:underline"
                  >
                    {source.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- Section 1.5: Magic Edit --- */}
      {hasImage && (
        <div className="p-5 border-b border-gray-700 bg-dark-900/30">
           <div className="flex items-center gap-2 mb-3 text-brand-400">
             <Wand2 size={18} />
             <h2 className="font-bold uppercase tracking-wider text-xs">AI Magic Edit (Beta)</h2>
           </div>
           
           <div className="space-y-3">
             <textarea
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="Make it look retro..."
                className="w-full bg-dark-900 border border-gray-700 rounded p-2 text-sm h-16 focus:border-brand-500 focus:outline-none resize-none"
             />
             <button
               onClick={() => onEditImage(editPrompt)}
               disabled={isEditing || !editPrompt}
               className={`w-full py-2 rounded font-semibold text-sm flex items-center justify-center gap-2
                 ${isEditing 
                   ? 'bg-gray-700 text-gray-400' 
                   : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
             >
               {isEditing ? <RefreshCcw className="animate-spin" size={14} /> : <Wand2 size={14} />}
               APPLY EDIT
             </button>
           </div>
        </div>
      )}

      {/* --- Section 2: Text Customization --- */}
      <div className="p-5 space-y-6">
        
        {/* Text Input Header with Undo/Redo */}
        <div className="flex items-center justify-between border-b border-gray-700 pb-2 mb-3">
           <div className="flex items-center gap-2 text-gray-300">
             <Type size={16} />
             <h3 className="font-bold text-xs uppercase tracking-wider">Text Overlay</h3>
           </div>
           <div className="flex items-center gap-1">
              <button 
                onClick={onUndo} disabled={!canUndo}
                className={`p-1 rounded ${!canUndo ? 'text-gray-600' : 'text-gray-300 hover:text-white hover:bg-gray-700'}`}
                title="Undo"
              >
                <Undo size={14} />
              </button>
              <button 
                onClick={onRedo} disabled={!canRedo}
                className={`p-1 rounded ${!canRedo ? 'text-gray-600' : 'text-gray-300 hover:text-white hover:bg-gray-700'}`}
                title="Redo"
              >
                <Redo size={14} />
              </button>
           </div>
        </div>
           
       <div className="space-y-3">
         <input
            type="text"
            value={overlay.text}
            onChange={(e) => onOverlayChange({ text: e.target.value })}
            className="w-full bg-dark-900 border border-gray-700 rounded p-2 text-sm focus:border-brand-500 focus:outline-none"
            placeholder="Text to display..."
         />
         
         <div className="grid grid-cols-2 gap-2">
            <select 
              value={overlay.fontFamily}
              onChange={(e) => onOverlayChange({ fontFamily: e.target.value })}
              className="bg-dark-900 border border-gray-700 rounded p-2 text-sm"
            >
              <option value="Inter">Inter (Clean)</option>
              <option value="Oswald">Oswald (Bold)</option>
              <option value="Roboto Condensed">Roboto (Condensed)</option>
              <option value="Bangers">Bangers (Fun)</option>
              <option value="Anton">Anton (Tall)</option>
            </select>
            <div className="flex items-center gap-2 bg-dark-900 border border-gray-700 rounded px-2">
               <span className="text-xs text-gray-400">SIZE</span>
               <input 
                type="range" 
                min="20" max="200" 
                value={overlay.fontSize} 
                onChange={(e) => onOverlayChange({ fontSize: parseInt(e.target.value) })}
                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
               />
            </div>
         </div>

         <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={overlay.isUppercase}
                onChange={(e) => onOverlayChange({ isUppercase: e.target.checked })}
                className="rounded bg-dark-900 border-gray-700 text-brand-500 focus:ring-brand-500"
              />
              UPPERCASE
            </label>
         </div>
       </div>

        {/* Colors */}
        <div>
           <div className="flex items-center gap-2 mb-3 text-gray-300 border-b border-gray-700 pb-2">
             <Palette size={16} />
             <h3 className="font-bold text-xs uppercase tracking-wider">Colors</h3>
           </div>
           
           <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">FILL</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={overlay.color}
                    onChange={(e) => onOverlayChange({ color: e.target.value })}
                    className="w-8 h-8 rounded cursor-pointer border-none bg-transparent"
                  />
                  <span className="text-xs font-mono text-gray-500">{overlay.color}</span>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">OUTLINE</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={overlay.strokeColor}
                    onChange={(e) => onOverlayChange({ strokeColor: e.target.value })}
                    className="w-8 h-8 rounded cursor-pointer border-none bg-transparent"
                  />
                   <input 
                    type="number" 
                    min="0" max="20"
                    value={overlay.strokeWidth}
                    onChange={(e) => onOverlayChange({ strokeWidth: parseInt(e.target.value) })}
                    className="w-12 bg-dark-900 border border-gray-700 rounded p-1 text-xs text-center"
                   />
                </div>
              </div>
           </div>
           
           <div className="mt-4">
              <label className="block text-xs text-gray-400 mb-1">SHADOW</label>
               <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={overlay.shadowColor}
                    onChange={(e) => onOverlayChange({ shadowColor: e.target.value })}
                    className="w-8 h-8 rounded cursor-pointer border-none bg-transparent"
                  />
                   <input 
                    type="range" 
                    min="0" max="50"
                    value={overlay.shadowBlur}
                    onChange={(e) => onOverlayChange({ shadowBlur: parseInt(e.target.value) })}
                    className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                   />
                </div>
           </div>
        </div>

        {/* Position */}
        <div>
           <div className="flex items-center gap-2 mb-3 text-gray-300 border-b border-gray-700 pb-2">
             <Move size={16} />
             <h3 className="font-bold text-xs uppercase tracking-wider">Position & Rotate</h3>
           </div>
           
           <div className="space-y-3">
              <div className="flex items-center gap-2">
                 <span className="text-xs text-gray-400 w-8">X</span>
                 <input 
                    type="range" 
                    min="0" max="100" 
                    value={overlay.x} 
                    onChange={(e) => onOverlayChange({ x: parseInt(e.target.value) })}
                    className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                 />
              </div>
              <div className="flex items-center gap-2">
                 <span className="text-xs text-gray-400 w-8">Y</span>
                 <input 
                    type="range" 
                    min="0" max="100" 
                    value={overlay.y} 
                    onChange={(e) => onOverlayChange({ y: parseInt(e.target.value) })}
                    className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                 />
              </div>
               <div className="flex items-center gap-2">
                 <span className="text-xs text-gray-400 w-8">ROT</span>
                 <input 
                    type="range" 
                    min="-45" max="45" 
                    value={overlay.rotation} 
                    onChange={(e) => onOverlayChange({ rotation: parseInt(e.target.value) })}
                    className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                 />
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

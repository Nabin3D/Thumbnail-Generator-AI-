import React, { useState, useEffect } from 'react';
import { ThumbnailCanvas } from './components/ThumbnailCanvas';
import { Controls } from './components/Controls';
import { generateImagePrompt, generateThumbnailImage, editGeneratedImage } from './services/geminiService';
import { ThumbnailData, TextOverlayConfig, GenerationStatus, SearchSource } from './types';
import { Download, Youtube, Loader2, Wand2, Image as ImageIcon } from 'lucide-react';

const INITIAL_OVERLAY: TextOverlayConfig = {
  text: 'YOUR TITLE HERE',
  fontFamily: 'Anton',
  fontSize: 100,
  color: '#FFFFFF',
  strokeColor: '#000000',
  strokeWidth: 8,
  x: 50,
  y: 50,
  rotation: 0,
  shadowBlur: 20,
  shadowColor: '#000000',
  isUppercase: true,
};

const App: React.FC = () => {
  const [data, setData] = useState<ThumbnailData>({
    title: '',
    description: '',
    tags: '',
    style: 'Bright, vibrant colors, high contrast, youtube style',
  });
  
  // Undo/Redo History State
  const [history, setHistory] = useState<TextOverlayConfig[]>([INITIAL_OVERLAY]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const overlay = history[historyIndex];

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [searchSources, setSearchSources] = useState<SearchSource[]>([]);
  
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Download state
  const [isDownloading, setIsDownloading] = useState(false);

  // Undo/Redo Helpers
  const handleOverlayChange = (changes: Partial<TextOverlayConfig>) => {
    const newOverlay = { ...overlay, ...changes };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newOverlay);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) setHistoryIndex(historyIndex - 1);
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) setHistoryIndex(historyIndex + 1);
  };

  const handleError = (err: any, defaultMsg: string) => {
    console.error(err);
    const message = err?.message || (typeof err === 'string' ? err : defaultMsg);
    setErrorMsg(message);
    setStatus(GenerationStatus.ERROR);
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    setStatus(GenerationStatus.GENERATING_PROMPT);
    setSearchSources([]);

    try {
      // 2. Generate Prompt from Text Model (now with Google Search)
      const { prompt: visualPrompt, sources } = await generateImagePrompt(data.title, data.description, data.style);
      setSearchSources(sources);
      
      setStatus(GenerationStatus.GENERATING_IMAGE);
      
      // 3. Generate Image from Image Model
      const base64Image = await generateThumbnailImage(visualPrompt);
      setImageSrc(base64Image);
      
      setStatus(GenerationStatus.SUCCESS);
    } catch (err: any) {
      handleError(err, "Failed to generate thumbnail. Please try again.");
    }
  };

  const handleEditImage = async (editPrompt: string) => {
    if (!imageSrc) return;
    setErrorMsg(null);
    setStatus(GenerationStatus.EDITING_IMAGE);

    try {
      const newImage = await editGeneratedImage(imageSrc, editPrompt);
      setImageSrc(newImage);
      setStatus(GenerationStatus.SUCCESS);
    } catch (err: any) {
      handleError(err, "Failed to edit image. Try a simpler prompt.");
    }
  };

  const handleDownload = () => {
    setIsDownloading(true);
  };

  const onDownloadReady = (dataUrl: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `thumbgen-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsDownloading(false);
  };

  return (
    <div className="min-h-screen bg-dark-900 text-white font-sans flex flex-col md:flex-row overflow-hidden">
      
      {/* --- Main Content Area (Preview) --- */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        {/* Header */}
        <header className="h-16 border-b border-gray-800 flex items-center justify-between px-6 bg-dark-800 shrink-0 z-10">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-lg shadow-brand-900/50">
                <Youtube size={20} className="text-white" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">Thumb<span className="text-brand-500">Gen</span> AI</h1>
           </div>

           <div className="flex items-center gap-4">
              <span className="hidden md:inline text-xs text-gray-500 font-medium bg-dark-900 px-3 py-1 rounded-full border border-gray-800">
                 Gemini 2.5 Flash
              </span>
              <button 
                onClick={handleDownload}
                className="bg-white text-black hover:bg-gray-200 px-4 py-2 rounded-md font-bold text-sm flex items-center gap-2 transition-colors"
              >
                <Download size={16} />
                Download
              </button>
           </div>
        </header>

        {/* Canvas Container */}
        <div className="flex-1 flex flex-col items-center justify-center bg-[#0a0a0a] p-4 md:p-8 relative overflow-y-auto">
            
            {/* Status Messages */}
            {status !== GenerationStatus.IDLE && status !== GenerationStatus.SUCCESS && status !== GenerationStatus.ERROR && (
              <div className="absolute top-10 z-20 bg-dark-800/90 backdrop-blur border border-gray-700 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-fade-in">
                 <Loader2 className="animate-spin text-brand-500" size={20} />
                 <span className="font-medium text-sm">
                    {status === GenerationStatus.GENERATING_PROMPT && "Dreaming up concepts (searching)..."}
                    {status === GenerationStatus.GENERATING_IMAGE && "Rendering pixels..."}
                    {status === GenerationStatus.EDITING_IMAGE && "Applying magic edits..."}
                 </span>
              </div>
            )}

            {errorMsg && (
               <div className="absolute top-10 z-20 bg-red-900/90 backdrop-blur border border-red-700 text-white px-6 py-3 rounded-lg shadow-2xl animate-fade-in">
                 <p className="text-sm font-medium">{errorMsg}</p>
                 <button onClick={() => setErrorMsg(null)} className="text-xs underline mt-1 opacity-80">Dismiss</button>
               </div>
            )}

            <div className="w-full max-w-5xl">
               <ThumbnailCanvas 
                 imageSrc={imageSrc} 
                 overlay={overlay} 
                 onDownloadReady={onDownloadReady}
                 isDownloading={isDownloading}
               />
               
               {/* Quick Tips below canvas */}
               <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-500 text-xs text-center opacity-60">
                  <div className="flex flex-col items-center gap-1">
                     <ImageIcon size={14} />
                     <span>High-res 16:9 Output</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                     <Wand2 size={14} />
                     <span>AI-optimized Composition</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                     <Download size={14} />
                     <span>PNG Download</span>
                  </div>
               </div>
            </div>
        </div>

      </main>

      {/* --- Sidebar Controls --- */}
      <aside className="w-full md:w-80 lg:w-96 bg-dark-800 h-[40vh] md:h-screen shrink-0 relative z-20 shadow-xl">
         <Controls 
            data={data}
            overlay={overlay}
            searchSources={searchSources}
            onDataChange={(newData) => setData({...data, ...newData})}
            onOverlayChange={handleOverlayChange}
            onGenerate={handleGenerate}
            onEditImage={handleEditImage}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={historyIndex > 0}
            canRedo={historyIndex < history.length - 1}
            isGenerating={status === GenerationStatus.GENERATING_PROMPT || status === GenerationStatus.GENERATING_IMAGE}
            isEditing={status === GenerationStatus.EDITING_IMAGE}
            hasImage={!!imageSrc}
         />
      </aside>

    </div>
  );
};

export default App;

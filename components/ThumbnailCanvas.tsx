import React, { useRef, useEffect, useState } from 'react';
import { TextOverlayConfig } from '../types';

interface ThumbnailCanvasProps {
  imageSrc: string | null;
  overlay: TextOverlayConfig;
  onDownloadReady: (dataUrl: string) => void;
  isDownloading: boolean;
}

export const ThumbnailCanvas: React.FC<ThumbnailCanvasProps> = ({ 
  imageSrc, 
  overlay, 
  onDownloadReady,
  isDownloading 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Handle responsive scaling of the canvas view
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        // Base width is 1280 (720p 16:9 aspect ratio standard for rendering)
        // We render at high res internally, but display scaled
        const newScale = Math.min(containerWidth / 1280, 1);
        setScale(newScale);
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Draw function
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions to 1280x720 (Standard HD Thumbnail)
    // We could go 1920x1080 but 720p is often sufficient and faster to manipulate
    canvas.width = 1280;
    canvas.height = 720;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Background
    if (imageSrc) {
      const img = new Image();
      img.src = imageSrc;
      img.onload = () => {
        // Draw image covering the canvas (cover fit)
        const aspect = img.width / img.height;
        const canvasAspect = canvas.width / canvas.height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (aspect > canvasAspect) {
          drawHeight = canvas.height;
          drawWidth = drawHeight * aspect;
          offsetY = 0;
          offsetX = - (drawWidth - canvas.width) / 2;
        } else {
          drawWidth = canvas.width;
          drawHeight = drawWidth / aspect;
          offsetX = 0;
          offsetY = - (drawHeight - canvas.height) / 2;
        }

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        drawText(ctx);
        if (isDownloading) {
            onDownloadReady(canvas.toDataURL('image/png'));
        }
      };
    } else {
      // Placeholder background
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Grid pattern
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      for(let i=0; i<canvas.width; i+=40) {
        ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i, canvas.height); ctx.stroke();
      }
      for(let i=0; i<canvas.height; i+=40) {
        ctx.beginPath(); ctx.moveTo(0,i); ctx.lineTo(canvas.width, i); ctx.stroke();
      }
      
      // Prompt text
      ctx.fillStyle = '#555';
      ctx.font = 'bold 40px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Your Thumbnail Preview', canvas.width/2, canvas.height/2);
      
      drawText(ctx);
    }

    function drawText(context: CanvasRenderingContext2D) {
       if (!overlay.text) return;

       context.save();
       
       // Configure Font
       const fontSize = overlay.fontSize * 2; // Scale up for 720p canvas
       context.font = `900 ${fontSize}px "${overlay.fontFamily}"`;
       context.textAlign = 'center';
       context.textBaseline = 'middle';
       
       // Position
       const x = (overlay.x / 100) * canvas.width;
       const y = (overlay.y / 100) * canvas.height;
       
       context.translate(x, y);
       context.rotate((overlay.rotation * Math.PI) / 180);

       const textToDraw = overlay.isUppercase ? overlay.text.toUpperCase() : overlay.text;

       // Shadow
       if (overlay.shadowBlur > 0) {
         context.shadowColor = overlay.shadowColor;
         context.shadowBlur = overlay.shadowBlur;
         context.shadowOffsetX = 4;
         context.shadowOffsetY = 4;
       }

       // Stroke/Outline
       if (overlay.strokeWidth > 0) {
         context.strokeStyle = overlay.strokeColor;
         context.lineWidth = overlay.strokeWidth;
         context.lineJoin = 'round';
         context.strokeText(textToDraw, 0, 0);
       }

       // Fill
       context.fillStyle = overlay.color;
       context.fillText(textToDraw, 0, 0);
       
       context.restore();
    }

  }, [imageSrc, overlay, isDownloading]); // Re-draw when these change

  return (
    <div 
      ref={containerRef}
      className="w-full flex justify-center items-center bg-black rounded-lg overflow-hidden shadow-2xl border border-gray-800"
      style={{ aspectRatio: '16/9' }}
    >
        <canvas 
          ref={canvasRef} 
          className="max-w-full max-h-full transition-transform duration-200 ease-out"
          style={{ 
            width: '100%', 
            height: 'auto',
            // Simple way to ensure it fits nicely
          }} 
        />
    </div>
  );
};

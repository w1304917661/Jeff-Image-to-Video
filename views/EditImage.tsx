import React, { useState } from 'react';
import { editImage } from '../services/geminiService';
import { FileUpload } from '../components/FileUpload';
import { Download, Loader2, Plus, X, ImagePlus } from 'lucide-react';

export const EditImage: React.FC = () => {
  const [images, setImages] = useState<string[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (base64: string, mime: string) => {
    setImages(prev => [...prev, base64]);
    setPreviews(prev => [...prev, `data:${mime};base64,${base64}`]);
    setResult(null);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleEdit = async () => {
    if (images.length === 0 || !prompt.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const imgUrl = await editImage(images, prompt);
      setResult(imgUrl);
    } catch (err: any) {
      setError(err.message || "Failed to process images.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-white">Multi-Image Synthesis</h2>
        <p className="text-zinc-400">Combine multiple images and instructions to create something new using Gemini 2.5.</p>
      </div>

      <div className="glass-panel p-6 rounded-2xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Inputs Section */}
          <div className="space-y-4 flex flex-col h-full">
            <h3 className="font-medium text-zinc-300 flex items-center gap-2">
              <ImagePlus size={18} />
              Input Images
            </h3>
            
            <div className="grid grid-cols-2 gap-3 auto-rows-[120px] overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
              {previews.map((src, idx) => (
                <div key={idx} className="relative group rounded-xl overflow-hidden border border-zinc-700 bg-zinc-900">
                  <img src={src} alt={`Input ${idx}`} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded-full hover:bg-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              
              {/* Add Button */}
              <div className="relative rounded-xl border-2 border-dashed border-zinc-700 hover:border-blue-500 hover:bg-zinc-800/50 transition-colors flex flex-col items-center justify-center cursor-pointer min-h-[120px]">
                <FileUpload 
                   onFileSelect={handleFileSelect} 
                   label="Add Image"
                />
                <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center opacity-50">
                   <Plus size={24} />
                </div>
              </div>
            </div>
            
            <div className="mt-auto pt-4">
              <label className="block text-sm font-medium text-zinc-300 mb-2">Instructions</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., Combine the style of the first image with the subject of the second. Make it look like a oil painting."
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none h-24"
              />
            </div>
          </div>

          {/* Result Section */}
          <div className="space-y-4 flex flex-col h-full">
            <h3 className="font-medium text-zinc-300 flex items-center gap-2">
               Result
            </h3>
            <div className="relative flex-1 bg-zinc-900 rounded-xl overflow-hidden border border-zinc-700 flex items-center justify-center min-h-[400px]">
              {result ? (
                <>
                  <img src={result} alt="Result" className="w-full h-full object-contain" />
                  <a 
                    href={result} 
                    download="synthesized-image.png"
                    className="absolute bottom-4 right-4 p-3 bg-blue-600 text-white rounded-full hover:bg-blue-500 shadow-lg"
                  >
                    <Download size={20} />
                  </a>
                </>
              ) : (
                <div className="text-zinc-600 text-sm flex flex-col items-center">
                   <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                      <ImagePlus className="opacity-20" size={32} />
                   </div>
                   Output will appear here
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="animate-spin text-blue-500" size={40} />
                    <p className="text-zinc-300 text-sm animate-pulse">Synthesizing...</p>
                  </div>
                </div>
              )}
            </div>
            
            <button
              onClick={handleEdit}
              disabled={loading || images.length === 0 || !prompt}
              className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Generate Synthesis
            </button>
          </div>
        </div>

        {error && (
          <div className="text-red-400 text-sm bg-red-900/10 p-3 rounded-lg border border-red-900/50">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
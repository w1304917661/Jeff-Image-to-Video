import React, { useState } from 'react';
import { AspectRatio } from '../types';
import { generateImage } from '../services/geminiService';
import { Download, Loader2, Sparkles, Zap, Crown } from 'lucide-react';

export const GenImage: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspect, setAspect] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [usePro, setUsePro] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const imgUrl = await generateImage(prompt, aspect, usePro);
      setResult(imgUrl);
    } catch (err: any) {
      setError(err.message || "Failed to generate image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-white">Text to Image</h2>
        <p className="text-zinc-400">Generate visuals using Gemini 2.5 Flash or upgrade to 3 Pro.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            
            {/* Model Selection */}
            <div className="bg-zinc-900/50 p-1 rounded-lg flex gap-1 border border-zinc-800">
              <button
                onClick={() => setUsePro(false)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                  !usePro ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Zap size={16} className={!usePro ? "text-yellow-400" : ""} />
                Standard
              </button>
              <button
                onClick={() => setUsePro(true)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${
                  usePro ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Crown size={16} className={usePro ? "text-purple-400" : ""} />
                Pro (HD)
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic cyberpunk city with neon lights..."
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[120px] resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {[AspectRatio.SQUARE, AspectRatio.LANDSCAPE, AspectRatio.PORTRAIT].map((r) => (
                  <button
                    key={r}
                    onClick={() => setAspect(r)}
                    className={`px-3 py-2 text-sm rounded-lg border ${
                      aspect === r 
                        ? 'bg-blue-600 border-blue-500 text-white' 
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !prompt}
              className={`w-full py-3 rounded-lg font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all ${
                usePro 
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-500/20'
                  : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-blue-500/20'
              }`}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
              Generate {usePro ? 'HD' : ''}
            </button>
          </div>
          
          {error && (
            <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          <div className="w-full h-[600px] glass-panel rounded-2xl flex items-center justify-center relative overflow-hidden bg-black/40">
            {result ? (
              <>
                <img 
                  src={result} 
                  alt="Generated" 
                  className="max-w-full max-h-full object-contain shadow-2xl" 
                />
                <a 
                  href={result} 
                  download={`omnigen-${Date.now()}.png`}
                  className="absolute bottom-4 right-4 p-3 bg-zinc-900/80 backdrop-blur text-white rounded-full hover:bg-blue-600 transition-colors"
                >
                  <Download size={20} />
                </a>
              </>
            ) : (
              <div className="text-center text-zinc-500">
                <Sparkles className="mx-auto mb-3 opacity-20" size={48} />
                <p>Ready to create masterpieces</p>
                <p className="text-sm mt-2 opacity-50">{usePro ? 'Using Gemini 3 Pro (Billing Project Required)' : 'Using Gemini 2.5 Flash (Fast & Free)'}</p>
              </div>
            )}
            
            {loading && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="animate-spin text-blue-500" size={48} />
                  <p className="text-blue-200 font-medium animate-pulse">Dreaming...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
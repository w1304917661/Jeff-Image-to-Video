import React, { useState } from 'react';
import { generateVideo } from '../services/geminiService';
import { FileUpload } from '../components/FileUpload';
import { Loader2, Clapperboard, Download } from 'lucide-react';

export const GenVideo: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [previewSource, setPreviewSource] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (base64: string, mime: string) => {
    setSourceImage(base64);
    setPreviewSource(`data:${mime};base64,${base64}`);
    setVideoUrl(null);
  };

  const handleGenerate = async () => {
    if (!sourceImage) return;
    setLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      const url = await generateVideo(sourceImage, prompt, setStatus);
      setVideoUrl(url);
    } catch (err: any) {
      setError(err.message || "Video generation failed.");
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-white">Image to Video</h2>
        <p className="text-zinc-400">Bring images to life with Veo 3.1. (Paid Key Required)</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4">
             {previewSource ? (
                <div className="relative aspect-video bg-zinc-900 rounded-xl overflow-hidden border border-zinc-700">
                  <img src={previewSource} alt="Source" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => { setSourceImage(null); setPreviewSource(null); }}
                    className="absolute top-2 right-2 bg-black/60 text-white px-3 py-1 rounded-full text-xs hover:bg-red-500"
                  >
                    Clear
                  </button>
                </div>
              ) : (
                <FileUpload onFileSelect={handleFileSelect} label="Upload Start Frame" />
              )}

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Motion Prompt (Optional)</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="The camera pans slowly to the right, cinematic lighting..."
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-white h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="bg-blue-900/20 border border-blue-800 p-4 rounded-lg">
                <p className="text-xs text-blue-200">
                  Note: Veo video generation takes time (approx 30-60s). You must select a billing-enabled project key when prompted.
                </p>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !sourceImage}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Clapperboard size={20} />}
                Generate Video
              </button>
          </div>
          {error && <div className="text-red-400 text-sm bg-red-900/10 p-4 rounded-lg border border-red-900/20">{error}</div>}
        </div>

        <div className="glass-panel p-1 rounded-2xl flex items-center justify-center min-h-[400px] bg-black/40 relative">
          {videoUrl ? (
            <div className="w-full h-full relative group">
              <video 
                src={videoUrl} 
                controls 
                autoPlay 
                loop 
                className="w-full h-full rounded-xl"
              />
              <a 
                href={videoUrl} 
                download="veo-video.mp4"
                className="absolute top-4 right-4 p-3 bg-zinc-900/80 backdrop-blur rounded-full text-white hover:bg-purple-600 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Download size={20} />
              </a>
            </div>
          ) : (
            <div className="text-center text-zinc-500 p-8">
              {loading ? (
                <div className="space-y-4">
                  <div className="relative w-24 h-24 mx-auto">
                     <div className="absolute inset-0 rounded-full border-4 border-zinc-800"></div>
                     <div className="absolute inset-0 rounded-full border-4 border-t-purple-500 animate-spin"></div>
                  </div>
                  <p className="text-purple-300 font-medium animate-pulse">{status}</p>
                </div>
              ) : (
                <>
                  <Clapperboard className="mx-auto mb-4 opacity-20" size={64} />
                  <p>Video output will appear here</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
import React, { useState } from 'react';
import { generateSpeech } from '../services/geminiService';
import { Mic, Play, Loader2, Volume2 } from 'lucide-react';

export const GenSpeech: React.FC = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [voice, setVoice] = useState('Kore');
  const [visualizerHeight, setVisualizerHeight] = useState<number[]>(new Array(20).fill(10));

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setAudioUrl(null);
    
    // Animate visualizer while loading
    const interval = setInterval(() => {
        setVisualizerHeight(prev => prev.map(() => Math.random() * 40 + 10));
    }, 100);

    try {
      const audioBuffer = await generateSpeech(text, voice);
      const blob = new Blob([audioBuffer], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (err) {
      console.error(err);
    } finally {
      clearInterval(interval);
      setVisualizerHeight(new Array(20).fill(10)); // Reset
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold text-white">Speech Synthesis</h2>
        <p className="text-zinc-400">Convert text to lifelike speech using Gemini 2.5 TTS.</p>
      </div>

      <div className="glass-panel p-8 rounded-2xl max-w-3xl mx-auto space-y-6">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Voice Model</label>
          <div className="flex gap-4">
            {['Kore', 'Puck', 'Fenrir', 'Zephyr'].map(v => (
              <button
                key={v}
                onClick={() => setVoice(v)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  voice === v ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div>
           <label className="block text-sm font-medium text-zinc-300 mb-2">Script</label>
           <textarea
             value={text}
             onChange={(e) => setText(e.target.value)}
             placeholder="Enter text to speak..."
             className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-4 text-white min-h-[150px] resize-none focus:ring-2 focus:ring-indigo-500 outline-none text-lg"
           />
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !text}
          className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" /> : <Mic size={20} />}
          Generate Speech
        </button>

        {/* Audio Player UI */}
        <div className="bg-zinc-950 rounded-xl p-6 border border-zinc-800 flex items-center gap-4">
           <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
             <Volume2 size={24} />
           </div>
           
           <div className="flex-1 flex items-center gap-1 h-12">
              {/* Fake Visualizer */}
              {visualizerHeight.map((h, i) => (
                  <div 
                    key={i} 
                    className="flex-1 bg-indigo-500/50 rounded-full transition-all duration-100"
                    style={{ height: `${loading ? h : (audioUrl ? 20 + Math.random()*10 : 4)}px` }}
                  ></div>
              ))}
           </div>

           {audioUrl && (
             <audio src={audioUrl} controls className="h-10 w-48 opacity-80" autoPlay />
           )}
        </div>
      </div>
    </div>
  );
};
import React from 'react';
import { AppMode } from '../types';
import { Image, Video, Mic, Edit, Layers } from 'lucide-react';

interface LayoutProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  children: React.ReactNode;
}

const NavItem = ({ 
  active, 
  onClick, 
  icon: Icon, 
  label 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: any; 
  label: string 
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20' 
        : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ currentMode, setMode, children }) => {
  return (
    <div className="flex h-screen bg-[#09090b] text-zinc-100 overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 border-r border-zinc-800 p-6 flex flex-col gap-8 hidden md:flex">
        <div className="flex items-center gap-2 px-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <Layers className="text-white" size={18} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            OmniGen
          </h1>
        </div>

        <nav className="flex-1 space-y-2">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-4 mb-2">Create</div>
          <NavItem 
            active={currentMode === AppMode.TEXT_TO_IMAGE} 
            onClick={() => setMode(AppMode.TEXT_TO_IMAGE)} 
            icon={Image} 
            label="Text to Image" 
          />
          <NavItem 
            active={currentMode === AppMode.IMAGE_TO_IMAGE} 
            onClick={() => setMode(AppMode.IMAGE_TO_IMAGE)} 
            icon={Edit} 
            label="Image Edit" 
          />
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-4 mb-2 mt-6">Motion</div>
          <NavItem 
            active={currentMode === AppMode.IMAGE_TO_VIDEO} 
            onClick={() => setMode(AppMode.IMAGE_TO_VIDEO)} 
            icon={Video} 
            label="Image to Video" 
          />
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-4 mb-2 mt-6">Audio</div>
          <NavItem 
            active={currentMode === AppMode.TEXT_TO_SPEECH} 
            onClick={() => setMode(AppMode.TEXT_TO_SPEECH)} 
            icon={Mic} 
            label="Speech Gen" 
          />
        </nav>

        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
          <p className="text-xs text-zinc-500">Powered by Gemini 2.5 & Veo</p>
        </div>
      </div>

      {/* Mobile Header (Visible only on small screens) */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-zinc-900 border-b border-zinc-800 flex items-center px-4 z-50">
        <span className="font-bold">OmniGen</span>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative p-6 md:p-10 pt-20 md:pt-10">
        <div className="max-w-6xl mx-auto min-h-full">
            {children}
        </div>
      </main>
    </div>
  );
};
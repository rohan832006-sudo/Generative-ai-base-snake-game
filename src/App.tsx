import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen w-full bg-[#000] text-[#00f3ff] font-sans flex flex-col items-center justify-between p-4 overflow-hidden relative scanlines bg-static animate-skew">
      
      <div className="animate-tear w-full h-full flex flex-col justify-between items-center z-10 relative pointer-events-none">
        
        {/* Header Section */}
        <header className="w-full max-w-4xl flex justify-between items-start border-b-4 border-[#00f3ff] pb-4 flex-shrink-0 mt-4 px-4 bg-black/80 pointer-events-auto">
          <div className="flex flex-col">
            <span className="text-[#ff00ff] text-xl uppercase tracking-widest font-bold mb-1 animate-pulse">SYS_READY // NEURAL_LINK_ESTABLISHED</span>
            <p className="text-gray-500 text-lg font-mono">[LOG]: AUDIO-VISUAL INTERFACE v2.0</p>
          </div>
          
          <div className="text-right">
            <h1 className="text-6xl font-digital tracking-widest text-white text-glitch-split">
              <span className="font-glitch inline-block animate-glitch">SYNTH</span>
              <span className="text-[#ff00ff] font-glitch inline-block">SNAKE</span>
            </h1>
          </div>
        </header>

        {/* Main Game & Player Body */}
        <main className="flex-1 w-full flex flex-col items-center justify-center gap-8 py-8 pointer-events-auto">
          <SnakeGame />
        </main>

        {/* Footer Music Player Controls */}
        <footer className="w-full max-w-4xl border-t-4 border-r-4 border-[#ff00ff] p-0 z-10 bg-[#050505] mb-4 pointer-events-auto hard-shadow-cyan">
          <MusicPlayer />
        </footer>
      </div>
    </div>
  );
}


import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
}

const TRACKS: Track[] = [
  {
    id: 't1',
    title: 'Neon Horizon',
    artist: 'AI Gen. Model A7',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    id: 't2',
    title: 'Cyber Grid',
    artist: 'AI Gen. Model BX',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    id: 't3',
    title: 'Data Stream',
    artist: 'AI Gen. Model V2',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  }
];

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // Add state for tracking progress
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    // Initialize audio element if not exists
    if (!audioRef.current) {
      audioRef.current = new Audio(currentTrack.url);
      audioRef.current.loop = false;
      audioRef.current.volume = isMuted ? 0 : volume;
      
      // Auto-play next track
      audioRef.current.addEventListener('ended', handleNext);
      
      // Progress listeners
      audioRef.current.addEventListener('timeupdate', () => {
        setCurrentTime(audioRef.current?.currentTime || 0);
      });
      audioRef.current.addEventListener('loadedmetadata', () => {
        setDuration(audioRef.current?.duration || 0);
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener('ended', handleNext);
        // We will just let the audio element get garbage collected.
      }
    };
  }, []);

  // Handle URL change when track index changes
  useEffect(() => {
    if (audioRef.current) {
      const wasPlaying = !audioRef.current.paused;
      audioRef.current.src = currentTrack.url;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback error:", e));
      }
    }
  }, [currentTrackIndex]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Playback error:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const toggleMute = () => setIsMuted(!isMuted);

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full flex items-center justify-between gap-4 py-2 px-4 shadow-[inset_0_4px_0_#ff00ff,inset_4px_0_0_#00f3ff]">
      {/* 1st column: Track Info */}
      <div className="flex items-center gap-4 w-[25%] sm:w-1/3 min-w-0">
        <div 
          className="w-12 h-12 bg-black border-2 border-[#ff00ff] flex items-center justify-center flex-shrink-0 hard-shadow-cyan"
        >
          <Music className={`w-6 h-6 text-[#00f3ff] ${isPlaying ? 'animate-pulse' : ''}`} />
        </div>
        <div className="min-w-0">
          <div className="text-xl font-digital text-[#00f3ff] uppercase tracking-widest truncate">{currentTrack.title}</div>
          <div className="text-sm font-mono text-gray-400 uppercase tracking-widest truncate">[{currentTrack.artist}]</div>
        </div>
      </div>

      {/* 2nd column: Controls */}
      <div className="flex flex-col items-center gap-2 flex-1 sm:w-1/3">
        <div className="flex items-center gap-6 sm:gap-8 bg-black border-2 border-[#00f3ff] px-6 py-2 hard-shadow-magenta">
          <button onClick={handlePrev} className="text-[#00f3ff] hover:text-white transition-none focus:outline-none focus:bg-[#00f3ff] focus:text-black">
            <SkipBack className="w-5 h-5" />
          </button>
          <button 
            onClick={togglePlay} 
            className="text-[#ff00ff] hover:text-white transition-none focus:outline-none focus:bg-[#ff00ff] focus:text-black animate-pulse"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          <button onClick={handleNext} className="text-[#00f3ff] hover:text-white transition-none focus:outline-none focus:bg-[#00f3ff] focus:text-black">
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
        
        <div className="w-full max-w-[200px] sm:max-w-md flex items-center gap-3">
          <span className="text-sm font-digital text-[#ff00ff]">{formatTime(currentTime)}</span>
          <div className="flex-1 h-3 bg-[#111] relative cursor-pointer border border-[#333]"
            onClick={(e) => {
              if (audioRef.current && duration) {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickPos = (e.clientX - rect.left) / rect.width;
                audioRef.current.currentTime = clickPos * duration;
                setCurrentTime(clickPos * duration);
              }
            }}
          >
            <div 
              className="absolute left-0 top-0 h-full bg-[#00f3ff] border-r-2 border-[#ff00ff]" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <span className="text-sm font-digital text-gray-500">{formatTime(duration)}</span>
        </div>
      </div>

      {/* 3rd column: Volume */}
      <div className="w-[20%] sm:w-1/3 flex justify-end items-center gap-6 min-w-0 pr-2">
        <div className="hidden sm:flex items-center gap-2 bg-black border border-[#ff00ff] p-2">
          <button onClick={toggleMute} className="text-sm font-digital text-[#ff00ff] uppercase hover:text-white transition-none">
            {isMuted || volume === 0 ? '[MUTED]' : 'VOL:'}
          </button>
          <div className="relative w-24 h-4 bg-[#111] overflow-visible group flex items-center border border-[#333]">
            <div className="absolute left-0 top-0 h-full bg-[#ff00ff] pointer-events-none" style={{ width: `${isMuted ? 0 : volume * 100}%` }}></div>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

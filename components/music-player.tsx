'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import DancePreview from './dance-preview';

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  source: 'youtube';
  thumbnail?: string;
}

interface MusicPlayerProps {
  playlist: Track[];
  currentTrackIndex: number;
  onNext: () => void;
  onPrevious: () => void;
  onTrackSelect: (index: number) => void;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export default function MusicPlayer({
  playlist,
  currentTrackIndex,
  onNext,
  onPrevious,
}: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(70);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [containerHeight, setContainerHeight] = useState(400);
  const [beatEnergy, setBeatEnergy] = useState(0);
  const [showVolumeControl, setShowVolumeControl] = useState(false);
  const playerRef = useRef<any>(null);
  const youtubePlayerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout>();
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const volumeControlRef = useRef<HTMLDivElement>(null);

  const currentTrack = playlist[currentTrackIndex];

  useEffect(() => {
    if (window.YT) return;
    
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
  }, []);

  useEffect(() => {
    if (!currentTrack || !youtubePlayerRef.current) return;

    const initPlayer = () => {
      try {
        if (playerRef.current) {
          try {
            playerRef.current.destroy();
          } catch (e) {
            // Ignore destroy errors
          }
        }

        if (youtubePlayerRef.current) {
          youtubePlayerRef.current.innerHTML = '';
        }

        playerRef.current = new window.YT.Player(youtubePlayerRef.current, {
          height: '0',
          width: '0',
          videoId: currentTrack.url,
          events: {
            onReady: (event: any) => {
              event.target.setVolume(volume);
              if (isPlaying) {
                event.target.playVideo();
              }
              const dur = event.target.getDuration();
              setDuration(dur);
            },
            onStateChange: (event: any) => {
              if (event.data === window.YT.PlayerState.ENDED && onNext) {
                onNext();
              }
            },
            onError: (event: any) => {
              console.error('[v0] YouTube player error:', event.data);
            },
          },
        });
      } catch (error) {
        console.error('[v0] Player initialization error:', error);
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const checkYT = setInterval(() => {
        if (window.YT && window.YT.Player) {
          initPlayer();
          clearInterval(checkYT);
        }
      }, 100);
      return () => clearInterval(checkYT);
    }
  }, [currentTrack?.id, onNext]);

  const handlePlayPause = () => {
    if (!playerRef.current) return;

    try {
      if (isPlaying) {
        playerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        playerRef.current.playVideo();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('[v0] Play/pause error:', error);
    }
  };

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    if (isPlaying && playerRef.current) {
      intervalRef.current = setInterval(() => {
        try {
          const current = playerRef.current.getCurrentTime();
          const dur = playerRef.current.getDuration();
          setCurrentTime(current);
          if (dur > 0) {
            setProgress((current / dur) * 100);
          }
        } catch (error) {
          console.error('[v0] Update progress error:', error);
        }
      }, 100);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const value = Number(e.target.value);
      setProgress(value);
      if (playerRef.current && duration > 0) {
        const newTime = (value / 100) * duration;
        playerRef.current.seekTo(newTime);
      }
    } catch (error) {
      console.error('[v0] Seek error:', error);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const value = Number(e.target.value);
      setVolume(value);
      if (playerRef.current) {
        playerRef.current.setVolume(value);
      }
    } catch (error) {
      console.error('[v0] Volume change error:', error);
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const updateHeight = () => {
      const width = containerRef.current?.offsetWidth || 500;
      const height = width * 0.5625;
      setContainerHeight(Math.max(300, height));
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  useEffect(() => {
    if (playerRef.current && playerRef.current.getIframe) {
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const mediaStream = audioContext.createMediaElementAudioSource(playerRef.current.getIframe?.());
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        
        mediaStream.connect(analyser);
        analyser.connect(audioContext.destination);
        
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
        dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
      } catch (error) {
        console.log('[v0] Audio context not available, using fallback');
      }
    }
  }, [playerRef.current]);

  useEffect(() => {
    if (!isPlaying || !analyserRef.current || !dataArrayRef.current) return;

    const updateBeatEnergy = () => {
      analyserRef.current?.getByteFrequencyData(dataArrayRef.current!);
      const data = dataArrayRef.current!;
      
      // Calculate bass energy (low frequencies)
      const bassEnergy = data.slice(0, 5).reduce((a, b) => a + b) / 5;
      const normalizedEnergy = Math.min(1, bassEnergy / 255);
      
      setBeatEnergy(normalizedEnergy);
      requestAnimationFrame(updateBeatEnergy);
    };

    updateBeatEnergy();
  }, [isPlaying]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (volumeControlRef.current && !volumeControlRef.current.contains(event.target as Node)) {
        setShowVolumeControl(false);
      }
    };

    if (showVolumeControl) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showVolumeControl]);

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentTrack) {
    return (
      <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8 text-center">
        <p className="text-slate-400">Adicione uma música para começar</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-800/70 to-slate-900/70 backdrop-blur border border-slate-700/50 rounded-2xl p-8 space-y-8">
      <div ref={youtubePlayerRef} className="hidden" />

      <div ref={containerRef} className="relative w-full rounded-xl overflow-hidden shadow-2xl bg-slate-900">
        <DancePreview 
          trackTitle={currentTrack.title}
          artist={currentTrack.artist}
          isPlaying={isPlaying}
          containerHeight={containerHeight}
          currentTime={currentTime}
          duration={duration}
          youtubePlayerRef={playerRef}
          beatEnergy={beatEnergy}
        />
      </div>

      {/* Track Info */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2 truncate">{currentTrack.title}</h2>
        <p className="text-slate-300">{currentTrack.artist}</p>
        <div className="mt-4 inline-block px-3 py-1 bg-black/50 rounded-full text-xs font-semibold text-white">
          YouTube
        </div>
      </div>

      {/* Progress Bar and Volume Control */}
      <div className="space-y-2">
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={handleProgressChange}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
          style={{
            background: `linear-gradient(to right, #a855f7 0%, #a855f7 ${progress}%, #475569 ${progress}%, #475569 100%)`
          }}
        />
        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>{formatTime(currentTime)}</span>
          <div className="relative" ref={volumeControlRef}>
            <button
              onClick={() => setShowVolumeControl(!showVolumeControl)}
              className="flex items-center gap-1 p-2 rounded hover:bg-slate-700/50 transition text-slate-300 hover:text-white"
            >
              <Volume2 size={16} />
              <span>{volume}%</span>
            </button>
            {showVolumeControl && (
              <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl flex flex-col items-center gap-2 z-50">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="h-32 w-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600 vertical-slider"
                  style={{
                    background: `linear-gradient(to top, #a855f7 0%, #a855f7 ${volume}%, #475569 ${volume}%, #475569 100%)`
                  }}
                  orient="vertical"
                />
                <span className="text-xs font-semibold text-white mt-1">{volume}</span>
              </div>
            )}
          </div>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-6">
        <button
          onClick={onPrevious}
          disabled={currentTrackIndex === 0}
          className="p-3 rounded-full bg-slate-700/50 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-white"
        >
          <SkipBack size={24} />
        </button>

        <button
          onClick={handlePlayPause}
          className="p-4 rounded-full bg-purple-600 hover:bg-purple-700 transition text-white shadow-lg"
        >
          {isPlaying ? <Pause size={32} fill="white" /> : <Play size={32} fill="white" />}
        </button>

        <button
          onClick={onNext}
          disabled={currentTrackIndex === playlist.length - 1}
          className="p-3 rounded-full bg-slate-700/50 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-white"
        >
          <SkipForward size={24} />
        </button>
      </div>
    </div>
  );
}

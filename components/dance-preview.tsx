'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface DancePreviewProps {
  trackTitle: string;
  artist: string;
  isPlaying: boolean;
  containerHeight: number;
  currentTime: number;
  duration: number;
  youtubePlayerRef?: any; // Add reference to YouTube player for audio context
  beatEnergy?: number; // Add beat energy prop
}

export default function DancePreview({ 
  trackTitle, 
  artist, 
  isPlaying, 
  containerHeight,
  currentTime,
  duration,
  youtubePlayerRef,
  beatEnergy = 0
}: DancePreviewProps) {
  const [gifUrl, setGifUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [barHeights, setBarHeights] = useState<number[]>(Array(20).fill(0.3));

  const barCount = 20;

  useEffect(() => {
    const searchGif = async () => {
      setLoading(true);
      try {
        const searchQuery = 'dancing party celebration';
        const response = await fetch(
          `https://api.giphy.com/v1/gifs/search?q=${encodeURIComponent(searchQuery)}&limit=50&api_key=dc6zaTOxFJmzC`
        );
        const data = await response.json();
        
        if (data.data && data.data.length > 0) {
          const randomGif = data.data[Math.floor(Math.random() * Math.min(10, data.data.length))];
          setGifUrl(randomGif.images.original.url);
        }
      } catch (error) {
        console.error('Error fetching GIF:', error);
      } finally {
        setLoading(false);
      }
    };

    searchGif();
  }, [trackTitle]);

  useEffect(() => {
    if (!isPlaying) {
      setBarHeights(Array(barCount).fill(0.3));
      return;
    }

    const updateBars = () => {
      // Use currentTime to create a time-based beat pattern
      const bpm = 120; // Assume 120 BPM
      const beatDuration = 60 / bpm;
      const beatPosition = (currentTime % (beatDuration * 4)) / (beatDuration * 4);
      
      const newHeights = Array.from({ length: barCount }, (_, i) => {
        const barPosition = i / barCount;
        
        // Create a wave pattern based on current time
        const waveProgress = (currentTime * 2) % 1;
        const distanceFromWave = Math.abs(barPosition - waveProgress);
        
        // Bass response (left)
        if (barPosition < 0.3) {
          return 0.2 + Math.max(0, (1 - distanceFromWave * 2)) * 0.7;
        }
        // Mid response (middle)
        else if (barPosition < 0.7) {
          return 0.15 + Math.max(0, (1 - distanceFromWave * 2)) * 0.65;
        }
        // High response (right)
        else {
          return 0.1 + Math.max(0, (1 - distanceFromWave * 2)) * 0.55;
        }
      });

      setBarHeights(newHeights);
    };

    updateBars();
  }, [currentTime, isPlaying]);

  return (
    <div 
      className={`relative w-full rounded-xl overflow-hidden transition-all duration-300 ${
        isPlaying ? 'vaporwave-container' : 'bg-slate-900'
      }`}
      style={{ height: containerHeight }}
    >
      {loading ? (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
          <Loader2 size={40} className="animate-spin text-purple-600" />
        </div>
      ) : gifUrl ? (
        <img
          src={gifUrl || "/placeholder.svg"}
          alt="Dance animation"
          className={`w-full h-full object-cover transition-all duration-500 ${
            isPlaying ? 'opacity-90 brightness-125 saturate-150' : 'opacity-50 brightness-75'
          }`}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
          <p className="text-slate-400 text-lg">Toque a música para dançar!</p>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center gap-1 px-6 py-6 h-48 z-10">
        {Array.from({ length: barCount }).map((_, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm transition-all"
            style={{
              background: `linear-gradient(to top, 
                hsl(${240 + i * 10}, 100%, 50%), 
                hsl(${200 + i * 5}, 100%, 60%))`,
              boxShadow: `0 0 12px hsl(${240 + i * 10}, 100%, 50%), 0 0 20px hsl(${240 + i * 10}, 100%, 50%)aa`,
              minHeight: '4px',
              height: `${barHeights[i] * 100}%`,
              transitionDuration: '100ms',
              transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        ))}
      </div>

      <div className="absolute top-0 right-0 left-0 flex justify-end p-6 z-20">
        <div className="inline-block px-3 py-1 bg-black/70 rounded-full text-xs font-bold text-cyan-400 border border-cyan-400/50">
          ▶ YOUTUBE
        </div>
      </div>
    </div>
  );
}

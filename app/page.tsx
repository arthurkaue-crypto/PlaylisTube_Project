'use client';

import { useState } from 'react';
import MusicPlayer from '@/components/music-player';
import PlaylistManager from '@/components/playlist-manager';
import AddLinkForm from '@/components/add-link-form';

export default function Home() {
  const [playlist, setPlaylist] = useState<Array<{
    id: string;
    title: string;
    artist: string;
    url: string;
    source: 'youtube' | 'spotify';
    thumbnail?: string;
  }>>([]);
  
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  const handleAddTrack = (track: typeof playlist[0]) => {
    setPlaylist([...playlist, { ...track, id: Date.now().toString() }]);
  };

  const handleRemoveTrack = (id: string) => {
    const indexToRemove = playlist.findIndex(track => track.id === id);
    const newPlaylist = playlist.filter(track => track.id !== id);
    setPlaylist(newPlaylist);
    
    if (newPlaylist.length === 0) {
      setCurrentTrackIndex(0);
    } else if (indexToRemove === currentTrackIndex) {
      // Se foi removida a música em reprodução, vai para a anterior ou a primeira
      setCurrentTrackIndex(indexToRemove > 0 ? indexToRemove - 1 : 0);
    } else if (indexToRemove < currentTrackIndex) {
      // Se foi removida uma música anterior, diminui o índice
      setCurrentTrackIndex(currentTrackIndex - 1);
    }
    // Se foi removida uma música posterior, o índice permanece igual
  };

  const handlePlayTrack = (index: number) => {
    setCurrentTrackIndex(index);
  };

  const handleNext = () => {
    if (currentTrackIndex < playlist.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex(currentTrackIndex - 1);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-2 font-mono">♪ PlayList</h1>
          <p className="text-slate-400">Crie sua playlist com links do YouTube e Spotify</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Music Player Section */}
          <div className="lg:col-span-2">
            <MusicPlayer
              playlist={playlist}
              currentTrackIndex={currentTrackIndex}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onTrackSelect={handlePlayTrack}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <AddLinkForm onAddTrack={handleAddTrack} />
          </div>
        </div>

        {/* Playlist Section */}
        <div className="mt-12">
          <PlaylistManager
            playlist={playlist}
            currentTrackIndex={currentTrackIndex}
            onPlayTrack={handlePlayTrack}
            onRemoveTrack={handleRemoveTrack}
          />
        </div>
      </div>
    </main>
  );
}

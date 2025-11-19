'use client';

import { Music, Trash2, Play } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  source: 'youtube' | 'spotify';
  thumbnail?: string;
}

interface PlaylistManagerProps {
  playlist: Track[];
  currentTrackIndex: number;
  onPlayTrack: (index: number) => void;
  onRemoveTrack: (id: string) => void;
}

export default function PlaylistManager({
  playlist,
  currentTrackIndex,
  onPlayTrack,
  onRemoveTrack,
}: PlaylistManagerProps) {
  if (playlist.length === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8 text-center">
        <Music className="mx-auto text-slate-500 mb-4" size={48} />
        <p className="text-slate-400">Sua playlist está vazia</p>
        <p className="text-slate-500 text-sm mt-2">Adicione músicas usando o formulário ao lado</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-800/70 to-slate-900/70 backdrop-blur border border-slate-700/50 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-6">Playlist ({playlist.length})</h3>
      
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {playlist.map((track, index) => (
          <div
            key={track.id}
            className={`flex items-center gap-4 p-4 rounded-lg transition cursor-pointer ${
              index === currentTrackIndex
                ? 'bg-purple-600/30 border border-purple-500/50'
                : 'bg-slate-700/30 border border-slate-600/30 hover:bg-slate-700/50'
            }`}
          >
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg bg-slate-600/50">
              {index === currentTrackIndex ? (
                <Play size={16} className="text-purple-400 fill-purple-400" />
              ) : (
                <span className="text-sm text-slate-400 font-semibold">{index + 1}</span>
              )}
            </div>

            <div className="flex-1 min-w-0" onClick={() => onPlayTrack(index)}>
              <p className="font-semibold text-white truncate">{track.title}</p>
              <p className="text-sm text-slate-400 truncate">{track.artist}</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-1 rounded bg-slate-600/50 text-slate-300">
                {track.source === 'youtube' ? '▶ YT' : '🎵 SP'}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveTrack(track.id);
                }}
                className="p-2 hover:bg-red-600/20 rounded-lg transition text-red-400"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

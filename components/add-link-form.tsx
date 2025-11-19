'use client';

import { useState } from 'react';
import { Plus, Music } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  source: 'youtube';
  thumbnail?: string;
}

interface AddLinkFormProps {
  onAddTrack: (track: Omit<Track, 'id'>) => void;
}

export default function AddLinkForm({ onAddTrack }: AddLinkFormProps) {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const extractVideoId = (inputUrl: string): string | null => {
    try {
      if (inputUrl.includes('youtu.be/')) {
        return inputUrl.split('youtu.be/')[1]?.split('?')[0];
      } else if (inputUrl.includes('youtube.com/watch')) {
        return inputUrl.split('v=')[1]?.split('&')[0];
      }
    } catch (e) {
      return null;
    }
    return null;
  };

  const fetchYouTubeMetadata = async (videoId: string) => {
    try {
      const response = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
      );
      
      if (!response.ok) {
        throw new Error('Could not fetch video metadata');
      }

      const data = await response.json();
      
      // Parse title and artist from the video title
      // Format is usually "Artist - Title" or just "Title"
      let title = data.title || 'Unknown Title';
      let artist = 'YouTube';

      // Try to split by common separators
      if (title.includes(' - ')) {
        const parts = title.split(' - ');
        artist = parts[0].trim();
        title = parts.slice(1).join(' - ').trim();
      } else if (title.includes('|')) {
        const parts = title.split('|');
        artist = parts[0].trim();
        title = parts.slice(1).join('|').trim();
      }

      return {
        title,
        artist,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      };
    } catch (error) {
      console.error('[v0] Metadata fetch error:', error);
      // Fallback with generic info
      return {
        title: 'YouTube Video',
        artist: 'Unknown Artist',
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url.trim()) {
      alert('Por favor, cole um link do YouTube');
      return;
    }

    setIsLoading(true);

    try {
      const videoId = extractVideoId(url);
      if (!videoId) {
        throw new Error('Link do YouTube inválido');
      }

      const metadata = await fetchYouTubeMetadata(videoId);

      onAddTrack({
        title: metadata.title,
        artist: metadata.artist,
        url: videoId,
        source: 'youtube',
        thumbnail: metadata.thumbnail,
      });

      setUrl('');
      alert('Música adicionada com sucesso!');
    } catch (error) {
      console.error('[v0] Erro ao adicionar música:', error);
      alert(error instanceof Error ? error.message : 'Erro ao adicionar música');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-800/70 to-slate-900/70 backdrop-blur border border-slate-700/50 rounded-2xl p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Music className="text-purple-400" size={24} />
        <h3 className="text-lg font-bold text-white">Adicionar Música</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Link do YouTube
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Cole o link do YouTube..."
            className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 transition text-white font-semibold rounded-lg flex items-center justify-center gap-2"
        >
          <Plus size={20} />
          {isLoading ? 'Detectando...' : 'Adicionar à Playlist'}
        </button>
      </form>

      <div className="text-xs text-slate-400 space-y-1">
        <p>💡 Como usar:</p>
        <p>• Copie o link do YouTube</p>
        <p>• Cole aqui e clique em "Adicionar"</p>
        <p>• O título e artista serão detectados automaticamente</p>
      </div>
    </div>
  );
}

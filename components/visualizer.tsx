'use client';

import { useEffect, useRef } from 'react';

interface VisualizerProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
}

export default function Visualizer({ isPlaying, currentTime }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barsRef = useRef<number[]>(Array(32).fill(0));
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawVisualizer = () => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const bars = barsRef.current;
      const barWidth = canvas.width / bars.length;
      const centerY = canvas.height / 2;

      for (let i = 0; i < bars.length; i++) {
        if (isPlaying) {
          bars[i] += (Math.random() * 100 - 50 - bars[i]) * 0.1;
          bars[i] = Math.max(0, Math.min(100, bars[i]));
        } else {
          bars[i] *= 0.92;
        }

        const barHeight = (bars[i] / 100) * (canvas.height / 2.2);
        const hue = (i / bars.length) * 360;

        ctx.fillStyle = `hsl(${hue}, 100%, 60%)`;
        ctx.fillRect(i * barWidth + 2, centerY - barHeight, barWidth - 4, barHeight);

        ctx.fillRect(i * barWidth + 2, centerY, barWidth - 4, barHeight);

        ctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
        ctx.shadowBlur = 10;
        ctx.fillStyle = `hsla(${hue}, 100%, 60%, 0.3)`;
        ctx.fillRect(i * barWidth + 2, centerY - barHeight - 8, barWidth - 4, barHeight + 8);
        ctx.fillRect(i * barWidth + 2, centerY + barHeight, barWidth - 4, barHeight + 8);
      }

      ctx.shadowColor = 'transparent';
      animationRef.current = requestAnimationFrame(drawVisualizer);
    };

    drawVisualizer();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      barsRef.current = barsRef.current.map(() => Math.random() * 100);
    }
  }, [isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={200}
      className="w-full h-auto rounded-lg"
    />
  );
}

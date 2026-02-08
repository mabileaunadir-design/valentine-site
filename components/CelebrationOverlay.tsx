'use client';

import { useEffect, useState } from 'react';

interface CelebrationOverlayProps {
  active: boolean;
  mode?: 'click' | 'pop';
  onDone?: () => void;
}

export default function CelebrationOverlay({ active, mode = 'click', onDone }: CelebrationOverlayProps) {
  const [burstHearts, setBurstHearts] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);
  const [fallingItems, setFallingItems] = useState<Array<{ id: number; emoji: string; delay: number; duration: number }>>([]);
  const [fireworks, setFireworks] = useState<Array<{ id: number; delay: number }>>([]);

  useEffect(() => {
    if (!active) return;

    // Burst hearts - more intense for pop mode
    const burstCount = mode === 'pop' ? 120 : 60;
    const burst = Array.from({ length: burstCount }, (_, i) => {
      const angle = (i / burstCount) * Math.PI * 2;
      const distance = 100 + Math.random() * 150;
      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        delay: Math.random() * 0.15,
      };
    });
    setBurstHearts(burst);

    // Falling confetti - lots of them
    const fallingCount = mode === 'pop' ? 100 : 60;
    const falling = Array.from({ length: fallingCount }, (_, i) => {
      const emojis = ['💖', '💕', '✨', '💝', '🎉', '💗'];
      return {
        id: i,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        delay: Math.random() * 0.4,
        duration: 2 + Math.random() * 1.5,
      };
    });
    setFallingItems(falling);

    // Fireworks bursts - multiple bursts for pop
    const fireworkCount = mode === 'pop' ? 5 : 2;
    const fw = Array.from({ length: fireworkCount }, (_, i) => ({
      id: i,
      delay: Math.random() * 0.6,
    }));
    setFireworks(fw);

    // Auto-hide after animation
    const timer = setTimeout(() => {
      if (onDone) onDone();
    }, mode === 'pop' ? 2000 : 1200);

    return () => clearTimeout(timer);
  }, [active, mode, onDone]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Background flash */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-pink-300 via-red-200 to-purple-200 opacity-0"
        style={{
          animation: mode === 'pop' ? 'celebration-flash-intense 1s ease-out' : 'celebration-flash 0.6s ease-out',
        }}
      />

      {/* Burst hearts - radiating from center */}
      {burstHearts.map((heart) => (
        <div
          key={`burst-${heart.id}`}
          className="absolute text-4xl md:text-5xl font-bold"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            animation: mode === 'pop' ? 'heart-burst-pop-intense 2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' : 'heart-burst-intense 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            animationDelay: `${heart.delay}s`,
            '--tx': `${heart.x}px`,
            '--ty': `${heart.y}px`,
          } as React.CSSProperties & { '--tx': string; '--ty': string }}
        >
          💖
        </div>
      ))}

      {/* Falling confetti - raining from top */}
      {fallingItems.map((item) => (
        <div
          key={`falling-${item.id}`}
          className="absolute text-2xl md:text-3xl opacity-80"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-40px',
            animation: 'fall-confetti-intense',
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
            animationFillMode: 'forwards',
          }}
        >
          {item.emoji}
        </div>
      ))}

      {/* Fireworks bursts */}
      {fireworks.map((fw) => (
        <div key={`fireworks-${fw.id}`}>
          {/* Main burst */}
          <div
            className="absolute w-96 h-96 rounded-full border-2 border-yellow-400 opacity-0"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              animation: 'firework-burst 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
              animationDelay: `${fw.delay}s`,
            }}
          />
          {/* Inner burst glow */}
          <div
            className="absolute w-64 h-64 rounded-full bg-yellow-300 opacity-0 blur-2xl"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              animation: 'firework-glow 1s ease-out forwards',
              animationDelay: `${fw.delay}s`,
            }}
          />
        </div>
      ))}

      {/* Shockwave effect for pop */}
      {mode === 'pop' && (
        <div
          className="absolute w-96 h-96 rounded-full border-4 border-pink-500 opacity-0"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            animation: 'shockwave 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
          }}
        />
      )}
    </div>
  );
}

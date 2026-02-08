'use client';

import { useState, useEffect } from 'react';
import HeartBackground from '@/components/HeartBackground';
import CelebrationOverlay from '@/components/CelebrationOverlay';
import ValentineCard from '@/components/ValentineCard';
import SuccessForm from '@/components/SuccessForm';

function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export default function Home() {
  const [sessionId, setSessionId] = useState('');
  const [answered, setAnswered] = useState(false);
  const [growCount, setGrowCount] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationMode, setCelebrationMode] = useState<'click' | 'pop'>('click');

  // Initialize session ID on mount
  useEffect(() => {
    setSessionId(generateSessionId());
  }, []);

  const handleYes = (count: number) => {
    setGrowCount(count);
    setShowCelebration(true);
    // Will hide celebration on timeout from overlay
  };

  const handleCelebrationDone = () => {
    setShowCelebration(false);
    setAnswered(true);
  };

  return (
    <main className="flex items-center justify-center min-h-screen w-full px-4 py-8">
      <HeartBackground />
      
      {/* Celebration overlay */}
      <CelebrationOverlay 
        active={showCelebration} 
        mode={celebrationMode}
        onDone={handleCelebrationDone}
      />
      
      <div className="relative z-10">
        {!answered ? (
          sessionId && <ValentineCard onYes={handleYes} sessionId={sessionId} />
        ) : (
          sessionId && <SuccessForm noCount={growCount} sessionId={sessionId} />
        )}
      </div>
    </main>
  );
}

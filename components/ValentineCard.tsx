'use client';

import { useRef, useState, useCallback, useEffect } from 'react';

const POP_THRESHOLD = 2.6;
const FORBIDDEN_PADDING = 40;

interface ValentineCardProps {
  onYes: (noCount: number) => void;
  sessionId: string;
}

export default function ValentineCard({ onYes, sessionId }: ValentineCardProps) {
  const [growCount, setGrowCount] = useState(0);
  const [yesPopped, setYesPopped] = useState(false);
  const [isRoaming, setIsRoaming] = useState(false);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const yesButtonRef = useRef<HTMLButtonElement>(null);
  const attemptLockRef = useRef(false);

  // Get viewport bounds (VisualViewport or fallback)
  const getViewportBounds = useCallback(() => {
    if (typeof window !== 'undefined' && (window as any).visualViewport) {
      const vv = (window as any).visualViewport;
      return {
        width: vv.width,
        height: vv.height,
        offsetLeft: vv.offsetLeft,
        offsetTop: vv.offsetTop,
      };
    }
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      offsetLeft: 0,
      offsetTop: 0,
    };
  }, []);

  // Get Yes button forbidden zone
  const getYesForbiddenZone = useCallback(() => {
    if (!yesButtonRef.current) return null;
    const rect = yesButtonRef.current.getBoundingClientRect();
    return {
      left: rect.left - FORBIDDEN_PADDING,
      right: rect.right + FORBIDDEN_PADDING,
      top: rect.top - FORBIDDEN_PADDING,
      bottom: rect.bottom + FORBIDDEN_PADDING,
    };
  }, []);

  // Check if a position intersects the forbidden zone
  const intersectsForbiddenZone = useCallback((x: number, y: number, width: number, height: number, forbidden: any) => {
    if (!forbidden) return false;
    return !(x + width < forbidden.left || x > forbidden.right || y + height < forbidden.top || y > forbidden.bottom);
  }, []);

  // Move No button with viewport roaming and forbidden zone avoidance
  const moveNoButton = useCallback(() => {
    if (!noButtonRef.current) return;

    const vp = getViewportBounds();
    const noRect = noButtonRef.current.getBoundingClientRect();
    const noWidth = noRect.width;
    const noHeight = noRect.height;
    const forbidden = getYesForbiddenZone();

    const maxX = vp.offsetLeft + vp.width - noWidth;
    const minX = vp.offsetLeft;
    const maxY = vp.offsetTop + vp.height - noHeight;
    const minY = vp.offsetTop;

    let newX = 0, newY = 0;
    let found = false;

    // Try to find a position that doesn't intersect forbidden zone
    for (let attempt = 0; attempt < 40; attempt++) {
      const candX = Math.random() * (maxX - minX) + minX;
      const candY = Math.random() * (maxY - minY) + minY;

      if (!intersectsForbiddenZone(candX, candY, noWidth, noHeight, forbidden)) {
        newX = candX;
        newY = candY;
        found = true;
        break;
      }
    }

    // If no valid position found, place at farthest corner from Yes
    if (!found && forbidden) {
      const yesCenterX = (forbidden.left + forbidden.right) / 2;
      const yesCenterY = (forbidden.top + forbidden.bottom) / 2;

      const corners = [
        { x: minX, y: minY },
        { x: maxX, y: minY },
        { x: minX, y: maxY },
        { x: maxX, y: maxY },
      ];

      let farthest = corners[0];
      let maxDist = 0;

      for (const corner of corners) {
        const dist = Math.sqrt((corner.x - yesCenterX) ** 2 + (corner.y - yesCenterY) ** 2);
        if (dist > maxDist) {
          maxDist = dist;
          farthest = corner;
        }
      }

      newX = Math.max(minX, Math.min(farthest.x, maxX));
      newY = Math.max(minY, Math.min(farthest.y, maxY));
    }

    setNoPosition({
      x: newX,
      y: newY,
    });
  }, [getViewportBounds, getYesForbiddenZone, intersectsForbiddenZone]);

  // Handle attempt (hover/touch attempt)
  const handleNoAttempt = useCallback(() => {
    if (attemptLockRef.current) return;
    attemptLockRef.current = true;
    setTimeout(() => {
      attemptLockRef.current = false;
    }, 200);

    // Activate roaming on first interaction
    if (!isRoaming) {
      setIsRoaming(true);
    }

    setGrowCount((prev) => prev + 1);
    moveNoButton();
  }, [moveNoButton, isRoaming]);

  // Handle click
  const handleNoClick = useCallback(() => {
    // Activate roaming on first interaction
    if (!isRoaming) {
      setIsRoaming(true);
    }

    setGrowCount((prev) => prev + 1);
    moveNoButton();
  }, [moveNoButton, isRoaming]);

  // Handle Yes click
  const handleYesClick = async () => {
    if (yesPopped) return;
    
    try {
      await fetch('/api/yes-clicked', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          noCount: growCount,
        }),
      });
    } catch (err) {
      console.error('Failed to send yes-clicked notification:', err);
    }

    onYes(growCount);
  };

  // Handle Yes auto-pop
  const handleYesAutoPop = useCallback(async () => {
    if (yesPopped) return;
    setYesPopped(true);

    try {
      await fetch('/api/yes-clicked', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          noCount: growCount,
        }),
      });
    } catch (err) {
      console.error('Failed to send yes-clicked notification:', err);
    }

    setTimeout(() => {
      onYes(growCount);
    }, 900);
  }, [yesPopped, sessionId, growCount, onYes]);

  // Re-clamp on viewport resize
  useEffect(() => {
    const handleResize = () => {
      moveNoButton();
    };

    window.addEventListener('resize', handleResize);
    if (typeof window !== 'undefined' && (window as any).visualViewport) {
      (window as any).visualViewport.addEventListener('resize', handleResize);
      (window as any).visualViewport.addEventListener('scroll', handleResize);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (typeof window !== 'undefined' && (window as any).visualViewport) {
        (window as any).visualViewport.removeEventListener('resize', handleResize);
        (window as any).visualViewport.removeEventListener('scroll', handleResize);
      }
    };
  }, [moveNoButton]);

  // Check for pop and trigger auto-accept
  useEffect(() => {
    const yesScale = 1 + 0.12 * growCount;
    if (yesScale >= POP_THRESHOLD && !yesPopped) {
      const timer = setTimeout(() => {
        handleYesAutoPop();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [growCount, yesPopped, handleYesAutoPop]);

  const yesScale = 1 + 0.12 * growCount;
  const noScale = Math.max(1 - 0.05 * growCount, 0.7);

  const motivationalMessages = [
    '',
    'Really? 😭',
    'Come on… 💔',
    'Please? 🥺',
    'Just try again… 😢',
    'I promise! 💝',
    'You know you want to… 😉',
    'The "Yes" button is so big now! 👀',
    'It\'s gonna explode soon! 💥',
  ];

  const message = motivationalMessages[Math.min(growCount, motivationalMessages.length - 1)];

  return (
    <div className="relative w-full max-w-sm mx-auto p-8 bg-white rounded-3xl shadow-2xl card-enter">
      {/* Title */}
      <div className="text-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-pink-600 mb-4">
          Mathilda, do you want to be my Valentine?
        </h1>
        <p className="text-lg text-gray-600">I have a surprise for you 💌</p>
      </div>

      {/* Message for grow count */}
      {growCount > 0 && (
        <div className="text-center mb-6 text-sm text-gray-500 min-h-6">
          {message}
        </div>
      )}

      {/* Buttons row - Yes always visible here, No visible only before roaming */}
      <div className="flex items-center justify-center gap-4 mt-8 min-h-[60px]">
        {/* No Button - Toggles between static and roaming positioning */}
        <button
          ref={noButtonRef}
          onPointerEnter={handleNoAttempt}
          onPointerDown={handleNoAttempt}
          onClick={handleNoClick}
          className={`px-6 py-3 bg-red-400 hover:bg-red-500 text-white font-bold rounded-full transition-all duration-300 cursor-pointer active:scale-95 whitespace-nowrap ${
            isRoaming ? 'fixed z-40' : ''
          }`}
          style={
            isRoaming
              ? {
                  left: '0',
                  top: '0',
                  transform: `translate3d(${noPosition.x}px, ${noPosition.y}px, 0) scale(${noScale})`,
                  pointerEvents: 'auto',
                }
              : {
                  transform: `scale(${noScale})`,
                  transformOrigin: 'center',
                  position: 'relative',
                }
          }
        >
          No
        </button>

        {/* Yes Button - Always inside the row, only scales in place */}
        <button
          ref={yesButtonRef}
          onClick={handleYesClick}
          disabled={yesPopped}
          className="px-8 py-4 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-bold rounded-full transition-all duration-300 active:scale-95 whitespace-nowrap"
          style={{
            transform: `scale(${Math.min(yesScale, 4)})`,
            transformOrigin: 'center',
          }}
        >
          Yes
        </button>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { CuraLinkLogo } from './CuraLinkLogo';

interface AppLoadingScreenProps {
  /** Optional custom message underneath the progress bar */
  message?: string;
}

export const AppLoadingScreen: React.FC<AppLoadingScreenProps> = ({
  message = 'Connecting Care & Clinical Systems',
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Immediate initial jump from 0 to 15% for responsive feedback
    const startTimeout = setTimeout(() => {
      setProgress(15);
    }, 40);

    // Dynamic progressive advancement (fast early, gentle taper near ~94%)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 35) return prev + Math.floor(Math.random() * 10) + 8;
        if (prev < 65) return prev + Math.floor(Math.random() * 7) + 5;
        if (prev < 85) return prev + Math.floor(Math.random() * 4) + 2;
        if (prev < 95) return prev + 1;
        return prev;
      });
    }, 180);

    return () => {
      clearTimeout(startTimeout);
      clearInterval(interval);
    };
  }, []);

  const roundedProgress = Math.min(100, Math.round(progress));

  return (
    <main
      className="w-full min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden transition-colors"
      aria-busy="true"
      aria-label="Application is loading"
    >
      <div className="flex flex-col items-center gap-6 max-w-xs w-full px-6">
        {/* Centered Full CuraLink Logo with breathing pulse */}
        <div className="animate-pulse">
          <CuraLinkLogo size={46} />
        </div>

        {/* Dynamic Progress Indicator Container */}
        <div className="w-full max-w-[240px] flex flex-col gap-2 items-center">
          {/* Progress Bar Track */}
          <div
            className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden relative shadow-inner"
            role="progressbar"
            aria-valuenow={roundedProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Loading progress"
          >
            {/* Dynamic Active Fill Bar (0% to ~95%) */}
            <div
              className="h-full bg-gradient-to-r from-secondary via-primary to-secondary rounded-full transition-all duration-300 ease-out relative overflow-hidden shadow-xs"
              style={{ width: `${roundedProgress}%` }}
            >
              {/* Animated gleam / shimmer highlight */}
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-shimmer" />
            </div>
          </div>

          {/* Micro Status with Live Percentage */}
          <div className="flex items-center justify-between w-full text-[10px] font-mono text-outline tracking-wider uppercase">
            <span>Loading Workspace</span>
            <span className="font-semibold text-primary tabular-nums">
              {roundedProgress}%
            </span>
          </div>
        </div>

        {/* Clinical Brand Tagline */}
        <span className="text-[11px] tracking-widest text-outline uppercase font-semibold text-center select-none">
          {message}
        </span>
      </div>
    </main>
  );
};

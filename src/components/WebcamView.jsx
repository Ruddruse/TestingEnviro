import { useRef, useState, useEffect } from 'react';
import { CanvasOverlay } from './CanvasOverlay';

export function WebcamView({
  videoRef,
  isActive,
  canvasRect,
  recommendedSize,
  wallBounds,
  videoDimensions,
  error,
}) {
  const containerRef = useRef(null);
  const [containerDimensions, setContainerDimensions] = useState({ width: 800, height: 600 });

  // Update container dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Update when video dimensions change
  useEffect(() => {
    if (videoDimensions.width > 0) {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerDimensions({ width: rect.width, height: rect.height });
      }
    }
  }, [videoDimensions]);

  return (
    <div className="relative bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
      {/* Video Container */}
      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-slate-800"
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            isActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Canvas Overlay */}
        {isActive && canvasRect && (
          <CanvasOverlay
            canvasRect={canvasRect}
            recommendedSize={recommendedSize}
            wallBounds={wallBounds}
            videoDimensions={videoDimensions}
            containerDimensions={containerDimensions}
          />
        )}

        {/* Placeholder when camera is off */}
        {!isActive && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
            <svg
              className="w-20 h-20 mb-4 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            <p className="text-lg font-medium">Camera Off</p>
            <p className="text-sm opacity-60">Click "Start Camera" to begin</p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-6">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p className="text-lg font-medium text-center">{error}</p>
            <p className="text-sm text-red-300/60 text-center mt-2">
              Please ensure you have granted camera permissions
            </p>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900/90 to-transparent p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isActive && (
              <>
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs text-white font-medium">LIVE</span>
              </>
            )}
          </div>

          {recommendedSize && (
            <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg px-3 py-1.5 text-sm">
              <span className="text-slate-400">Recommended: </span>
              <span className="text-emerald-400 font-semibold">{recommendedSize.label}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

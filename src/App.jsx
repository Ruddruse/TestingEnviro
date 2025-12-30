import { useRef, useCallback, useState } from 'react';
import { useWebcam } from './hooks/useWebcam';
import { useWallDetection } from './hooks/useWallDetection';
import { WebcamView } from './components/WebcamView';
import { Controls } from './components/Controls';

function App() {
  const [isPaused, setIsPaused] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);

  const {
    videoRef,
    isActive,
    error,
    dimensions,
    startWebcam,
    stopWebcam,
  } = useWebcam();

  const {
    wallBounds,
    recommendedSize,
    canvasRect,
    isAnalyzing,
    analyzerReady,
    updateCanvasSize,
  } = useWallDetection(videoRef, isActive, dimensions, isPaused);

  // Capture/pause the camera
  const handleCapture = useCallback(() => {
    if (!videoRef.current || !isActive) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    setCapturedImage(canvas.toDataURL('image/png'));
    setIsPaused(true);
  }, [videoRef, isActive]);

  // Resume live camera
  const handleResume = useCallback(() => {
    setCapturedImage(null);
    setIsPaused(false);
  }, []);

  // Save the captured image with overlay
  const handleSave = useCallback(() => {
    if (!capturedImage) return;

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Draw canvas overlay
      if (canvasRect && recommendedSize) {
        const scaledRect = {
          x: canvasRect.x,
          y: canvasRect.y,
          width: canvasRect.width,
          height: canvasRect.height,
        };

        // Draw frame
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 6;
        ctx.strokeRect(scaledRect.x, scaledRect.y, scaledRect.width, scaledRect.height);

        // Inner accent
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.strokeRect(
          scaledRect.x + 8,
          scaledRect.y + 8,
          scaledRect.width - 16,
          scaledRect.height - 16
        );

        // Label
        const label = recommendedSize.label;
        const labelX = scaledRect.x + scaledRect.width / 2;
        const labelY = scaledRect.y + scaledRect.height + 50;

        ctx.font = 'bold 32px system-ui, sans-serif';
        const textMetrics = ctx.measureText(label);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.beginPath();
        ctx.roundRect(
          labelX - textMetrics.width / 2 - 20,
          labelY - 24,
          textMetrics.width + 40,
          48,
          10
        );
        ctx.fill();

        ctx.fillStyle = '#10b981';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, labelX, labelY);

        // Dimension labels
        ctx.font = '20px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';

        ctx.fillText(
          `${recommendedSize.width}"`,
          labelX,
          scaledRect.y - 25
        );

        ctx.save();
        ctx.translate(scaledRect.x - 25, scaledRect.y + scaledRect.height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(`${recommendedSize.height}"`, 0, 0);
        ctx.restore();
      }

      // Watermark
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.textAlign = 'right';
      ctx.fillText('Canvas Size Advisor', canvas.width - 20, canvas.height - 20);

      // Download
      const link = document.createElement('a');
      link.download = `canvas-sizing-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = capturedImage;
  }, [capturedImage, canvasRect, recommendedSize]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header - Compact on mobile */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white">Canvas Size Advisor</h1>
              <p className="text-xs sm:text-sm text-slate-400 hidden sm:block">AI-powered wall analysis</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Mobile first layout */}
      <main className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full">
        {/* Video View - Full width on mobile, 2/3 on desktop */}
        <div className="flex-1 lg:flex-[2] p-3 sm:p-4 lg:p-6">
          <WebcamView
            videoRef={videoRef}
            isActive={isActive}
            isPaused={isPaused}
            capturedImage={capturedImage}
            canvasRect={canvasRect}
            recommendedSize={recommendedSize}
            wallBounds={wallBounds}
            videoDimensions={dimensions}
            error={error}
          />

          {/* Capture/Resume buttons - Prominent on mobile */}
          {isActive && (
            <div className="mt-4 flex gap-3">
              {!isPaused ? (
                <button
                  onClick={handleCapture}
                  disabled={!recommendedSize}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600
                           hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold
                           py-4 px-6 rounded-2xl transition-colors disabled:opacity-50
                           disabled:cursor-not-allowed shadow-lg shadow-emerald-600/30
                           text-lg"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Capture
                </button>
              ) : (
                <>
                  <button
                    onClick={handleSave}
                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600
                             hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold
                             py-4 px-6 rounded-2xl transition-colors shadow-lg shadow-emerald-600/30
                             text-lg"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Save
                  </button>
                  <button
                    onClick={handleResume}
                    className="flex-1 flex items-center justify-center gap-2 bg-slate-600
                             hover:bg-slate-500 active:bg-slate-700 text-white font-semibold
                             py-4 px-6 rounded-2xl transition-colors shadow-lg
                             text-lg"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Resume
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Controls Panel - Below video on mobile, side on desktop */}
        <div className="lg:flex-1 p-3 sm:p-4 lg:p-6 lg:pl-0">
          <Controls
            isActive={isActive}
            isPaused={isPaused}
            isAnalyzing={isAnalyzing}
            analyzerReady={analyzerReady}
            recommendedSize={recommendedSize}
            wallBounds={wallBounds}
            onStartWebcam={startWebcam}
            onStopWebcam={stopWebcam}
            onSizeChange={updateCanvasSize}
          />

          {/* Available Sizes - Collapsible on mobile */}
          <details className="mt-4 bg-slate-800/50 rounded-xl border border-slate-700/50 group">
            <summary className="p-4 cursor-pointer text-sm font-medium text-slate-300 flex items-center justify-between">
              Available Sizes
              <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-4 pb-4">
              <div className="grid grid-cols-3 sm:grid-cols-2 gap-2">
                {[
                  '36" x 12"',
                  '12" x 12"',
                  '20" x 16"',
                  '20" x 30"',
                  '24" x 36"',
                  '10" x 8"',
                  '24" x 10"',
                  '10" x 14"',
                  '16" x 16"',
                ].map((size) => (
                  <div
                    key={size}
                    className={`text-xs px-2 py-1.5 rounded-lg text-center ${
                      recommendedSize?.label === size
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-700/50 text-slate-400'
                    }`}
                  >
                    {size}
                  </div>
                ))}
              </div>
            </div>
          </details>

          {/* Instructions - Hidden on mobile, shown on desktop */}
          <div className="hidden lg:block mt-4 bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <h3 className="text-sm font-medium text-slate-300 mb-2">How to Use</h3>
            <ol className="text-xs text-slate-400 space-y-1 list-decimal list-inside">
              <li>Point camera at your wall</li>
              <li>AI suggests best canvas size</li>
              <li>Tap Capture when ready</li>
              <li>Save or Resume to try again</li>
            </ol>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

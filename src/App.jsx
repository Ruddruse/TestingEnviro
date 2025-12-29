import { useRef, useCallback } from 'react';
import { useWebcam } from './hooks/useWebcam';
import { useWallDetection } from './hooks/useWallDetection';
import { WebcamView } from './components/WebcamView';
import { Controls } from './components/Controls';

function App() {
  const screenshotCanvasRef = useRef(null);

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
  } = useWallDetection(videoRef, isActive, dimensions);

  const handleScreenshot = useCallback(() => {
    if (!videoRef.current || !isActive) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Set canvas size to video dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame
    ctx.drawImage(video, 0, 0);

    // Draw canvas overlay
    if (canvasRect && recommendedSize) {
      // Scale factors (canvas is at video dimensions)
      const scaleX = 1;
      const scaleY = 1;

      const scaledRect = {
        x: canvasRect.x * scaleX,
        y: canvasRect.y * scaleY,
        width: canvasRect.width * scaleX,
        height: canvasRect.height * scaleY,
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

      // Width
      ctx.fillText(
        `${recommendedSize.width}"`,
        labelX,
        scaledRect.y - 25
      );

      // Height (rotated)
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
  }, [videoRef, isActive, canvasRect, recommendedSize]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Canvas Size Advisor</h1>
              <p className="text-sm text-slate-400">AI-powered wall analysis for perfect canvas sizing</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Video View - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <WebcamView
              videoRef={videoRef}
              isActive={isActive}
              canvasRect={canvasRect}
              recommendedSize={recommendedSize}
              wallBounds={wallBounds}
              videoDimensions={dimensions}
              error={error}
            />

            {/* Instructions */}
            <div className="mt-6 bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
              <h3 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                How to Use
              </h3>
              <ol className="text-sm text-slate-400 space-y-1 list-decimal list-inside">
                <li>Point your camera at the wall where you want to hang a canvas</li>
                <li>The AI will analyze the wall and suggest the best canvas size</li>
                <li>Use the size selector to manually choose a different size</li>
                <li>Toggle orientation (landscape/portrait) with the button</li>
                <li>Take a screenshot to save your visualization</li>
              </ol>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="lg:col-span-1">
            <Controls
              isActive={isActive}
              isAnalyzing={isAnalyzing}
              analyzerReady={analyzerReady}
              recommendedSize={recommendedSize}
              wallBounds={wallBounds}
              onStartWebcam={startWebcam}
              onStopWebcam={stopWebcam}
              onSizeChange={updateCanvasSize}
              onScreenshot={handleScreenshot}
            />

            {/* Available Sizes Reference */}
            <div className="mt-6 bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
              <h3 className="text-sm font-medium text-slate-300 mb-3">Available Sizes</h3>
              <div className="grid grid-cols-2 gap-2">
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
          </div>
        </div>
      </main>

      {/* Hidden canvas for screenshots */}
      <canvas ref={screenshotCanvasRef} className="hidden" />
    </div>
  );
}

export default App;

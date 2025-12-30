import { SizeSelector } from './SizeSelector';

export function Controls({
  isActive,
  isPaused,
  isAnalyzing,
  analyzerReady,
  recommendedSize,
  wallBounds,
  onStartWebcam,
  onStopWebcam,
  onSizeChange,
}) {
  return (
    <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-xl border border-slate-700">
      <h2 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Controls
      </h2>

      <div className="space-y-3 sm:space-y-4">
        {/* Camera Controls */}
        <div className="flex gap-2 sm:gap-3">
          {!isActive ? (
            <button
              onClick={onStartWebcam}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-600
                         hover:bg-emerald-500 active:bg-emerald-700 text-white font-medium
                         py-3 px-4 rounded-xl transition-colors shadow-lg shadow-emerald-600/20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              Start Camera
            </button>
          ) : (
            <button
              onClick={onStopWebcam}
              className="flex-1 flex items-center justify-center gap-2 bg-red-600
                         hover:bg-red-500 active:bg-red-700 text-white font-medium
                         py-3 px-4 rounded-xl transition-colors shadow-lg shadow-red-600/20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
              </svg>
              Stop Camera
            </button>
          )}
        </div>

        {/* Status indicators */}
        <div className="flex flex-wrap gap-2">
          <div
            className={`flex items-center gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium ${
              isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600/50 text-slate-400'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            {isActive ? 'Active' : 'Off'}
          </div>

          <div
            className={`flex items-center gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium ${
              analyzerReady ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-600/50 text-slate-400'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${analyzerReady ? 'bg-blue-400' : 'bg-slate-500 animate-pulse'}`} />
            AI {analyzerReady ? 'Ready' : 'Loading'}
          </div>

          {isPaused && (
            <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium bg-amber-500/20 text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Paused
            </div>
          )}

          {isAnalyzing && !isPaused && (
            <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300">
              <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Scanning
            </div>
          )}
        </div>

        {/* Size Selector */}
        <div className="pt-2 border-t border-slate-700">
          <SizeSelector
            currentSize={recommendedSize}
            onSizeChange={onSizeChange}
            disabled={!isActive && !isPaused}
          />
        </div>

        {/* Wall Info - Compact on mobile */}
        {wallBounds && (
          <div className="pt-2 border-t border-slate-700">
            <h3 className="text-xs sm:text-sm font-medium text-slate-300 mb-2">Detected Wall</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-700/50 rounded-lg p-2">
                <span className="text-slate-400">Width</span>
                <p className="text-white font-medium">{(wallBounds.estimatedWidthInches / 12).toFixed(1)} ft</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-2">
                <span className="text-slate-400">Height</span>
                <p className="text-white font-medium">{(wallBounds.estimatedHeightInches / 12).toFixed(1)} ft</p>
              </div>
            </div>
            {/* Detection metrics */}
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-700/50 rounded-lg p-2">
                <span className="text-slate-400">Coverage</span>
                <p className="text-cyan-400 font-medium">{Math.round((wallBounds.coverage || 0) * 100)}%</p>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-2">
                <span className="text-slate-400">Detail</span>
                <p className="text-amber-400 font-medium">{Math.round((wallBounds.edgeDensity || 0) * 100)}%</p>
              </div>
            </div>
            {/* Confidence bar */}
            <div className="mt-2 bg-slate-700/50 rounded-lg p-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400">Confidence</span>
                <span className="text-white font-medium">{Math.round(wallBounds.confidence * 100)}%</span>
              </div>
              <div className="h-1.5 bg-slate-600 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.round(wallBounds.confidence * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Refresh indicator */}
        {isActive && !isPaused && (
          <div className="text-xs text-slate-500 text-center">
            Updates every 2 seconds
          </div>
        )}
      </div>
    </div>
  );
}

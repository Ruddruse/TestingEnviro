import { UNIQUE_SIZES } from '../utils/canvasSizes';

export function SizeSelector({ currentSize, onSizeChange, disabled }) {
  const handleChange = (e) => {
    const index = parseInt(e.target.value, 10);
    const size = UNIQUE_SIZES[index];

    if (size) {
      onSizeChange(size);
    }
  };

  const handleOrientationToggle = () => {
    if (currentSize && currentSize.width !== currentSize.height) {
      // Swap width and height
      onSizeChange({
        width: currentSize.height,
        height: currentSize.width,
        label: `${currentSize.height}" x ${currentSize.width}"`,
      });
    }
  };

  const currentIndex = UNIQUE_SIZES.findIndex(
    (s) =>
      (s.width === currentSize?.width && s.height === currentSize?.height) ||
      (s.width === currentSize?.height && s.height === currentSize?.width)
  );

  const isLandscape = currentSize && currentSize.width > currentSize.height;
  const isSquare = currentSize && currentSize.width === currentSize.height;

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium text-slate-300">Canvas Size</label>

      <div className="flex gap-2">
        <select
          value={currentIndex >= 0 ? currentIndex : ''}
          onChange={handleChange}
          disabled={disabled}
          className="flex-1 bg-slate-700 text-white rounded-lg px-4 py-2.5 text-sm
                     border border-slate-600 focus:border-emerald-500 focus:ring-2
                     focus:ring-emerald-500/20 focus:outline-none
                     disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors"
        >
          <option value="" disabled>
            Select a size...
          </option>
          {UNIQUE_SIZES.map((size, index) => (
            <option key={size.label} value={index}>
              {size.label}
            </option>
          ))}
        </select>

        {!isSquare && (
          <button
            onClick={handleOrientationToggle}
            disabled={disabled || !currentSize}
            className="flex items-center justify-center w-12 h-12 bg-slate-700
                       rounded-lg border border-slate-600 hover:border-emerald-500
                       hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed
                       transition-colors group"
            title={isLandscape ? 'Switch to Portrait' : 'Switch to Landscape'}
          >
            <svg
              className={`w-5 h-5 text-slate-300 group-hover:text-emerald-400 transition-transform ${
                isLandscape ? '' : 'rotate-90'
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="6" width="18" height="12" rx="2" strokeWidth="2" />
            </svg>
          </button>
        )}
      </div>

      {currentSize && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span
            className={`px-2 py-1 rounded ${
              isSquare
                ? 'bg-purple-500/20 text-purple-300'
                : isLandscape
                ? 'bg-blue-500/20 text-blue-300'
                : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            {isSquare ? 'Square' : isLandscape ? 'Landscape' : 'Portrait'}
          </span>
          <span>
            Area: {currentSize.width * currentSize.height} sq in
          </span>
        </div>
      )}
    </div>
  );
}

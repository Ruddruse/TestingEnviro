// Canvas print sizes in inches (width x height)
// Sorted by area (largest first) for recommendation logic
export const CANVAS_SIZES = [
  { width: 24, height: 36, label: '24" x 36"', area: 864 },
  { width: 36, height: 24, label: '36" x 24"', area: 864 },
  { width: 20, height: 30, label: '20" x 30"', area: 600 },
  { width: 30, height: 20, label: '30" x 20"', area: 600 },
  { width: 36, height: 12, label: '36" x 12"', area: 432 },
  { width: 12, height: 36, label: '12" x 36"', area: 432 },
  { width: 20, height: 16, label: '20" x 16"', area: 320 },
  { width: 16, height: 20, label: '16" x 20"', area: 320 },
  { width: 16, height: 16, label: '16" x 16"', area: 256 },
  { width: 24, height: 10, label: '24" x 10"', area: 240 },
  { width: 10, height: 24, label: '10" x 24"', area: 240 },
  { width: 12, height: 12, label: '12" x 12"', area: 144 },
  { width: 10, height: 14, label: '10" x 14"', area: 140 },
  { width: 14, height: 10, label: '14" x 10"', area: 140 },
  { width: 10, height: 8, label: '10" x 8"', area: 80 },
  { width: 8, height: 10, label: '8" x 10"', area: 80 },
];

// Get unique sizes for the selector (without duplicates for orientation)
export const UNIQUE_SIZES = [
  { width: 24, height: 36, label: '24" x 36"' },
  { width: 20, height: 30, label: '20" x 30"' },
  { width: 36, height: 12, label: '36" x 12"' },
  { width: 20, height: 16, label: '20" x 16"' },
  { width: 16, height: 16, label: '16" x 16"' },
  { width: 24, height: 10, label: '24" x 10"' },
  { width: 12, height: 12, label: '12" x 12"' },
  { width: 10, height: 14, label: '10" x 14"' },
  { width: 10, height: 8, label: '10" x 8"' },
];

// Find the best canvas size for estimated wall dimensions
export function findBestCanvasSize(wallWidthInches, wallHeightInches) {
  // We want to fill about 50-70% of the wall for optimal visual impact
  const targetCoverage = 0.6;
  const targetWidth = wallWidthInches * targetCoverage;
  const targetHeight = wallHeightInches * targetCoverage;

  // Filter sizes that would fit on the wall (with some margin)
  const maxAllowedWidth = wallWidthInches * 0.8;
  const maxAllowedHeight = wallHeightInches * 0.8;

  const fittingSizes = CANVAS_SIZES.filter(size =>
    size.width <= maxAllowedWidth && size.height <= maxAllowedHeight
  );

  if (fittingSizes.length === 0) {
    // Return smallest size if nothing fits
    return CANVAS_SIZES[CANVAS_SIZES.length - 1];
  }

  // Find the largest size that fits well
  // Prefer sizes that maintain good proportions relative to wall
  let bestSize = fittingSizes[0];
  let bestScore = 0;

  for (const size of fittingSizes) {
    // Score based on how close to target coverage and aspect ratio match
    const widthRatio = size.width / targetWidth;
    const heightRatio = size.height / targetHeight;

    // Prefer sizes close to target coverage (not too small, not too big)
    const coverageScore = 1 - Math.abs(1 - Math.min(widthRatio, heightRatio));

    // Prefer larger sizes (area score)
    const areaScore = size.area / CANVAS_SIZES[0].area;

    // Combined score
    const score = (coverageScore * 0.6) + (areaScore * 0.4);

    if (score > bestScore) {
      bestScore = score;
      bestSize = size;
    }
  }

  return bestSize;
}

// Convert canvas size to screen pixels based on wall dimensions and video dimensions
export function canvasSizeToPixels(canvasSize, wallBounds, videoWidth, videoHeight) {
  const wallPixelWidth = wallBounds.width;
  const wallPixelHeight = wallBounds.height;

  // Estimate inches per pixel based on assumed wall dimensions
  const estimatedWallWidthInches = wallBounds.estimatedWidthInches || 96; // Default 8 feet
  const estimatedWallHeightInches = wallBounds.estimatedHeightInches || 96; // Default 8 feet

  const inchesPerPixelX = estimatedWallWidthInches / wallPixelWidth;
  const inchesPerPixelY = estimatedWallHeightInches / wallPixelHeight;

  // Convert canvas inches to pixels
  const canvasPixelWidth = canvasSize.width / inchesPerPixelX;
  const canvasPixelHeight = canvasSize.height / inchesPerPixelY;

  // Center the canvas on the wall
  const x = wallBounds.x + (wallPixelWidth - canvasPixelWidth) / 2;
  const y = wallBounds.y + (wallPixelHeight - canvasPixelHeight) / 2;

  return {
    x,
    y,
    width: canvasPixelWidth,
    height: canvasPixelHeight,
  };
}

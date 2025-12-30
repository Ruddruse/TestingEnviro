import * as tf from '@tensorflow/tfjs';

// Wall detection using image analysis
// Analyzes camera feed to detect wall regions and estimate their real-world dimensions

export class WallAnalyzer {
  constructor() {
    this.isReady = false;
    this.previousBounds = null;
  }

  async initialize() {
    await tf.ready();
    this.isReady = true;
    console.log('Wall analyzer initialized with backend:', tf.getBackend());
  }

  // Analyze the video frame to detect wall regions
  async analyzeFrame(videoElement) {
    if (!this.isReady || !videoElement) return null;

    return tf.tidy(() => {
      // Capture frame as tensor
      const frame = tf.browser.fromPixels(videoElement);
      const [height, width] = frame.shape.slice(0, 2);

      // Convert to grayscale
      const grayscale = frame.mean(2);

      // Detect edges
      const edges = this.detectEdges(grayscale);

      // Detect horizontal and vertical lines (wall boundaries)
      const lineInfo = this.detectLines(edges, width, height);

      // Find wall region based on edges and color uniformity
      const wallMask = this.findWallRegion(edges, grayscale, frame, width, height);

      // Calculate wall bounds and estimate dimensions
      const bounds = this.calculateWallBounds(wallMask, edges, lineInfo, width, height);

      return bounds;
    });
  }

  detectEdges(grayscale) {
    const [height, width] = grayscale.shape;

    // Sobel kernels
    const sobelX = tf.tensor2d([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]);
    const sobelY = tf.tensor2d([[-1, -2, -1], [0, 0, 0], [1, 2, 1]]);

    const input = grayscale.reshape([1, height, width, 1]);
    const kernelX = sobelX.reshape([3, 3, 1, 1]);
    const kernelY = sobelY.reshape([3, 3, 1, 1]);

    const gradX = tf.conv2d(input, kernelX, 1, 'same');
    const gradY = tf.conv2d(input, kernelY, 1, 'same');

    const magnitude = tf.sqrt(tf.add(tf.square(gradX), tf.square(gradY)));

    return magnitude.reshape([height, width]);
  }

  detectLines(edges, width, height) {
    // Sample edge data to find strong horizontal and vertical lines
    const edgeData = edges.arraySync();

    // Look for horizontal lines (potential floor/ceiling boundaries)
    const horizontalStrength = new Array(height).fill(0);
    // Look for vertical lines (potential wall corners)
    const verticalStrength = new Array(width).fill(0);

    const sampleStep = 4;

    for (let y = 0; y < height; y += sampleStep) {
      for (let x = 0; x < width; x += sampleStep) {
        const edgeVal = edgeData[y][x];
        horizontalStrength[y] += edgeVal;
        verticalStrength[x] += edgeVal;
      }
    }

    // Find strongest horizontal lines (top and bottom of wall)
    let topLine = 0;
    let bottomLine = height;
    const hThreshold = Math.max(...horizontalStrength) * 0.4;

    for (let y = 0; y < height * 0.4; y++) {
      if (horizontalStrength[y] > hThreshold) {
        topLine = y;
        break;
      }
    }

    for (let y = height - 1; y > height * 0.6; y--) {
      if (horizontalStrength[y] > hThreshold) {
        bottomLine = y;
        break;
      }
    }

    // Find strongest vertical lines (left and right boundaries)
    let leftLine = 0;
    let rightLine = width;
    const vThreshold = Math.max(...verticalStrength) * 0.4;

    for (let x = 0; x < width * 0.4; x++) {
      if (verticalStrength[x] > vThreshold) {
        leftLine = x;
        break;
      }
    }

    for (let x = width - 1; x > width * 0.6; x--) {
      if (verticalStrength[x] > vThreshold) {
        rightLine = x;
        break;
      }
    }

    return {
      topLine,
      bottomLine,
      leftLine,
      rightLine,
      horizontalStrength,
      verticalStrength,
    };
  }

  findWallRegion(edges, grayscale, colorFrame, width, height) {
    const edgeMean = edges.mean();
    const edgeStd = tf.moments(edges).variance.sqrt();

    // Dynamic threshold based on scene content
    const threshold = tf.add(edgeMean, tf.mul(edgeStd, 0.3));
    const lowEdgeMask = edges.less(threshold);

    // Color uniformity check
    const colorVariance = this.calculateLocalColorVariance(colorFrame, width, height);
    const colorMean = colorVariance.mean();
    const uniformColorMask = colorVariance.less(tf.mul(colorMean, 1.2));

    const wallMask = tf.logicalAnd(lowEdgeMask, uniformColorMask);

    return wallMask;
  }

  calculateLocalColorVariance(colorFrame, width, height) {
    const reshaped = colorFrame.toFloat().div(255);

    // Use smaller pool size for more local analysis
    const poolSize = 8;
    const pooled = tf.avgPool(reshaped.reshape([1, height, width, 3]), poolSize, poolSize, 'same');
    const upscaled = tf.image.resizeBilinear(pooled, [height, width]);

    const diff = tf.sub(reshaped, upscaled.reshape([height, width, 3]));
    const variance = tf.mean(tf.square(diff), 2);

    return variance;
  }

  calculateWallBounds(wallMask, edges, lineInfo, width, height) {
    const maskData = wallMask.arraySync();
    const edgeData = edges.arraySync();

    // Find wall region bounds from mask
    let minX = width, maxX = 0, minY = height, maxY = 0;
    let wallPixelCount = 0;
    let totalEdgeStrength = 0;

    const stepSize = 4;
    const samples = [];

    for (let y = 0; y < height; y += stepSize) {
      for (let x = 0; x < width; x += stepSize) {
        if (maskData[y][x]) {
          wallPixelCount++;
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
          samples.push({ x, y });
        }
        totalEdgeStrength += edgeData[y][x];
      }
    }

    // Use line detection to refine bounds
    if (lineInfo.topLine > 0) minY = Math.max(minY, lineInfo.topLine);
    if (lineInfo.bottomLine < height) maxY = Math.min(maxY, lineInfo.bottomLine);
    if (lineInfo.leftLine > 0) minX = Math.max(minX, lineInfo.leftLine);
    if (lineInfo.rightLine < width) maxX = Math.min(maxX, lineInfo.rightLine);

    // Fallback if no wall detected
    if (wallPixelCount < 50) {
      minX = width * 0.15;
      maxX = width * 0.85;
      minY = height * 0.15;
      maxY = height * 0.85;
    }

    const wallWidth = maxX - minX;
    const wallHeight = maxY - minY;
    const wallArea = wallWidth * wallHeight;
    const frameArea = width * height;
    const coverage = wallArea / frameArea;

    // Calculate edge density within the wall region (more edges = more detail/objects = smaller space)
    const avgEdgeStrength = totalEdgeStrength / ((width / stepSize) * (height / stepSize));

    // Normalize edge strength (higher = busier scene)
    const normalizedEdgeStrength = Math.min(1, avgEdgeStrength / 50);

    // Calculate wall aspect ratio
    const wallAspect = wallWidth / wallHeight;

    // Dynamic dimension estimation based on multiple factors:
    // 1. Coverage (how much of frame is wall)
    // 2. Edge density (busy scenes suggest smaller visible area)
    // 3. Aspect ratio (wide vs tall walls)
    // 4. Detected boundaries

    // Base estimation using continuous scale instead of buckets
    // Coverage ranges from 0 to 1, map to wall size
    // High coverage (close up) = smaller visible wall (30-60 inches)
    // Low coverage (far away) = larger visible wall (100-180 inches)

    const coverageScore = 1 - coverage; // Invert: low coverage = large wall
    const edgeScore = 1 - normalizedEdgeStrength; // Low edges = cleaner wall = larger space

    // Combine scores with weights
    const combinedScore = (coverageScore * 0.6) + (edgeScore * 0.4);

    // Map to inch ranges: 30 inches (score=0) to 180 inches (score=1)
    const baseWidthInches = 30 + (combinedScore * 150);

    // Adjust for aspect ratio
    let estimatedWidthInches = baseWidthInches;
    let estimatedHeightInches = baseWidthInches / wallAspect;

    // Clamp to reasonable wall dimensions
    estimatedWidthInches = Math.max(24, Math.min(200, estimatedWidthInches));
    estimatedHeightInches = Math.max(24, Math.min(144, estimatedHeightInches));

    // Adjust based on detected line boundaries
    const boundaryConfidence =
      (lineInfo.topLine > 0 ? 0.25 : 0) +
      (lineInfo.bottomLine < height ? 0.25 : 0) +
      (lineInfo.leftLine > 0 ? 0.25 : 0) +
      (lineInfo.rightLine < width ? 0.25 : 0);

    // If strong boundaries detected, trust the aspect ratio more
    if (boundaryConfidence > 0.5) {
      const detectedAspect = (lineInfo.rightLine - lineInfo.leftLine) /
        (lineInfo.bottomLine - lineInfo.topLine);
      if (detectedAspect > 0.5 && detectedAspect < 3) {
        estimatedHeightInches = estimatedWidthInches / detectedAspect;
      }
    }

    // Calculate confidence based on wall detection quality
    const confidence = Math.min(1,
      (wallPixelCount / 300) * 0.4 +
      (1 - normalizedEdgeStrength) * 0.3 +
      boundaryConfidence * 0.3
    );

    return {
      x: minX,
      y: minY,
      width: wallWidth,
      height: wallHeight,
      estimatedWidthInches: Math.round(estimatedWidthInches),
      estimatedHeightInches: Math.round(estimatedHeightInches),
      confidence: Math.round(confidence * 100) / 100,
      coverage: Math.round(coverage * 100) / 100,
      edgeDensity: Math.round(normalizedEdgeStrength * 100) / 100,
    };
  }
}

// Singleton instance
let analyzerInstance = null;

export async function getWallAnalyzer() {
  if (!analyzerInstance) {
    analyzerInstance = new WallAnalyzer();
    await analyzerInstance.initialize();
  }
  return analyzerInstance;
}

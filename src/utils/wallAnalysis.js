import * as tf from '@tensorflow/tfjs';

// Wall detection using image analysis
// This uses a combination of edge detection and color analysis to find wall regions

export class WallAnalyzer {
  constructor() {
    this.isReady = false;
    this.lastAnalysis = null;
  }

  async initialize() {
    // Ensure TensorFlow.js is ready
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

      // Convert to grayscale for edge detection
      const grayscale = frame.mean(2);

      // Detect edges using Sobel-like filter
      const edges = this.detectEdges(grayscale);

      // Find the largest continuous low-edge region (likely wall)
      const wallMask = this.findWallRegion(edges, grayscale, frame, width, height);

      // Calculate wall bounds from mask
      const bounds = this.calculateWallBounds(wallMask, width, height);

      return bounds;
    });
  }

  detectEdges(grayscale) {
    // Simple edge detection using gradient magnitude
    const [height, width] = grayscale.shape;

    // Sobel kernels
    const sobelX = tf.tensor2d([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]);
    const sobelY = tf.tensor2d([[-1, -2, -1], [0, 0, 0], [1, 2, 1]]);

    // Reshape for conv2d
    const input = grayscale.reshape([1, height, width, 1]);
    const kernelX = sobelX.reshape([3, 3, 1, 1]);
    const kernelY = sobelY.reshape([3, 3, 1, 1]);

    // Apply Sobel filters
    const gradX = tf.conv2d(input, kernelX, 1, 'same');
    const gradY = tf.conv2d(input, kernelY, 1, 'same');

    // Gradient magnitude
    const magnitude = tf.sqrt(tf.add(tf.square(gradX), tf.square(gradY)));

    return magnitude.reshape([height, width]);
  }

  findWallRegion(edges, grayscale, colorFrame, width, height) {
    // Threshold edges
    const edgeMean = edges.mean();
    const edgeStd = tf.moments(edges).variance.sqrt();

    // Areas with low edge content are likely walls
    const threshold = tf.add(edgeMean, tf.mul(edgeStd, 0.5));
    const lowEdgeMask = edges.less(threshold);

    // Also look for color uniformity
    const colorVariance = this.calculateLocalColorVariance(colorFrame, width, height);
    const colorThreshold = colorVariance.mean();
    const uniformColorMask = colorVariance.less(tf.mul(colorThreshold, 1.5));

    // Combine masks
    const wallMask = tf.logicalAnd(lowEdgeMask, uniformColorMask);

    return wallMask;
  }

  calculateLocalColorVariance(colorFrame, width, height) {
    // Calculate local color variance using a pooling approach
    const reshaped = colorFrame.toFloat().div(255);

    // Use average pooling to get local means
    const pooled = tf.avgPool(reshaped.reshape([1, height, width, 3]), 16, 16, 'same');

    // Upscale back
    const upscaled = tf.image.resizeBilinear(pooled, [height, width]);

    // Calculate difference from local mean
    const diff = tf.sub(reshaped, upscaled.reshape([height, width, 3]));
    const variance = tf.mean(tf.square(diff), 2);

    return variance;
  }

  calculateWallBounds(wallMask, width, height) {
    // Convert mask to array to find bounds
    const maskData = wallMask.arraySync();

    // Find the bounding box of the wall region
    let minX = width, maxX = 0, minY = height, maxY = 0;
    let wallPixelCount = 0;

    // Sample the mask (don't need every pixel for bounds estimation)
    const stepSize = 4;

    for (let y = 0; y < height; y += stepSize) {
      for (let x = 0; x < width; x += stepSize) {
        if (maskData[y][x]) {
          wallPixelCount++;
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
      }
    }

    // If no wall detected, use center portion of frame
    if (wallPixelCount < 100) {
      minX = width * 0.1;
      maxX = width * 0.9;
      minY = height * 0.1;
      maxY = height * 0.9;
    }

    // Add some padding
    const padding = 20;
    minX = Math.max(0, minX - padding);
    maxX = Math.min(width, maxX + padding);
    minY = Math.max(0, minY - padding);
    maxY = Math.min(height, maxY + padding);

    const wallWidth = maxX - minX;
    const wallHeight = maxY - minY;

    // Estimate real-world dimensions based on typical wall sizes and camera FOV
    // Assume typical webcam has ~60 degree horizontal FOV
    // Estimate distance based on how much of frame the wall fills
    const frameCoverage = (wallWidth * wallHeight) / (width * height);

    // Heuristic: larger coverage = closer = smaller wall visible
    // Typical walls are 8-12 feet wide
    let estimatedWidthInches, estimatedHeightInches;

    if (frameCoverage > 0.7) {
      // Close up - seeing maybe 4-6 feet of wall
      estimatedWidthInches = 60;
      estimatedHeightInches = 48;
    } else if (frameCoverage > 0.4) {
      // Medium distance - seeing 6-10 feet
      estimatedWidthInches = 96;
      estimatedHeightInches = 72;
    } else {
      // Far away - seeing large portion of wall
      estimatedWidthInches = 144;
      estimatedHeightInches = 96;
    }

    // Adjust based on aspect ratio of detected wall
    const wallAspect = wallWidth / wallHeight;
    if (wallAspect > 1.5) {
      // Wide wall
      estimatedWidthInches *= 1.2;
    } else if (wallAspect < 0.8) {
      // Tall wall (unusual)
      estimatedHeightInches *= 1.2;
    }

    return {
      x: minX,
      y: minY,
      width: wallWidth,
      height: wallHeight,
      estimatedWidthInches: Math.round(estimatedWidthInches),
      estimatedHeightInches: Math.round(estimatedHeightInches),
      confidence: Math.min(1, wallPixelCount / 500),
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

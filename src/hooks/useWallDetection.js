import { useState, useEffect, useRef, useCallback } from 'react';
import { getWallAnalyzer } from '../utils/wallAnalysis';
import { findBestCanvasSize, canvasSizeToPixels } from '../utils/canvasSizes';

export function useWallDetection(videoRef, isActive, dimensions, isPaused = false) {
  const [wallBounds, setWallBounds] = useState(null);
  const [recommendedSize, setRecommendedSize] = useState(null);
  const [canvasRect, setCanvasRect] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzerReady, setAnalyzerReady] = useState(false);

  const analyzerRef = useRef(null);
  const intervalRef = useRef(null);

  // Initialize analyzer
  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const analyzer = await getWallAnalyzer();
        if (mounted) {
          analyzerRef.current = analyzer;
          setAnalyzerReady(true);
        }
      } catch (err) {
        console.error('Failed to initialize wall analyzer:', err);
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, []);

  // Analyze frames every 2 seconds when webcam is active and not paused
  useEffect(() => {
    if (!isActive || !analyzerReady || !videoRef.current || isPaused) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const analyzeFrame = async () => {
      if (!videoRef.current || isPaused) return;

      setIsAnalyzing(true);

      try {
        const bounds = await analyzerRef.current.analyzeFrame(videoRef.current);

        if (bounds) {
          setWallBounds(bounds);

          // Find best canvas size for detected wall
          const bestSize = findBestCanvasSize(
            bounds.estimatedWidthInches,
            bounds.estimatedHeightInches
          );
          setRecommendedSize(bestSize);

          // Calculate canvas rectangle in pixels
          const rect = canvasSizeToPixels(
            bestSize,
            bounds,
            dimensions.width,
            dimensions.height
          );
          setCanvasRect(rect);
        }
      } catch (err) {
        console.error('Analysis error:', err);
      }

      setIsAnalyzing(false);
    };

    // Run immediately on start
    analyzeFrame();

    // Then run every 2 seconds
    intervalRef.current = setInterval(analyzeFrame, 2000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, analyzerReady, videoRef, dimensions, isPaused]);

  // Update canvas rect when size changes manually
  const updateCanvasSize = useCallback(
    (newSize) => {
      setRecommendedSize(newSize);

      if (wallBounds && dimensions.width > 0) {
        const rect = canvasSizeToPixels(
          newSize,
          wallBounds,
          dimensions.width,
          dimensions.height
        );
        setCanvasRect(rect);
      }
    },
    [wallBounds, dimensions]
  );

  return {
    wallBounds,
    recommendedSize,
    canvasRect,
    isAnalyzing,
    analyzerReady,
    updateCanvasSize,
  };
}

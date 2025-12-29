import { useState, useEffect, useRef, useCallback } from 'react';
import { getWallAnalyzer } from '../utils/wallAnalysis';
import { findBestCanvasSize, canvasSizeToPixels } from '../utils/canvasSizes';

export function useWallDetection(videoRef, isActive, dimensions) {
  const [wallBounds, setWallBounds] = useState(null);
  const [recommendedSize, setRecommendedSize] = useState(null);
  const [canvasRect, setCanvasRect] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzerReady, setAnalyzerReady] = useState(false);

  const analyzerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastAnalysisTime = useRef(0);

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

  // Analyze frames when webcam is active
  useEffect(() => {
    if (!isActive || !analyzerReady || !videoRef.current) {
      return;
    }

    const analyzeLoop = async () => {
      const now = Date.now();

      // Analyze every 500ms to avoid overloading
      if (now - lastAnalysisTime.current > 500) {
        lastAnalysisTime.current = now;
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
      }

      animationFrameRef.current = requestAnimationFrame(analyzeLoop);
    };

    analyzeLoop();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isActive, analyzerReady, videoRef, dimensions]);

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

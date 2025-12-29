import { useRef, useEffect } from 'react';

export function CanvasOverlay({
  canvasRect,
  recommendedSize,
  wallBounds,
  videoDimensions,
  containerDimensions,
}) {
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!overlayRef.current || !canvasRect || !videoDimensions.width) return;

    const ctx = overlayRef.current.getContext('2d');
    const { width, height } = containerDimensions;

    // Calculate scale factors
    const scaleX = width / videoDimensions.width;
    const scaleY = height / videoDimensions.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw wall bounds (semi-transparent)
    if (wallBounds) {
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 5]);
      ctx.strokeRect(
        wallBounds.x * scaleX,
        wallBounds.y * scaleY,
        wallBounds.width * scaleX,
        wallBounds.height * scaleY
      );
      ctx.setLineDash([]);
    }

    // Draw canvas frame outline
    const scaledRect = {
      x: canvasRect.x * scaleX,
      y: canvasRect.y * scaleY,
      width: canvasRect.width * scaleX,
      height: canvasRect.height * scaleY,
    };

    // Shadow/glow effect
    ctx.shadowColor = 'rgba(16, 185, 129, 0.6)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Outer frame
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.strokeRect(scaledRect.x, scaledRect.y, scaledRect.width, scaledRect.height);

    // Reset shadow
    ctx.shadowBlur = 0;

    // Inner accent line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      scaledRect.x + 6,
      scaledRect.y + 6,
      scaledRect.width - 12,
      scaledRect.height - 12
    );

    // Corner accents
    const cornerSize = 20;
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;

    // Top-left corner
    ctx.beginPath();
    ctx.moveTo(scaledRect.x, scaledRect.y + cornerSize);
    ctx.lineTo(scaledRect.x, scaledRect.y);
    ctx.lineTo(scaledRect.x + cornerSize, scaledRect.y);
    ctx.stroke();

    // Top-right corner
    ctx.beginPath();
    ctx.moveTo(scaledRect.x + scaledRect.width - cornerSize, scaledRect.y);
    ctx.lineTo(scaledRect.x + scaledRect.width, scaledRect.y);
    ctx.lineTo(scaledRect.x + scaledRect.width, scaledRect.y + cornerSize);
    ctx.stroke();

    // Bottom-left corner
    ctx.beginPath();
    ctx.moveTo(scaledRect.x, scaledRect.y + scaledRect.height - cornerSize);
    ctx.lineTo(scaledRect.x, scaledRect.y + scaledRect.height);
    ctx.lineTo(scaledRect.x + cornerSize, scaledRect.y + scaledRect.height);
    ctx.stroke();

    // Bottom-right corner
    ctx.beginPath();
    ctx.moveTo(scaledRect.x + scaledRect.width - cornerSize, scaledRect.y + scaledRect.height);
    ctx.lineTo(scaledRect.x + scaledRect.width, scaledRect.y + scaledRect.height);
    ctx.lineTo(scaledRect.x + scaledRect.width, scaledRect.y + scaledRect.height - cornerSize);
    ctx.stroke();

    // Draw dimensions label
    if (recommendedSize) {
      const label = recommendedSize.label;
      const labelX = scaledRect.x + scaledRect.width / 2;
      const labelY = scaledRect.y + scaledRect.height + 30;

      // Background for label
      ctx.font = 'bold 18px system-ui, sans-serif';
      const textMetrics = ctx.measureText(label);
      const padding = 12;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.beginPath();
      ctx.roundRect(
        labelX - textMetrics.width / 2 - padding,
        labelY - 14,
        textMetrics.width + padding * 2,
        28,
        6
      );
      ctx.fill();

      // Label text
      ctx.fillStyle = '#10b981';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, labelX, labelY);

      // Draw width dimension line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1;

      // Top dimension line
      const dimY = scaledRect.y - 15;
      ctx.beginPath();
      ctx.moveTo(scaledRect.x, dimY);
      ctx.lineTo(scaledRect.x + scaledRect.width, dimY);
      ctx.stroke();

      // Dimension end caps
      ctx.beginPath();
      ctx.moveTo(scaledRect.x, dimY - 5);
      ctx.lineTo(scaledRect.x, dimY + 5);
      ctx.moveTo(scaledRect.x + scaledRect.width, dimY - 5);
      ctx.lineTo(scaledRect.x + scaledRect.width, dimY + 5);
      ctx.stroke();

      // Width label
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText(`${recommendedSize.width}"`, labelX, dimY - 8);

      // Height dimension line (left side)
      const dimX = scaledRect.x - 15;
      ctx.beginPath();
      ctx.moveTo(dimX, scaledRect.y);
      ctx.lineTo(dimX, scaledRect.y + scaledRect.height);
      ctx.stroke();

      // Dimension end caps
      ctx.beginPath();
      ctx.moveTo(dimX - 5, scaledRect.y);
      ctx.lineTo(dimX + 5, scaledRect.y);
      ctx.moveTo(dimX - 5, scaledRect.y + scaledRect.height);
      ctx.lineTo(dimX + 5, scaledRect.y + scaledRect.height);
      ctx.stroke();

      // Height label
      ctx.save();
      ctx.translate(dimX - 8, scaledRect.y + scaledRect.height / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`${recommendedSize.height}"`, 0, 0);
      ctx.restore();
    }
  }, [canvasRect, recommendedSize, wallBounds, videoDimensions, containerDimensions]);

  return (
    <canvas
      ref={overlayRef}
      width={containerDimensions.width || 800}
      height={containerDimensions.height || 600}
      className="absolute inset-0 pointer-events-none z-10"
    />
  );
}

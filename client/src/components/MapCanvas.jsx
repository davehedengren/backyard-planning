import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import PolygonForm from './PolygonForm';

function MapCanvas() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [image, setImage] = useState(null);
  const [drawingPoints, setDrawingPoints] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [pendingPoints, setPendingPoints] = useState(null);

  const {
    polygons,
    selectedPolygonId,
    setSelectedPolygonId,
    mode,
    currentColor,
    createPolygon,
    setMode
  } = useApp();

  // Load image
  useEffect(() => {
    const img = new Image();
    img.onload = () => setImage(img);
    img.src = '/property_view.png';
  }, []);

  // Draw canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    canvas.width = image.width;
    canvas.height = image.height;

    // Draw image
    ctx.drawImage(image, 0, 0);

    // Draw existing polygons
    polygons.forEach(polygon => {
      if (!polygon.points || polygon.points.length < 3) return;

      ctx.beginPath();
      ctx.moveTo(polygon.points[0].x, polygon.points[0].y);
      polygon.points.forEach((point, i) => {
        if (i > 0) ctx.lineTo(point.x, point.y);
      });
      ctx.closePath();

      // Fill
      ctx.fillStyle = polygon.color + '40'; // 25% opacity
      ctx.fill();

      // Stroke
      ctx.strokeStyle = polygon.color;
      ctx.lineWidth = polygon.id === selectedPolygonId ? 3 : 2;
      ctx.stroke();

      // Draw vertices for selected polygon
      if (polygon.id === selectedPolygonId) {
        polygon.points.forEach(point => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = polygon.color;
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      }
    });

    // Draw current drawing
    if (drawingPoints.length > 0) {
      ctx.beginPath();
      ctx.moveTo(drawingPoints[0].x, drawingPoints[0].y);
      drawingPoints.forEach((point, i) => {
        if (i > 0) ctx.lineTo(point.x, point.y);
      });

      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw vertices
      drawingPoints.forEach((point, i) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, i === 0 ? 8 : 5, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? currentColor : '#fff';
        ctx.fill();
        ctx.strokeStyle = i === 0 ? '#fff' : currentColor;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }
  }, [image, polygons, selectedPolygonId, drawingPoints, currentColor]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Get click position relative to canvas
  const getCanvasPosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  // Check if point is near first point (to close polygon)
  const isNearFirstPoint = (point) => {
    if (drawingPoints.length < 3) return false;
    const first = drawingPoints[0];
    const distance = Math.sqrt(
      Math.pow(point.x - first.x, 2) + Math.pow(point.y - first.y, 2)
    );
    return distance < 15;
  };

  // Check if click is inside a polygon
  const getPolygonAtPoint = (point) => {
    for (const polygon of [...polygons].reverse()) {
      if (isPointInPolygon(point, polygon.points)) {
        return polygon;
      }
    }
    return null;
  };

  const isPointInPolygon = (point, vertices) => {
    if (!vertices || vertices.length < 3) return false;

    let inside = false;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
      const xi = vertices[i].x, yi = vertices[i].y;
      const xj = vertices[j].x, yj = vertices[j].y;

      if (((yi > point.y) !== (yj > point.y)) &&
          (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  };

  const handleClick = (e) => {
    const point = getCanvasPosition(e);

    if (mode === 'draw') {
      // Check if clicking near first point to close
      if (isNearFirstPoint(point)) {
        // Close polygon and show form
        setPendingPoints(drawingPoints);
        setShowForm(true);
        setDrawingPoints([]);
        return;
      }

      // Add point
      setDrawingPoints(prev => [...prev, point]);
    } else {
      // Select mode - find polygon at click
      const polygon = getPolygonAtPoint(point);
      setSelectedPolygonId(polygon?.id || null);
    }
  };

  const handleDoubleClick = (e) => {
    if (mode === 'draw' && drawingPoints.length >= 3) {
      // Close polygon on double click
      setPendingPoints(drawingPoints);
      setShowForm(true);
      setDrawingPoints([]);
    }
  };

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      setDrawingPoints([]);
      setShowForm(false);
      setPendingPoints(null);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleFormSubmit = async (name) => {
    if (pendingPoints) {
      await createPolygon(name, pendingPoints, currentColor);
      setPendingPoints(null);
      setShowForm(false);
      setMode('select');
    }
  };

  const handleFormCancel = () => {
    setPendingPoints(null);
    setShowForm(false);
  };

  if (!image) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[15px] text-[#86868b]">Loading image...</div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative inline-block">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        className="max-w-full h-auto rounded-2xl shadow-lg shadow-black/10"
        style={{ cursor: mode === 'draw' ? 'crosshair' : 'pointer' }}
      />

      {mode === 'draw' && drawingPoints.length > 0 && (
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xl rounded-xl px-4 py-3 text-[13px] text-[#1d1d1f] shadow-lg shadow-black/10">
          Click to add points. Click first point or double-click to close. Press ESC to cancel.
        </div>
      )}

      {showForm && (
        <PolygonForm
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          color={currentColor}
        />
      )}
    </div>
  );
}

export default MapCanvas;

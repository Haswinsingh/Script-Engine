import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';

export const CanvasDrawingBoard = forwardRef(({
  elements,
  onChange,
  tool,
  color,
  strokeWidth,
  aspectRatio,
  pressureEnabled
}, ref) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);

  const [zoom, setZoom] = useState(1);
  const [baseSize, setBaseSize] = useState({ width: 800, height: 450 });

  useImperativeHandle(ref, () => ({
    zoomIn: () => setZoom(z => Math.min(z * 1.2, 5)),
    zoomOut: () => setZoom(z => Math.max(z / 1.2, 0.2)),
    fitPage: () => { setZoom(1); if (containerRef.current) { containerRef.current.scrollLeft = 0; containerRef.current.scrollTop = 0; } }
  }));

  // Constants
  const BASE_WIDTH = 1920;
  const aspectMap = {
    '16:9': 1920 / 1080,
    '9:16': 1080 / 1920,
    '4:3': 1600 / 1200
  };
  const internalRatio = aspectMap[aspectRatio] || 16 / 9;
  const BASE_HEIGHT = BASE_WIDTH / internalRatio;

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const padding = 48;
        let w = Math.max(300, rect.width - padding);
        let h = Math.max(300, rect.height - padding);
        
        if (w / internalRatio > h) {
           w = h * internalRatio;
        } else {
           h = w / internalRatio;
        }
        setBaseSize({ width: w, height: h });
      }
    };

    updateSize();

    if (!containerRef.current) return;
    const observer = new ResizeObserver(updateSize);
    observer.observe(containerRef.current);
    window.addEventListener('resize', updateSize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [aspectRatio, internalRatio]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const scrollX = container.scrollLeft;
        const scrollY = container.scrollTop;

        setZoom(prevZoom => {
          const zoomFactorSmooth = Math.exp(-e.deltaY / 200);
          const newZoom = Math.max(0.1, Math.min(prevZoom * zoomFactorSmooth, 10));
          const ratio = newZoom / prevZoom;

          requestAnimationFrame(() => {
            if (containerRef.current) {
              containerRef.current.scrollLeft = (scrollX + mouseX) * ratio - mouseX;
              containerRef.current.scrollTop = (scrollY + mouseY) * ratio - mouseY;
            }
          });

          return newZoom;
        });
      }
    };
    container.addEventListener('wheel', onWheel, { passive: false });
    return () => container.removeEventListener('wheel', onWheel);
  }, []);

  // Internal state avoiding React renders during drawing
  const isDrawing = useRef(false);
  const currentPath = useRef(null);
  const selectedElementId = useRef(null);

  // Redraw entire canvas
  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const drawElement = (el) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (el.type === 'stroke') {
        if (!el.points || el.points.length === 0) return;

        const isEraser = el.tool === 'eraser';
        const isMarker = el.tool === 'marker';
        const isBrush = el.tool === 'brush';

        ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
        ctx.strokeStyle = isEraser ? '#000' : el.color;
        ctx.globalAlpha = isMarker ? 0.4 : 1.0;

        let widthMult = 1;
        if (isEraser) widthMult = 10;
        if (isMarker) widthMult = 3;

        if ((isBrush || el.tool === 'pen') && pressureEnabled) {
          for (let i = 1; i < el.points.length; i++) {
            const p1 = el.points[i - 1];
            const p2 = el.points[i];
            const pressure = (p1.p + p2.p) / 2;

            ctx.lineWidth = el.baseWidth * widthMult * (0.3 + pressure * 1.7);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        } else {
          ctx.lineWidth = el.baseWidth * widthMult;
          ctx.beginPath();
          ctx.moveTo(el.points[0].x, el.points[0].y);
          for (let i = 1; i < el.points.length; i++) {
            ctx.lineTo(el.points[i].x, el.points[i].y);
          }
          ctx.stroke();
        }

        ctx.globalAlpha = 1.0;
        ctx.globalCompositeOperation = 'source-over';
      }
      else if (el.type === 'rect') {
        ctx.strokeStyle = el.color;
        ctx.lineWidth = el.baseWidth;
        ctx.strokeRect(el.x, el.y, el.w, el.h);
      }
      else if (el.type === 'circle') {
        ctx.strokeStyle = el.color;
        ctx.lineWidth = el.baseWidth;
        ctx.beginPath();
        ctx.ellipse(el.cx, el.cy, Math.abs(el.rx), Math.abs(el.ry), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      else if (el.type === 'line' || el.type === 'arrow') {
        ctx.strokeStyle = el.color;
        ctx.lineWidth = el.baseWidth;
        ctx.beginPath();
        ctx.moveTo(el.x1, el.y1);
        ctx.lineTo(el.x2, el.y2);
        ctx.stroke();

        if (el.type === 'arrow') {
          const angle = Math.atan2(el.y2 - el.y1, el.x2 - el.x1);
          const headlen = 15 * el.baseWidth * 0.5;
          ctx.beginPath();
          ctx.moveTo(el.x2, el.y2);
          ctx.lineTo(el.x2 - headlen * Math.cos(angle - Math.PI / 6), el.y2 - headlen * Math.sin(angle - Math.PI / 6));
          ctx.moveTo(el.x2, el.y2);
          ctx.lineTo(el.x2 - headlen * Math.cos(angle + Math.PI / 6), el.y2 - headlen * Math.sin(angle + Math.PI / 6));
          ctx.stroke();
        }
      }
      else if (el.type === 'text') {
        ctx.fillStyle = el.color;
        ctx.font = `${el.baseWidth * 8}px sans-serif`;
        ctx.fillText(el.text, el.x, el.y);
      }

      if (selectedElementId.current === el.id) {
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        let minX = 99999, minY = 99999, maxX = -99999, maxY = -99999;
        if (el.type === 'stroke' && el.points) {
          el.points.forEach(p => { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); });
        } else if (el.type === 'rect') {
          minX = Math.min(el.x, el.x + el.w); maxX = Math.max(el.x, el.x + el.w);
          minY = Math.min(el.y, el.y + el.h); maxY = Math.max(el.y, el.y + el.h);
        } else if (el.type === 'circle') {
          minX = el.cx - Math.abs(el.rx); maxX = el.cx + Math.abs(el.rx);
          minY = el.cy - Math.abs(el.ry); maxY = el.cy + Math.abs(el.ry);
        } else if (el.type === 'line' || el.type === 'arrow') {
          minX = Math.min(el.x1, el.x2); maxX = Math.max(el.x1, el.x2);
          minY = Math.min(el.y1, el.y2); maxY = Math.max(el.y1, el.y2);
        }
        if (minX !== 99999) {
          ctx.strokeRect(minX - 5, minY - 5, maxX - minX + 10, maxY - minY + 10);
        }
        ctx.setLineDash([]);
      }
    };

    const activePreview = currentPath.current?.action === 'drag' ? currentPath.current.previewEl : null;

    elements.forEach(el => {
      if (activePreview && activePreview.id === el.id) {
        drawElement(activePreview);
      } else {
        drawElement(el);
      }
    });

    if (currentPath.current && currentPath.current.action !== 'drag') {
      drawElement(currentPath.current);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = BASE_WIDTH;
      canvas.height = BASE_HEIGHT;
    }
    renderCanvas();
  }, [aspectRatio, BASE_WIDTH, BASE_HEIGHT]);

  useEffect(() => {
    renderCanvas();
  }, [elements]);

  const getCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = BASE_WIDTH / rect.width;
    const scaleY = BASE_HEIGHT / rect.height;
    
    let p = 0.5;
    if (e.pointerType === 'pen' && e.pressure !== undefined && e.pressure > 0) {
      p = e.pressure;
    } else if (e.pressure !== undefined && e.pressure > 0) {
      p = e.pressure;
    }
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      p
    };
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType !== 'touch' && e.pointerType !== 'pen') return;

    if (tool === 'pan') {
      isDrawing.current = true;
      currentPath.current = { action: 'pan', startX: e.clientX, startY: e.clientY, startScrollX: containerRef.current.scrollLeft, startScrollY: containerRef.current.scrollTop };
      if (wrapperRef.current) wrapperRef.current.setPointerCapture(e.pointerId);
      return;
    }

    const { x, y, p } = getCoords(e);

    if (tool === 'select') {
      let found = null;
      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el.type === 'stroke') {
          const hit = el.points.some(pt => Math.hypot(pt.x - x, pt.y - y) < 20);
          if (hit) { found = el.id; break; }
        } else if (el.type === 'rect') {
          if (x >= Math.min(el.x, el.x + el.w) && x <= Math.max(el.x, el.x + el.w) &&
            y >= Math.min(el.y, el.y + el.h) && y <= Math.max(el.y, el.y + el.h)) {
            found = el.id; break;
          }
        }
      }
      selectedElementId.current = found;
      renderCanvas();

      if (found) {
        isDrawing.current = true;
        currentPath.current = { action: 'drag', id: found, startX: x, startY: y, originalEl: JSON.parse(JSON.stringify(elements.find(el => el.id === found))) };
        if (wrapperRef.current) wrapperRef.current.setPointerCapture(e.pointerId);
      }
      return;
    }

    isDrawing.current = true;
    if (wrapperRef.current) wrapperRef.current.setPointerCapture(e.pointerId);

    const id = 'el_' + Date.now();
    if (tool === 'text') {
      const text = prompt('Enter text:');
      if (text) {
        onChange([...elements, { id, type: 'text', x, y, text, color, baseWidth: strokeWidth }]);
      }
      isDrawing.current = false;
      return;
    }

    if (['pencil', 'brush', 'marker', 'pen', 'eraser'].includes(tool)) {
      currentPath.current = { id, type: 'stroke', tool, color, baseWidth: strokeWidth, points: [{ x, y, p }] };
    } else if (tool === 'rect') {
      currentPath.current = { id, type: 'rect', color, baseWidth: strokeWidth, x, y, w: 0, h: 0 };
    } else if (tool === 'circle') {
      currentPath.current = { id, type: 'circle', color, baseWidth: strokeWidth, cx: x, cy: y, rx: 0, ry: 0 };
    } else if (['line', 'arrow'].includes(tool)) {
      currentPath.current = { id, type: tool, color, baseWidth: strokeWidth, x1: x, y1: y, x2: x, y2: y };
    }

    renderCanvas();
  };

  const handlePointerMove = (e) => {
    if (!isDrawing.current || !currentPath.current) return;
    if ((e.buttons & 2) && e.pointerType !== 'pen') return;

    const cp = currentPath.current;

    if (cp.action === 'pan') {
      const dx = e.clientX - cp.startX;
      const dy = e.clientY - cp.startY;
      if (containerRef.current) {
        containerRef.current.scrollLeft = cp.startScrollX - dx;
        containerRef.current.scrollTop = cp.startScrollY - dy;
      }
      return;
    }

    const { x, y, p } = getCoords(e);

    if (cp.action === 'drag') {
      const dx = x - cp.startX;
      const dy = y - cp.startY;
      const newEl = JSON.parse(JSON.stringify(cp.originalEl));
      if (newEl.type === 'stroke') {
        newEl.points.forEach(pt => { pt.x += dx; pt.y += dy; });
      } else if (newEl.type === 'rect') {
        newEl.x += dx; newEl.y += dy;
      } else if (newEl.type === 'circle') {
        newEl.cx += dx; newEl.cy += dy;
      } else if (newEl.type === 'line' || newEl.type === 'arrow' || newEl.type === 'text') {
        if (newEl.x1 !== undefined) { newEl.x1 += dx; newEl.x2 += dx; newEl.y1 += dy; newEl.y2 += dy; }
        if (newEl.x !== undefined) { newEl.x += dx; newEl.y += dy; }
      }

      currentPath.current.previewEl = newEl;
      renderCanvas();
      return;
    }

    if (cp.type === 'stroke') {
      cp.points.push({ x, y, p });
    } else if (cp.type === 'rect') {
      cp.w = x - cp.x;
      cp.h = y - cp.y;
    } else if (cp.type === 'circle') {
      cp.rx = x - cp.cx;
      cp.ry = y - cp.cy;
    } else if (cp.type === 'line' || cp.type === 'arrow') {
      cp.x2 = x;
      cp.y2 = y;
    }

    renderCanvas();
  };

  const handlePointerUp = (e) => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    if (wrapperRef.current) wrapperRef.current.releasePointerCapture(e.pointerId);

    if (currentPath.current) {
      if (currentPath.current.action === 'pan') {
        currentPath.current = null;
        return;
      } else if (currentPath.current.action === 'drag') {
        const previewEl = currentPath.current.previewEl;
        if (previewEl) {
          onChange(elements.map(el => el.id === previewEl.id ? previewEl : el));
        }
      } else {
        onChange([...elements, currentPath.current]);
      }
    }

    currentPath.current = null;
    renderCanvas();
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElementId.current) {
          onChange(elements.filter(el => el.id !== selectedElementId.current));
          selectedElementId.current = null;
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [elements, onChange]);

  const getCursor = () => {
    if (tool === 'select') return 'default';
    if (tool === 'pan') return 'grab';
    if (tool === 'eraser') return 'cell';
    if (tool === 'text') return 'text';
    return 'crosshair';
  };

  return (
    <div
      ref={containerRef}
      className="storyboard-scroll-container"
      style={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'auto',
        position: 'relative'
      }}
    >
      <div
        className="storyboard-canvas-wrapper"
        style={{
          position: 'relative',
          flexShrink: 0,
          margin: '0 auto',
          width: `${baseSize.width * zoom}px`,
          height: `${baseSize.height * zoom}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div
          ref={wrapperRef}
          className="storyboard-page"
          style={{
            width: `${baseSize.width}px`,
            height: `${baseSize.height}px`,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
            cursor: getCursor(),
            touchAction: 'none',
            background: '#fff',
            position: 'absolute',
            top: 0,
            left: 0
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onContextMenu={handleContextMenu}
        >
          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: '100%',
              display: 'block'
            }}
          />
        </div>
      </div>
    </div>
  );
});


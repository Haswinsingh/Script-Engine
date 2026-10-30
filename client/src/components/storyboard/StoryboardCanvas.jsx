import React, { useRef, useEffect, useState, useCallback, useMemo, useImperativeHandle, forwardRef } from 'react';
import {
  pointToSegmentDistance,
  getStrokeBounds,
  getElementBounds,
  getCombinedBounds,
  hitTestElement,
  doesEraserHitElement,
  isElementInMarquee,
  translateElement,
  transformElement,
  rotateElement,
  smoothPoints
} from './drawingEngine';

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_FN = () => {};

export const StoryboardCanvas = forwardRef(({
  elements = EMPTY_ARRAY,
  onUpdateElements = EMPTY_FN,
  selectedIds = EMPTY_ARRAY,
  onSelectionChange = EMPTY_FN,
  activeTool = 'pencil',
  brushType = 'pencil',
  brushOpacity = 1,
  brushHardness = 100,
  brushSmoothing = 50,
  brushCap = 'round',
  leftClickColor,
  rightClickColor,
  strokeColor = '#000000',
  fillColor = '#ffffff',
  strokeWidth = 2,
  strokeStyle = 'solid',
  activeShape = 'rect',
  activeLayerId = 'sketch',
  layers = EMPTY_ARRAY,
  aspectRatio = '16:9 Cinematic',
  zoom = 1,
  setZoom = EMPTY_FN,
  onSelectColor = EMPTY_FN
}, ref) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const cursorCircleRef = useRef(null);
  const marqueeRectRef = useRef(null);
  const isInteracting = useRef(false);
  const interactionState = useRef(null);
  const rafRef = useRef(null);
  const clipboardRef = useRef([]);

  // Direct ref synchronization during render (no useEffect needed)
  const onSelectionChangeRef = useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;

  const onSelectColorRef = useRef(onSelectColor);
  onSelectColorRef.current = onSelectColor;

  const onUpdateElementsRef = useRef(onUpdateElements);
  onUpdateElementsRef.current = onUpdateElements;

  // Effective colors: Left Click = Color 1, Right Click = Color 2
  const effectiveLeftColor = leftClickColor !== undefined ? leftClickColor : strokeColor;
  const effectiveRightColor = rightClickColor !== undefined ? rightClickColor : (fillColor === 'none' ? '#ffffff' : fillColor);

  // Canvas UI State (only for true UI modes, zero render loops)
  const [hoveredElementId, setHoveredElementId] = useState(null);
  const [editingTextId, setEditingTextId] = useState(null);
  const [editingTextVal, setEditingTextVal] = useState('');
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  // Base canvas resolution based on aspect ratio (memoized)
  const { width: CANVAS_W, height: CANVAS_H } = useMemo(() => {
    switch (aspectRatio) {
      case '16:9 Cinematic': return { width: 1152, height: 648 };
      case '16:9': return { width: 1280, height: 720 };
      case '4:3':
      case '4:3 Standard': return { width: 1024, height: 768 };
      case '1:1':
      case '1:1 Square': return { width: 800, height: 800 };
      case '9:16':
      case '9:16 Vertical': return { width: 720, height: 1280 };
      default:
        if (typeof aspectRatio === 'string' && aspectRatio.startsWith('Custom:')) {
          const parts = aspectRatio.replace('Custom:', '').split('x').map(Number);
          if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1]) && parts[0] > 0 && parts[1] > 0) {
            return { width: parts[0], height: parts[1] };
          }
        }
        return { width: 1152, height: 648 };
    }
  }, [aspectRatio]);

  // Expose imperative API for toolbar / status bar / hotkeys
  useImperativeHandle(ref, () => ({
    zoomIn: () => setZoom(z => Math.min(Number((z + 0.15).toFixed(2)), 4)),
    zoomOut: () => setZoom(z => Math.max(Number((z - 0.15).toFixed(2)), 0.25)),
    resetZoom: () => { setZoom(1); setPanOffset({ x: 0, y: 0 }); },
    fitCanvas: () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        const scaleX = (clientWidth - 60) / CANVAS_W;
        const scaleY = (clientHeight - 60) / CANVAS_H;
        const bestScale = Math.min(scaleX, scaleY, 1.5);
        setZoom(Number(Math.max(bestScale, 0.25).toFixed(2)));
        setPanOffset({ x: 0, y: 0 });
      }
    },
    selectAll: () => {
      onSelectionChangeRef.current(elements.map(el => el.id));
    },
    deselectAll: () => {
      onSelectionChangeRef.current(EMPTY_ARRAY);
    },
    deleteSelected: () => {
      if (selectedIds.length === 0) return;
      onUpdateElementsRef.current(elements.filter(el => !selectedIds.includes(el.id)));
      onSelectionChangeRef.current(EMPTY_ARRAY);
    },
    copySelected: () => {
      clipboardRef.current = elements.filter(el => selectedIds.includes(el.id));
    },
    pasteSelected: () => {
      if (!clipboardRef.current || clipboardRef.current.length === 0) return;
      const duplicated = clipboardRef.current.map(el => {
        const cloned = JSON.parse(JSON.stringify(el));
        const newId = `el_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
        return translateElement({ ...cloned, id: newId }, 24, 24);
      });
      onUpdateElementsRef.current([...elements, ...duplicated]);
      onSelectionChangeRef.current(duplicated.map(d => d.id));
    },
    rotateSelected: (angle) => {
      if (selectedIds.length === 0) return;
      const updated = elements.map(el => {
        if (selectedIds.includes(el.id)) {
          return rotateElement(el, (el.rotation || 0) + angle);
        }
        return el;
      });
      onUpdateElementsRef.current(updated);
    },
    bringToFront: () => {
      if (selectedIds.length === 0) return;
      const selected = elements.filter(el => selectedIds.includes(el.id));
      const unselected = elements.filter(el => !selectedIds.includes(el.id));
      onUpdateElementsRef.current([...unselected, ...selected]);
    },
    sendToBack: () => {
      if (selectedIds.length === 0) return;
      const selected = elements.filter(el => selectedIds.includes(el.id));
      const unselected = elements.filter(el => !selectedIds.includes(el.id));
      onUpdateElementsRef.current([...selected, ...unselected]);
    },
    insertImageElement: (dataUrl) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > 600) {
          const ratio = 600 / w;
          w = 600;
          h = h * ratio;
        }
        const newEl = {
          id: `img_${Date.now()}`,
          type: 'image',
          layerId: activeLayerId,
          x: (CANVAS_W - w) / 2,
          y: (CANVAS_H - h) / 2,
          width: w,
          height: h,
          src: dataUrl,
          opacity: 1,
          rotation: 0
        };
        onUpdateElementsRef.current([...elements, newEl]);
        onSelectionChangeRef.current([newEl.id]);
      };
      img.src = dataUrl;
    }
  }));

  // Client coordinate conversion to Canvas space with High-Precision scaling
  const getCanvasCoordinates = useCallback((e) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }, [CANVAS_W, CANVAS_H]);

  // Helper: Draw a single element onto context
  const drawSingleElement = (ctx, el) => {
    ctx.save();
    ctx.globalAlpha = el.opacity !== undefined ? Math.max(0.01, Math.min(1, el.opacity)) : 1;

    // Stroke dash style
    if (el.strokeStyle === 'dashed') ctx.setLineDash([8, 6]);
    else if (el.strokeStyle === 'dotted') ctx.setLineDash([3, 4]);
    else ctx.setLineDash([]);

    ctx.strokeStyle = el.strokeColor || '#000000';
    ctx.fillStyle = el.fillColor === 'none' ? 'transparent' : (el.fillColor || 'transparent');
    ctx.lineWidth = el.strokeWidth || 2;
    ctx.lineCap = el.brushCap === 'square' ? 'square' : 'round';
    ctx.lineJoin = 'round';

    // Soft edge shadow / hardness
    if (el.hardness !== undefined && el.hardness < 90) {
      ctx.shadowColor = el.strokeColor || '#000000';
      ctx.shadowBlur = ((100 - el.hardness) / 100) * 6;
    }

    // Transform rotation around element center
    const b = getElementBounds(el);
    if (el.rotation && el.rotation !== 0) {
      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      ctx.translate(cx, cy);
      ctx.rotate((el.rotation * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    // 1. FREEHAND STROKES
    if (el.type === 'stroke') {
      if (el.points && el.points.length > 0) {
        if (el.brushType === 'airbrush') {
          ctx.fillStyle = el.strokeColor || '#000000';
          el.points.forEach(pt => {
            for (let i = 0; i < 7; i++) {
              const radius = Math.random() * ((el.strokeWidth || 10) / 2);
              const angle = Math.random() * Math.PI * 2;
              ctx.fillRect(pt.x + Math.cos(angle) * radius, pt.y + Math.sin(angle) * radius, 1.2, 1.2);
            }
          });
        } else {
          ctx.beginPath();
          if (el.brushType === 'highlighter') {
            ctx.globalAlpha = Math.min(el.opacity || 1, 0.35);
            ctx.lineCap = 'square';
          } else if (el.brushType === 'marker') {
            ctx.globalAlpha = Math.min(el.opacity || 1, 0.8);
            ctx.lineCap = 'square';
          } else if (el.brushType === 'chalk') {
            ctx.setLineDash([3, 4]);
          }

          if (el.points.length === 1) {
            ctx.arc(el.points[0].x, el.points[0].y, (el.strokeWidth || 2) / 2, 0, Math.PI * 2);
            ctx.fillStyle = el.strokeColor || '#000000';
            ctx.fill();
          } else {
            ctx.moveTo(el.points[0].x, el.points[0].y);
            for (let i = 1; i < el.points.length - 1; i++) {
              const midX = (el.points[i].x + el.points[i + 1].x) / 2;
              const midY = (el.points[i].y + el.points[i + 1].y) / 2;
              ctx.quadraticCurveTo(el.points[i].x, el.points[i].y, midX, midY);
            }
            const last = el.points[el.points.length - 1];
            ctx.lineTo(last.x, last.y);
            ctx.stroke();
          }
        }
      }
    }
    // 2. STRAIGHT LINE
    else if (el.type === 'line') {
      ctx.beginPath();
      ctx.moveTo(el.x, el.y);
      ctx.lineTo(el.x + el.width, el.y + el.height);
      ctx.stroke();
    }
    // 3. ARROW
    else if (el.type === 'arrow') {
      const fromX = el.x;
      const fromY = el.y;
      const toX = el.x + el.width;
      const toY = el.y + el.height;
      const headLen = Math.max(12, (el.strokeWidth || 2) * 3);
      const angle = Math.atan2(toY - fromY, toX - fromX);

      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fillStyle = el.strokeColor || '#000000';
      ctx.fill();
    }
    // 4. RECTANGLE
    else if (el.type === 'rect') {
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') {
        ctx.fillRect(el.x, el.y, el.width, el.height);
      }
      ctx.strokeRect(el.x, el.y, el.width, el.height);
    }
    // 5. ROUNDED RECTANGLE
    else if (el.type === 'rounded_rect') {
      const r = Math.min(16, Math.abs(el.width) / 4, Math.abs(el.height) / 4);
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(el.x, el.y, el.width, el.height, r);
      } else {
        ctx.rect(el.x, el.y, el.width, el.height);
      }
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') ctx.fill();
      ctx.stroke();
    }
    // 6. ELLIPSE / CIRCLE
    else if (el.type === 'ellipse' || el.type === 'circle') {
      ctx.beginPath();
      const rx = Math.max(Math.abs(el.width) / 2, 1);
      const ry = Math.max(Math.abs(el.height) / 2, 1);
      const cx = el.x + el.width / 2;
      const cy = el.y + el.height / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') ctx.fill();
      ctx.stroke();
    }
    // 7. TRIANGLE
    else if (el.type === 'triangle') {
      ctx.beginPath();
      ctx.moveTo(el.x + el.width / 2, el.y);
      ctx.lineTo(el.x + el.width, el.y + el.height);
      ctx.lineTo(el.x, el.y + el.height);
      ctx.closePath();
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') ctx.fill();
      ctx.stroke();
    }
    // 8. DIAMOND
    else if (el.type === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(el.x + el.width / 2, el.y);
      ctx.lineTo(el.x + el.width, el.y + el.height / 2);
      ctx.lineTo(el.x + el.width / 2, el.y + el.height);
      ctx.lineTo(el.x, el.y + el.height / 2);
      ctx.closePath();
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') ctx.fill();
      ctx.stroke();
    }
    // 9. HEXAGON / POLYGON
    else if (el.type === 'hexagon' || el.type === 'polygon') {
      ctx.beginPath();
      const cx = el.x + el.width / 2;
      const cy = el.y + el.height / 2;
      const rx = el.width / 2;
      const ry = el.height / 2;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = cx + rx * Math.cos(a);
        const py = cy + ry * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') ctx.fill();
      ctx.stroke();
    }
    // 10. STAR (5-pointed)
    else if (el.type === 'star') {
      ctx.beginPath();
      const cx = el.x + el.width / 2;
      const cy = el.y + el.height / 2;
      const outerR = Math.min(el.width, el.height) / 2;
      const innerR = outerR * 0.45;
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = cx + r * Math.cos(a);
        const py = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') ctx.fill();
      ctx.stroke();
    }
    // 11. SPEECH BUBBLE & CALLOUT
    else if (el.type === 'speech_bubble' || el.type === 'callout') {
      const r = 12;
      const tailH = 18;
      const h = Math.max(20, el.height - tailH);
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(el.x, el.y, el.width, h, r);
      } else {
        ctx.rect(el.x, el.y, el.width, h);
      }
      ctx.moveTo(el.x + 20, el.y + h);
      ctx.lineTo(el.x + 10, el.y + el.height);
      ctx.lineTo(el.x + 36, el.y + h);
      if (el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent') ctx.fill();
      ctx.stroke();
    }
    // 12. TEXT ELEMENT
    else if (el.type === 'text') {
      if (el.id !== editingTextId) {
        ctx.font = `${el.italic ? 'italic ' : ''}${el.bold ? 'bold ' : ''}${el.fontSize || 20}px ${el.fontFamily || 'Geist, sans-serif'}`;
        ctx.fillStyle = el.strokeColor || '#000000';
        ctx.textBaseline = 'top';
        ctx.textAlign = el.align || 'left';
        const lines = (el.text || 'Text').split('\n');
        const lineHeight = (el.fontSize || 20) * 1.25;
        lines.forEach((line, lIdx) => {
          ctx.fillText(line, el.x, el.y + lIdx * lineHeight);
        });
      }
    }
    // 13. IMAGE ASSET
    else if (el.type === 'image') {
      if (el._cachedImg) {
        ctx.drawImage(el._cachedImg, el.x, el.y, el.width, el.height);
      } else if (el.src && !el._imgLoading) {
        el._imgLoading = true;
        const img = new Image();
        img.onload = () => {
          el._cachedImg = img;
          el._imgLoading = false;
          renderCanvas();
        };
        img.onerror = () => {
          el._imgLoading = false;
        };
        img.src = el.src;
      }
    }

    ctx.restore();
  };

  // =========================================================================
  // Canvas Render Loop (High-DPI support with devicePixelRatio)
  // =========================================================================
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;

    // Ensure backing store resolution matches DPR
    if (canvas.width !== Math.round(CANVAS_W * dpr) || canvas.height !== Math.round(CANVAS_H * dpr)) {
      canvas.width = Math.round(CANVAS_W * dpr);
      canvas.height = Math.round(CANVAS_H * dpr);
    }

    // Reset transform & scale to DPR
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    // Clear canvas with crisp pure white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Filter elements by layer visibility
    const hiddenLayerIds = layers.filter(l => l.hidden).map(l => l.id);

    const isMoving = interactionState.current?.type === 'move';
    const moveDx = isMoving ? (interactionState.current.dx || 0) : 0;
    const moveDy = isMoving ? (interactionState.current.dy || 0) : 0;

    const isErasing = interactionState.current?.type === 'erase';
    const deletedIds = isErasing ? interactionState.current.deletedIds : null;

    const isResizing = interactionState.current?.type === 'resize';
    const resizeElId = isResizing ? interactionState.current.elId : null;
    const transformedEl = isResizing ? interactionState.current.transformed : null;

    const isRotating = interactionState.current?.type === 'rotate';
    const rotateElId = isRotating ? interactionState.current.elId : null;
    const currentAngle = isRotating ? interactionState.current.currentAngle : null;

    elements.forEach((el) => {
      if (el.layerId && hiddenLayerIds.includes(el.layerId)) return;
      if (deletedIds && deletedIds.has(el.id)) return;

      let renderEl = el;
      if (isMoving && selectedIds.includes(el.id) && (moveDx !== 0 || moveDy !== 0)) {
        renderEl = translateElement(el, moveDx, moveDy);
      } else if (isResizing && el.id === resizeElId && transformedEl) {
        renderEl = transformedEl;
      } else if (isRotating && el.id === rotateElId && currentAngle !== null) {
        renderEl = rotateElement(el, currentAngle);
      }

      drawSingleElement(ctx, renderEl);
    });

    // Render transient drawing stroke or creating shape directly onto canvas
    if (interactionState.current?.type === 'draw' && interactionState.current.element) {
      drawSingleElement(ctx, interactionState.current.element);
    }
    if (interactionState.current?.type === 'create_shape' && interactionState.current.element) {
      drawSingleElement(ctx, interactionState.current.element);
    }
  }, [elements, layers, CANVAS_W, CANVAS_H, editingTextId, selectedIds]);

  // Clean requestAnimationFrame scheduler
  const scheduleRender = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      renderCanvas();
    });
  }, [renderCanvas]);

  // Render on element/layer/canvas changes
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Clean up RAF on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // =========================================================================
  // Canvas Pointer & Gesture Interaction Engine
  // =========================================================================
  const handlePointerDown = (e) => {
    if (isInteracting.current) return;

    const pos = getCanvasCoordinates(e);

    // Middle mouse button or Pan tool held down -> Pan Canvas
    if (e.button === 1 || activeTool === 'pan' || (e.altKey && e.button === 0)) {
      isInteracting.current = true;
      interactionState.current = {
        type: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        initialPan: { ...panOffset }
      };
      return;
    }

    // Secondary Click (Right click) vs Primary Click (Left click) color routing
    const isRightClick = e.button === 2;
    const activeDrawColor = isRightClick ? effectiveRightColor : effectiveLeftColor;

    // Eyedropper tool: sample pixel directly from canvas
    if (activeTool === 'eyedropper') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const pixel = ctx.getImageData(Math.round(pos.x * dpr), Math.round(pos.y * dpr), 1, 1).data;
      const hex = '#' + ((1 << 24) + (pixel[0] << 16) + (pixel[1] << 8) + pixel[2]).toString(16).slice(1);
      if (onSelectColorRef.current) {
        onSelectColorRef.current(hex, isRightClick ? 'right' : 'left');
      }
      return;
    }

    // Capture pointer events for continuous drawing & dragging
    if (e.currentTarget.setPointerCapture) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    // 1. FREEHAND DRAWING
    const isDrawingTool = ['pencil', 'brush', 'draw', 'pen', 'marker', 'highlighter', 'calligraphy', 'chalk', 'airbrush'].includes(activeTool);
    if (isDrawingTool) {
      isInteracting.current = true;
      const currentBrush = (activeTool === 'pencil' || activeTool === 'brush' || activeTool === 'draw') ? (brushType || 'pencil') : activeTool;

      const newStroke = {
        id: `stroke_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        type: 'stroke',
        layerId: activeLayerId,
        brushType: currentBrush,
        strokeColor: activeDrawColor,
        strokeWidth,
        strokeStyle,
        opacity: brushOpacity !== undefined ? brushOpacity : 1,
        hardness: brushHardness !== undefined ? brushHardness : 100,
        brushCap: brushCap || 'round',
        points: [pos],
        x: pos.x,
        y: pos.y,
        width: 1,
        height: 1
      };

      interactionState.current = {
        type: 'draw',
        element: newStroke,
        button: e.button
      };
      scheduleRender();
      return;
    }

    // 2. ERASER TOOL: Drag-across or Click to Erase
    if (activeTool === 'eraser') {
      isInteracting.current = true;
      const eraserRadius = Math.max(strokeWidth, 14);
      const hitElement = [...elements].reverse().find(el => hitTestElement(el, pos, eraserRadius));
      const deletedSet = new Set();
      if (hitElement) {
        deletedSet.add(hitElement.id);
      }

      interactionState.current = {
        type: 'erase',
        prevPos: pos,
        eraserRadius,
        deletedIds: deletedSet
      };
      scheduleRender();
      return;
    }

    // 3. SHAPE CREATION TOOL
    if (activeTool === 'shape') {
      isInteracting.current = true;
      const shapeStroke = isRightClick ? effectiveRightColor : effectiveLeftColor;
      const shapeFill = isRightClick ? effectiveLeftColor : effectiveRightColor;
      const newShape = {
        id: `shape_${Date.now()}`,
        type: activeShape,
        layerId: activeLayerId,
        x: pos.x,
        y: pos.y,
        width: 1,
        height: 1,
        strokeColor: shapeStroke,
        fillColor: shapeFill,
        strokeWidth,
        strokeStyle,
        opacity: brushOpacity !== undefined ? brushOpacity : 1,
        rotation: 0
      };
      interactionState.current = {
        type: 'create_shape',
        startX: pos.x,
        startY: pos.y,
        element: newShape,
        button: e.button
      };
      scheduleRender();
      return;
    }

    // 4. TEXT TOOL
    if (activeTool === 'text') {
      const newText = {
        id: `text_${Date.now()}`,
        type: 'text',
        layerId: activeLayerId,
        x: pos.x,
        y: pos.y,
        width: 180,
        height: 44,
        text: 'Type text here...',
        fontSize: 22,
        fontFamily: 'Geist, sans-serif',
        strokeColor: activeDrawColor,
        bold: false,
        italic: false,
        align: 'left'
      };
      onUpdateElementsRef.current([...elements, newText]);
      onSelectionChangeRef.current([newText.id]);
      setEditingTextId(newText.id);
      setEditingTextVal(newText.text);
      return;
    }

    // 5. SELECTION TOOL: Real Object Selection & Dragging
    if (activeTool === 'select') {
      const clicked = [...elements].reverse().find(el => hitTestElement(el, pos, 8));

      if (clicked) {
        let newSelection = [];
        if (e.shiftKey) {
          newSelection = selectedIds.includes(clicked.id)
            ? selectedIds.filter(id => id !== clicked.id)
            : [...selectedIds, clicked.id];
        } else if (selectedIds.includes(clicked.id)) {
          newSelection = selectedIds;
        } else {
          newSelection = [clicked.id];
        }
        onSelectionChangeRef.current(newSelection);

        // Start Dragging selected object(s)
        isInteracting.current = true;
        interactionState.current = {
          type: 'move',
          startX: pos.x,
          startY: pos.y,
          dx: 0,
          dy: 0,
          initialElements: [...elements]
        };
      } else {
        // Clicked empty space -> start rectangular marquee selection
        if (!e.shiftKey) {
          onSelectionChangeRef.current(EMPTY_ARRAY);
        }
        isInteracting.current = true;
        interactionState.current = {
          type: 'marquee',
          startX: pos.x,
          startY: pos.y,
          initialSelection: e.shiftKey ? [...selectedIds] : EMPTY_ARRAY
        };
        if (marqueeRectRef.current) {
          marqueeRectRef.current.setAttribute('x', pos.x);
          marqueeRectRef.current.setAttribute('y', pos.y);
          marqueeRectRef.current.setAttribute('width', 0);
          marqueeRectRef.current.setAttribute('height', 0);
          marqueeRectRef.current.style.display = 'block';
        }
      }
    }
  };

  const handlePointerMove = (e) => {
    const pos = getCanvasCoordinates(e);

    // Hardware-accelerated brush cursor circle update (Zero React re-render)
    if (cursorCircleRef.current) {
      cursorCircleRef.current.setAttribute('cx', pos.x);
      cursorCircleRef.current.setAttribute('cy', pos.y);
    }

    // If not interacting, perform hover hit-testing for select tool
    if (!isInteracting.current || !interactionState.current) {
      if (activeTool === 'select') {
        const hovered = [...elements].reverse().find(el => hitTestElement(el, pos, 8));
        const newHoverId = hovered ? hovered.id : null;
        setHoveredElementId(prev => (prev === newHoverId ? prev : newHoverId));
      }
      return;
    }

    const state = interactionState.current;

    // Pan Canvas
    if (state.type === 'pan') {
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      setPanOffset({
        x: state.initialPan.x + dx,
        y: state.initialPan.y + dy
      });
      return;
    }

    // Freehand Drawing: Accumulate points smoothly
    if (state.type === 'draw') {
      state.element.points.push(pos);
      const b = getStrokeBounds(state.element.points, state.element.strokeWidth || 2);
      state.element.x = b.x;
      state.element.y = b.y;
      state.element.width = b.width;
      state.element.height = b.height;

      scheduleRender();
      return;
    }

    // Drag-across Eraser: Accumulate hit element IDs
    if (state.type === 'erase') {
      const { prevPos, eraserRadius, deletedIds } = state;
      elements.forEach(el => {
        if (!deletedIds.has(el.id)) {
          if (doesEraserHitElement(el, prevPos, pos, eraserRadius)) {
            deletedIds.add(el.id);
          }
        }
      });
      state.prevPos = pos;
      scheduleRender();
      return;
    }

    // Creating Shape: Scale dimension from starting point
    if (state.type === 'create_shape') {
      const w = pos.x - state.startX;
      const h = pos.y - state.startY;

      let finalW = w;
      let finalH = h;
      if (e.shiftKey) {
        const side = Math.max(Math.abs(w), Math.abs(h));
        finalW = (w < 0 ? -1 : 1) * side;
        finalH = (h < 0 ? -1 : 1) * side;
      }

      state.element.x = finalW < 0 ? pos.x : state.startX;
      state.element.y = finalH < 0 ? pos.y : state.startY;
      state.element.width = Math.max(4, Math.abs(finalW));
      state.element.height = Math.max(4, Math.abs(finalH));

      scheduleRender();
      return;
    }

    // Moving Selected Object(s) - Update offset and schedule canvas redraw
    if (state.type === 'move') {
      state.dx = pos.x - state.startX;
      state.dy = pos.y - state.startY;
      scheduleRender();
      return;
    }

    // Marquee Box Multi-Selection - Update SVG rect directly
    if (state.type === 'marquee') {
      const minX = Math.min(state.startX, pos.x);
      const maxX = Math.max(state.startX, pos.x);
      const minY = Math.min(state.startY, pos.y);
      const maxY = Math.max(state.startY, pos.y);

      if (marqueeRectRef.current) {
        marqueeRectRef.current.setAttribute('x', minX);
        marqueeRectRef.current.setAttribute('y', minY);
        marqueeRectRef.current.setAttribute('width', Math.max(1, maxX - minX));
        marqueeRectRef.current.setAttribute('height', Math.max(1, maxY - minY));
      }
      return;
    }

    // Resizing with 8 Handles (NW, N, NE, E, SE, S, SW, W)
    if (state.type === 'resize') {
      const { handle, startX, startY, origBounds, elId } = state;
      const dx = pos.x - startX;
      const dy = pos.y - startY;

      const targetEl = elements.find(el => el.id === elId);
      if (targetEl) {
        state.transformed = transformElement(
          targetEl,
          handle,
          dx,
          dy,
          origBounds,
          e.shiftKey,
          e.altKey
        );
      }

      scheduleRender();
      return;
    }

    // Rotating with Rotation Handle
    if (state.type === 'rotate') {
      const { cx, cy } = state;
      const angleRad = Math.atan2(pos.y - cy, pos.x - cx);
      let angleDeg = (angleRad * 180) / Math.PI + 90;
      if (angleDeg < 0) angleDeg += 360;

      if (e.shiftKey) {
        angleDeg = Math.round(angleDeg / 15) * 15;
      }

      state.currentAngle = angleDeg;
      scheduleRender();
    }
  };

  const handlePointerUp = (e) => {
    if (e.currentTarget.releasePointerCapture) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }

    if (!isInteracting.current || !interactionState.current) {
      isInteracting.current = false;
      return;
    }

    const state = interactionState.current;
    const pos = getCanvasCoordinates(e);

    // 1. Commit completed freehand stroke
    if (state.type === 'draw') {
      const stroke = state.element;
      if (brushSmoothing > 0 && stroke.points && stroke.points.length > 3) {
        const smoothed = smoothPoints(stroke.points, brushSmoothing > 60 ? 2 : 1);
        const b = getStrokeBounds(smoothed, stroke.strokeWidth || 2);
        stroke.points = smoothed;
        stroke.x = b.x;
        stroke.y = b.y;
        stroke.width = b.width;
        stroke.height = b.height;
      }
      onUpdateElementsRef.current([...elements, stroke]);
    }

    // 2. Commit completed eraser pass
    else if (state.type === 'erase') {
      const { deletedIds } = state;
      if (deletedIds && deletedIds.size > 0) {
        const remaining = elements.filter(el => !deletedIds.has(el.id));
        onUpdateElementsRef.current(remaining);
        if (selectedIds.some(id => deletedIds.has(id))) {
          onSelectionChangeRef.current(selectedIds.filter(id => !deletedIds.has(id)));
        }
      }
    }

    // 3. Commit completed shape creation
    else if (state.type === 'create_shape') {
      const shape = state.element;
      onUpdateElementsRef.current([...elements, shape]);
      onSelectionChangeRef.current([shape.id]);
    }

    // 4. Commit completed object move
    else if (state.type === 'move') {
      const { dx, dy, initialElements } = state;
      if (dx !== 0 || dy !== 0) {
        const updated = initialElements.map(el => {
          if (selectedIds.includes(el.id)) {
            return translateElement(el, dx, dy);
          }
          return el;
        });
        onUpdateElementsRef.current(updated);
      }
    }

    // 5. Commit marquee selection
    else if (state.type === 'marquee') {
      const minX = Math.min(state.startX, pos.x);
      const maxX = Math.max(state.startX, pos.x);
      const minY = Math.min(state.startY, pos.y);
      const maxY = Math.max(state.startY, pos.y);

      const insideIds = elements
        .filter(el => isElementInMarquee(el, minX, minY, maxX, maxY))
        .map(el => el.id);

      const combinedSelection = Array.from(new Set([...state.initialSelection, ...insideIds]));
      onSelectionChangeRef.current(combinedSelection);

      if (marqueeRectRef.current) {
        marqueeRectRef.current.style.display = 'none';
      }
    }

    // 6. Commit resize
    else if (state.type === 'resize') {
      if (state.transformed) {
        const updated = elements.map(el => el.id === state.elId ? state.transformed : el);
        onUpdateElementsRef.current(updated);
      }
    }

    // 7. Commit rotate
    else if (state.type === 'rotate') {
      if (state.currentAngle !== undefined && state.currentAngle !== null) {
        const updated = elements.map(el => el.id === state.elId ? rotateElement(el, state.currentAngle) : el);
        onUpdateElementsRef.current(updated);
      }
    }

    isInteracting.current = false;
    interactionState.current = null;
    scheduleRender();
  };

  // Zoom with mouse wheel (prevent browser page scroll)
  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    setZoom(z => Number(Math.min(Math.max(z * zoomFactor, 0.25), 4).toFixed(2)));
  };

  // Drag and Drop Images onto canvas
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (uploadEvent) => {
          const pos = getCanvasCoordinates(e);
          const img = new Image();
          img.onload = () => {
            const w = Math.min(img.width, 500);
            const h = (img.height / img.width) * w;
            const newEl = {
              id: `img_${Date.now()}`,
              type: 'image',
              layerId: activeLayerId,
              x: pos.x - w / 2,
              y: pos.y - h / 2,
              width: w,
              height: h,
              src: uploadEvent.target.result,
              rotation: 0
            };
            onUpdateElementsRef.current([...elements, newEl]);
            onSelectionChangeRef.current([newEl.id]);
          };
          img.src = uploadEvent.target.result;
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Selected Elements & Bounding Box for Transformation Handles
  const selectedElements = useMemo(() => {
    if (!selectedIds.length || !elements.length) return EMPTY_ARRAY;
    return elements.filter(el => selectedIds.includes(el.id));
  }, [elements, selectedIds]);

  const primarySelected = selectedElements[0];
  const combinedBounds = useMemo(() => {
    return getCombinedBounds(selectedElements);
  }, [selectedElements]);

  // Active Tool Cursor class
  const getViewportCursorClass = () => {
    if (activeTool === 'pan') return 'tool-pan';
    if (activeTool === 'eyedropper') return 'tool-eyedropper';
    if (activeTool === 'text') return 'tool-text';
    if (activeTool === 'eraser') return 'tool-eraser';
    if (activeTool === 'select') {
      return hoveredElementId ? 'cursor-grab' : 'tool-select';
    }
    return 'tool-crosshair';
  };

  const isDrawingTool = ['pencil', 'brush', 'draw', 'pen', 'marker', 'highlighter', 'calligraphy', 'chalk', 'airbrush'].includes(activeTool);

  return (
    <main
      className={`sb-canvas-viewport ${getViewportCursorClass()}`}
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerEnter={() => {
        if (cursorCircleRef.current) cursorCircleRef.current.style.display = 'block';
      }}
      onPointerLeave={() => {
        if (cursorCircleRef.current) cursorCircleRef.current.style.display = 'none';
        setHoveredElementId(null);
      }}
      onContextMenu={(e) => e.preventDefault()}
      onWheel={handleWheel}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div
        className="sb-canvas-stage"
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
          transformOrigin: 'center center'
        }}
      >
        {/* Crisp HTML5 Drawing Canvas */}
        <canvas
          ref={canvasRef}
          className="sb-main-canvas"
          style={{ width: CANVAS_W, height: CANVAS_H }}
        />

        {/* SVG Interactive Overlay for Selection Bounding Box, Handles & Marquee */}
        <svg
          className="sb-canvas-svg-overlay"
          viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
          style={{ width: CANVAS_W, height: CANVAS_H }}
        >
          {/* Marquee Drag-to-Select Box */}
          <rect
            ref={marqueeRectRef}
            className="sb-marquee-box"
            style={{ display: 'none' }}
          />

          {/* Hover Outline on Selectable Element */}
          {activeTool === 'select' && hoveredElementId && !selectedIds.includes(hoveredElementId) && (() => {
            const hEl = elements.find(el => el.id === hoveredElementId);
            if (!hEl) return null;
            const hb = getElementBounds(hEl);
            return (
              <rect
                className="sb-hover-outline"
                x={hb.x - 2}
                y={hb.y - 2}
                width={hb.width + 4}
                height={hb.height + 4}
                transform={
                  hEl.rotation
                    ? `rotate(${hEl.rotation}, ${hb.x + hb.width / 2}, ${hb.y + hb.height / 2})`
                    : undefined
                }
              />
            );
          })()}

          {/* Single or Multi-Selection Bounding Box & 8 Handles + Rotation */}
          {combinedBounds && selectedElements.length > 0 && (() => {
            const selBounds = combinedBounds;
            const singleEl = selectedElements.length === 1 ? primarySelected : null;
            const rot = singleEl?.rotation || 0;
            const cx = selBounds.x + selBounds.width / 2;
            const cy = selBounds.y + selBounds.height / 2;

            return (
              <g
                transform={rot !== 0 ? `rotate(${rot}, ${cx}, ${cy})` : undefined}
                className="sb-selection-group"
              >
                {/* Selection Bounding Outline */}
                <rect
                  className="sb-selection-box"
                  x={selBounds.x - 3}
                  y={selBounds.y - 3}
                  width={selBounds.width + 6}
                  height={selBounds.height + 6}
                />

                {/* Rotation Handle Stem & Knob */}
                <line
                  className="sb-rotate-handle-stem"
                  x1={cx}
                  y1={selBounds.y - 3}
                  x2={cx}
                  y2={selBounds.y - 28}
                />
                <circle
                  className="sb-rotate-handle-knob"
                  cx={cx}
                  cy={selBounds.y - 28}
                  r={6}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    isInteracting.current = true;
                    interactionState.current = {
                      type: 'rotate',
                      cx,
                      cy,
                      elId: singleEl ? singleEl.id : selectedElements[0].id
                    };
                  }}
                />

                {/* 8 Transformation / Resize Handles */}
                {[
                  { id: 'nw', x: selBounds.x - 5, y: selBounds.y - 5, cursor: 'nwse-resize' },
                  { id: 'n', x: cx - 4, y: selBounds.y - 5, cursor: 'ns-resize' },
                  { id: 'ne', x: selBounds.x + selBounds.width - 3, y: selBounds.y - 5, cursor: 'nesw-resize' },
                  { id: 'e', x: selBounds.x + selBounds.width - 3, y: cy - 4, cursor: 'ew-resize' },
                  { id: 'se', x: selBounds.x + selBounds.width - 3, y: selBounds.y + selBounds.height - 3, cursor: 'nwse-resize' },
                  { id: 's', x: cx - 4, y: selBounds.y + selBounds.height - 3, cursor: 'ns-resize' },
                  { id: 'sw', x: selBounds.x - 5, y: selBounds.y + selBounds.height - 3, cursor: 'nesw-resize' },
                  { id: 'w', x: selBounds.x - 5, y: cy - 4, cursor: 'ew-resize' }
                ].map(h => (
                  <rect
                    key={h.id}
                    className="sb-transform-handle"
                    x={h.x}
                    y={h.y}
                    width={8}
                    height={8}
                    style={{ cursor: h.cursor }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const pos = getCanvasCoordinates(e);
                      isInteracting.current = true;
                      const targetEl = singleEl || selectedElements[0];
                      const origB = getElementBounds(targetEl);

                      interactionState.current = {
                        type: 'resize',
                        handle: h.id,
                        startX: pos.x,
                        startY: pos.y,
                        origBounds: {
                          origX: origB.x,
                          origY: origB.y,
                          origW: origB.width,
                          origH: origB.height,
                          origPoints: targetEl.points ? JSON.parse(JSON.stringify(targetEl.points)) : null
                        },
                        elId: targetEl.id
                      };
                    }}
                  />
                ))}
              </g>
            );
          })()}

          {/* Real-Time Hardware Cursor Preview Circle */}
          {(isDrawingTool || activeTool === 'eraser') && (
            <circle
              ref={cursorCircleRef}
              className={activeTool === 'eraser' ? 'sb-eraser-cursor-preview' : 'sb-brush-cursor-preview'}
              cx={-100}
              cy={-100}
              r={activeTool === 'eraser' ? Math.max(8, (strokeWidth || 2) / 2) : Math.max(2, (strokeWidth || 2) / 2)}
              style={{
                stroke: activeTool === 'eraser' ? undefined : (strokeColor || '#000000'),
                strokeWidth: 1.5,
                fill: 'none',
                opacity: 0.85,
                pointerEvents: 'none',
                display: 'none'
              }}
            />
          )}
        </svg>

        {/* In-place Editable Text Box overlay */}
        {editingTextId && (
          <textarea
            className="sb-canvas-inline-text-input"
            style={{
              left: primarySelected?.x || 100,
              top: primarySelected?.y || 100,
              width: Math.max(180, primarySelected?.width || 180),
              height: Math.max(60, primarySelected?.height || 60),
              fontSize: `${primarySelected?.fontSize || 22}px`,
              fontFamily: primarySelected?.fontFamily || 'Geist, sans-serif',
              color: primarySelected?.strokeColor || '#000000'
            }}
            value={editingTextVal}
            onChange={(e) => setEditingTextVal(e.target.value)}
            onBlur={() => {
              onUpdateElementsRef.current(elements.map(el => el.id === editingTextId ? { ...el, text: editingTextVal } : el));
              setEditingTextId(null);
            }}
            autoFocus
          />
        )}
      </div>
    </main>
  );
});

StoryboardCanvas.displayName = 'StoryboardCanvas';

import React, { useRef, useEffect, useState, useCallback, useImperativeHandle, forwardRef } from 'react';

export const StoryboardCanvas = forwardRef(({
  elements = [],
  onUpdateElements = () => {},
  activeTool = 'pencil',
  brushType = 'pencil',
  leftClickColor,
  rightClickColor,
  strokeColor = '#000000',
  fillColor = '#ffffff',
  strokeWidth = 2,
  strokeStyle = 'solid',
  activeShape = 'rect',
  activeLayerId = 'sketch',
  layers = [],
  aspectRatio = '16:9 Cinematic',
  zoom = 1,
  setZoom = () => {},
  onSelectColor = () => {},
  onSelectionChange = () => {},
  onStatusChange = () => {}
}, ref) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const isInteracting = useRef(false);
  const interactionState = useRef(null); // { type: 'draw' | 'pan' | 'move' | 'resize' | 'rotate' | 'marquee', ... }

  // Effective colors: Left Click = Color 1, Right Click = Color 2
  const effectiveLeftColor = leftClickColor !== undefined ? leftClickColor : strokeColor;
  const effectiveRightColor = rightClickColor !== undefined ? rightClickColor : (fillColor === 'none' ? '#ffffff' : fillColor);
  
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingTextId, setEditingTextId] = useState(null);
  const [editingTextVal, setEditingTextVal] = useState('');
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [marqueeBox, setMarqueeBox] = useState(null); // { startX, startY, currentX, currentY }
  const clipboardRef = useRef([]);

  // Base canvas resolution based on aspect ratio
  const getCanvasDimensions = () => {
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
  };

  const { width: CANVAS_W, height: CANVAS_H } = getCanvasDimensions();

  // Expose imperative API for toolbar / status bar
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
    deleteSelected: () => {
      if (selectedIds.length === 0) return;
      onUpdateElements(elements.filter(el => !selectedIds.includes(el.id)));
      setSelectedIds([]);
    },
    copySelected: () => {
      clipboardRef.current = elements.filter(el => selectedIds.includes(el.id));
    },
    pasteSelected: () => {
      if (!clipboardRef.current || clipboardRef.current.length === 0) return;
      const duplicated = clipboardRef.current.map(el => ({
        ...JSON.parse(JSON.stringify(el)),
        id: `el_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        x: (el.x || 0) + 20,
        y: (el.y || 0) + 20
      }));
      onUpdateElements([...elements, ...duplicated]);
      setSelectedIds(duplicated.map(d => d.id));
    },
    rotateSelected: (angle) => {
      if (selectedIds.length === 0) return;
      onUpdateElements(elements.map(el => {
        if (selectedIds.includes(el.id)) {
          return { ...el, rotation: ((el.rotation || 0) + angle) % 360 };
        }
        return el;
      }));
    },
    bringToFront: () => {
      if (selectedIds.length === 0) return;
      const selected = elements.filter(el => selectedIds.includes(el.id));
      const unselected = elements.filter(el => !selectedIds.includes(el.id));
      onUpdateElements([...unselected, ...selected]);
    },
    sendToBack: () => {
      if (selectedIds.length === 0) return;
      const selected = elements.filter(el => selectedIds.includes(el.id));
      const unselected = elements.filter(el => !selectedIds.includes(el.id));
      onUpdateElements([...selected, ...unselected]);
    },
    insertImageElement: (dataUrl) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        // Scale down to max 600px width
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
        onUpdateElements([...elements, newEl]);
        setSelectedIds([newEl.id]);
      };
      img.src = dataUrl;
    }
  }));

  // Update status bar callback when selection changes
  useEffect(() => {
    const selectedList = elements.filter(el => selectedIds.includes(el.id));
    onSelectionChange(selectedList);
    if (selectedList.length === 1) {
      const el = selectedList[0];
      const info = `${el.type.toUpperCase()} (${Math.round(el.width || 0)}×${Math.round(el.height || 0)}) at (${Math.round(el.x || 0)}, ${Math.round(el.y || 0)})`;
      onStatusChange(info);
    } else if (selectedList.length > 1) {
      onStatusChange(`${selectedList.length} objects selected`);
    } else {
      onStatusChange('No selection');
    }
  }, [selectedIds, elements, onSelectionChange, onStatusChange]);

  // Coordinate conversion: Client mouse position to Canvas coordinate space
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

  // =========================================================================
  // Canvas Render Loop
  // =========================================================================
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset transform & clear canvas with pure white
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Filter elements by layer visibility
    const visibleLayerIds = layers.length > 0 ? layers.filter(l => !l.hidden).map(l => l.id) : null;

    elements.forEach((el) => {
      if (visibleLayerIds && el.layerId && !visibleLayerIds.includes(el.layerId)) {
        return;
      }

      ctx.save();
      ctx.globalAlpha = el.opacity !== undefined ? el.opacity : 1;

      // Apply stroke dash style
      if (el.strokeStyle === 'dashed') ctx.setLineDash([8, 6]);
      else if (el.strokeStyle === 'dotted') ctx.setLineDash([3, 4]);
      else ctx.setLineDash([]);

      ctx.strokeStyle = el.strokeColor || '#000000';
      ctx.fillStyle = el.fillColor === 'none' ? 'transparent' : (el.fillColor || 'transparent');
      ctx.lineWidth = el.strokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Transform rotation
      if (el.rotation && el.x !== undefined && el.y !== undefined && el.width !== undefined && el.height !== undefined) {
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        ctx.translate(cx, cy);
        ctx.rotate((el.rotation * Math.PI) / 180);
        ctx.translate(-cx, -cy);
      }

      // 1. FREEHAND STROKES (Pen, Pencil, Marker, Highlighter, Calligraphy, Chalk, Airbrush)
      if (el.type === 'stroke') {
        if (el.points && el.points.length > 0) {
          if (el.brushType === 'airbrush') {
            // Airbrush spray dots effect
            el.points.forEach(pt => {
              for (let i = 0; i < 8; i++) {
                const radius = Math.random() * (el.strokeWidth || 10);
                const angle = Math.random() * Math.PI * 2;
                ctx.fillStyle = el.strokeColor || '#000000';
                ctx.fillRect(pt.x + Math.cos(angle) * radius, pt.y + Math.sin(angle) * radius, 1.5, 1.5);
              }
            });
          } else {
            ctx.beginPath();
            if (el.brushType === 'highlighter') {
              ctx.globalAlpha = 0.35;
              ctx.lineCap = 'square';
            } else if (el.brushType === 'marker') {
              ctx.globalAlpha = 0.8;
              ctx.lineCap = 'square';
            } else if (el.brushType === 'chalk') {
              ctx.setLineDash([3, 3]);
            }

            // Smooth Catmull-Rom or quadratic curves
            ctx.moveTo(el.points[0].x, el.points[0].y);
            for (let i = 1; i < el.points.length - 1; i++) {
              const midX = (el.points[i].x + el.points[i + 1].x) / 2;
              const midY = (el.points[i].y + el.points[i + 1].y) / 2;
              ctx.quadraticCurveTo(el.points[i].x, el.points[i].y, midX, midY);
            }
            if (el.points.length > 1) {
              const last = el.points[el.points.length - 1];
              ctx.lineTo(last.x, last.y);
            }
            ctx.stroke();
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
        if (el.fillColor && el.fillColor !== 'none') ctx.fillRect(el.x, el.y, el.width, el.height);
        ctx.strokeRect(el.x, el.y, el.width, el.height);
      }

      // 5. ROUNDED RECTANGLE
      else if (el.type === 'rounded_rect') {
        const r = Math.min(16, Math.abs(el.width) / 4, Math.abs(el.height) / 4);
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.width, el.height, r);
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      }

      // 6. ELLIPSE / CIRCLE
      else if (el.type === 'ellipse') {
        ctx.beginPath();
        const rx = Math.abs(el.width) / 2;
        const ry = Math.abs(el.height) / 2;
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        ctx.ellipse(cx, cy, Math.max(rx, 1), Math.max(ry, 1), 0, 0, Math.PI * 2);
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      }

      // 7. TRIANGLE
      else if (el.type === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(el.x + el.width / 2, el.y);
        ctx.lineTo(el.x + el.width, el.y + el.height);
        ctx.lineTo(el.x, el.y + el.height);
        ctx.closePath();
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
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
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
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
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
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
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      }

      // 11. SPEECH BUBBLE & CALLOUT
      else if (el.type === 'speech_bubble' || el.type === 'callout') {
        const r = 12;
        const tailH = 18;
        const h = Math.max(20, el.height - tailH);
        ctx.beginPath();
        ctx.roundRect(el.x, el.y, el.width, h, r);
        ctx.moveTo(el.x + 20, el.y + h);
        ctx.lineTo(el.x + 10, el.y + el.height);
        ctx.lineTo(el.x + 36, el.y + h);
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      }

      // 12. CLOUD
      else if (el.type === 'cloud') {
        ctx.beginPath();
        const x = el.x;
        const y = el.y;
        const w = el.width;
        const h = el.height;
        ctx.arc(x + w * 0.3, y + h * 0.6, h * 0.3, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(x + w * 0.45, y + h * 0.35, h * 0.35, Math.PI * 1, Math.PI * 1.85);
        ctx.arc(x + w * 0.7, y + h * 0.45, h * 0.35, Math.PI * 1.35, Math.PI * 2.15);
        ctx.arc(x + w * 0.8, y + h * 0.65, h * 0.25, Math.PI * 1.8, Math.PI * 0.5);
        ctx.closePath();
        if (el.fillColor && el.fillColor !== 'none') ctx.fill();
        ctx.stroke();
      }

      // 13. TEXT ELEMENT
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

      // 14. IMAGE ASSET
      else if (el.type === 'image') {
        if (el._cachedImg) {
          ctx.drawImage(el._cachedImg, el.x, el.y, el.width, el.height);
        } else if (el.src) {
          const img = new Image();
          img.onload = () => {
            el._cachedImg = img;
            renderCanvas();
          };
          img.src = el.src;
        }
      }

      ctx.restore();
    });
  }, [elements, layers, CANVAS_W, CANVAS_H, editingTextId]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // =========================================================================
  // Canvas Mouse & Gesture Interaction Engine
  // =========================================================================
  const handleMouseDown = (e) => {
    // If an interaction is already in progress, ignore additional button clicks
    if (isInteracting.current) return;

    // Middle mouse button or Space bar held down -> Pan
    if (e.button === 1 || activeTool === 'pan' || e.spaceKey) {
      isInteracting.current = true;
      interactionState.current = {
        type: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        initialPan: { ...panOffset }
      };
      return;
    }

    // Explicit Mouse Button Mapping:
    // LEFT CLICK (button === 0) -> Color 1 (effectiveLeftColor)
    // RIGHT CLICK (button === 2) -> Color 2 (effectiveRightColor)
    if (e.button !== 0 && e.button !== 2) return;

    const isRightClick = e.button === 2;
    const activeDrawColor = isRightClick ? effectiveRightColor : effectiveLeftColor;

    const pos = getCanvasCoordinates(e);

    // Eyedropper: Pick color from canvas (Left Click updates Color 1, Right Click updates Color 2)
    if (activeTool === 'eyedropper') {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const pixel = ctx.getImageData(Math.floor(pos.x), Math.floor(pos.y), 1, 1).data;
        const hex = '#' + ((1 << 24) + (pixel[0] << 16) + (pixel[1] << 8) + pixel[2]).toString(16).slice(1);
        onSelectColor(hex, isRightClick ? 'right' : 'left');
      }
      return;
    }

    // Zoom tool: Click to zoom in, Alt+Click or Right Click to zoom out
    if (activeTool === 'zoom') {
      if (e.altKey || isRightClick) {
        setZoom(z => Math.max(Number((z - 0.25).toFixed(2)), 0.25));
      } else {
        setZoom(z => Math.min(Number((z + 0.25).toFixed(2)), 4));
      }
      return;
    }

    // Freehand Drawing (Pen, Pencil, Brush, Draw, Marker, Highlighter, Calligraphy, Chalk, Airbrush)
    // Left Click: Color 1 (leftClickColor)
    // Right Click: Color 2 (rightClickColor)
    const isDrawingTool = ['pencil', 'brush', 'draw', 'pen', 'marker', 'highlighter', 'calligraphy', 'chalk', 'airbrush'].includes(activeTool);
    if (isDrawingTool) {
      isInteracting.current = true;
      const currentBrush = (activeTool === 'pencil' || activeTool === 'brush' || activeTool === 'draw') ? (brushType || 'pencil') : activeTool;
      const newStroke = {
        id: `stroke_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        type: 'stroke',
        layerId: activeLayerId,
        brushType: currentBrush,
        strokeColor: activeDrawColor,
        strokeWidth,
        strokeStyle,
        opacity: 1,
        points: [pos]
      };
      interactionState.current = { type: 'draw', element: newStroke, button: e.button };
      onUpdateElements([...elements, newStroke]);
      return;
    }

    // Eraser Tool: Click on elements to delete them, or drag over strokes
    if (activeTool === 'eraser') {
      isInteracting.current = true;
      interactionState.current = { type: 'erase', button: e.button };
      // Delete top element under point
      const remaining = elements.filter(el => {
        if (el.x !== undefined && el.y !== undefined && el.width !== undefined && el.height !== undefined) {
          const inBounds = pos.x >= el.x && pos.x <= el.x + el.width && pos.y >= el.y && pos.y <= el.y + el.height;
          return !inBounds;
        }
        return true;
      });
      if (remaining.length !== elements.length) {
        onUpdateElements(remaining);
      }
      return;
    }

    // Shapes Tool: Click and drag to create
    // Left Click: Stroke = Color 1, Fill = Color 2
    // Right Click: Stroke = Color 2, Fill = Color 1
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
        rotation: 0
      };
      interactionState.current = {
        type: 'create_shape',
        startX: pos.x,
        startY: pos.y,
        element: newShape,
        button: e.button
      };
      onUpdateElements([...elements, newShape]);
      setSelectedIds([newShape.id]);
      return;
    }

    // Text Tool: Click to place editable text box
    // Left Click: Text Color = Color 1
    // Right Click: Text Color = Color 2
    if (activeTool === 'text') {
      const newText = {
        id: `text_${Date.now()}`,
        type: 'text',
        layerId: activeLayerId,
        x: pos.x,
        y: pos.y,
        width: 160,
        height: 40,
        text: 'Type text here...',
        fontSize: 22,
        fontFamily: 'Geist, sans-serif',
        strokeColor: activeDrawColor,
        bold: false,
        italic: false,
        align: 'left'
      };
      onUpdateElements([...elements, newText]);
      setSelectedIds([newText.id]);
      setEditingTextId(newText.id);
      setEditingTextVal(newText.text);
      return;
    }

    // Selection Tool: Hit test elements
    if (activeTool === 'select') {
      // Find clicked element in reverse order (top to bottom)
      const clicked = [...elements].reverse().find(el => {
        if (el.x !== undefined && el.y !== undefined && el.width !== undefined && el.height !== undefined) {
          return pos.x >= el.x && pos.x <= el.x + el.width && pos.y >= el.y && pos.y <= el.y + el.height;
        }
        return false;
      });

      if (clicked) {
        if (e.shiftKey) {
          setSelectedIds(prev => prev.includes(clicked.id) ? prev.filter(id => id !== clicked.id) : [...prev, clicked.id]);
        } else if (!selectedIds.includes(clicked.id)) {
          setSelectedIds([clicked.id]);
        }
        isInteracting.current = true;
        interactionState.current = {
          type: 'move',
          startX: pos.x,
          startY: pos.y,
          initialElements: JSON.parse(JSON.stringify(elements))
        };
      } else {
        // Clicked empty area -> start marquee multi-selection
        if (!e.shiftKey) setSelectedIds([]);
        isInteracting.current = true;
        interactionState.current = {
          type: 'marquee',
          startX: pos.x,
          startY: pos.y
        };
        setMarqueeBox({ startX: pos.x, startY: pos.y, currentX: pos.x, currentY: pos.y });
      }
    }
  };

  const handleMouseMove = (e) => {
    if (!isInteracting.current || !interactionState.current) return;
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

    const pos = getCanvasCoordinates(e);

    // Freehand Drawing
    if (state.type === 'draw') {
      state.element.points.push(pos);
      onUpdateElements([...elements.slice(0, -1), state.element]);
      return;
    }

    // Creating Shape
    if (state.type === 'create_shape') {
      const w = pos.x - state.startX;
      const h = pos.y - state.startY;
      state.element.x = w < 0 ? pos.x : state.startX;
      state.element.y = h < 0 ? pos.y : state.startY;
      state.element.width = Math.max(4, Math.abs(w));
      state.element.height = Math.max(4, Math.abs(h));
      onUpdateElements([...elements.slice(0, -1), state.element]);
      return;
    }

    // Moving Selected Elements
    if (state.type === 'move') {
      const dx = pos.x - state.startX;
      const dy = pos.y - state.startY;
      const updated = elements.map(el => {
        if (selectedIds.includes(el.id)) {
          const original = state.initialElements.find(item => item.id === el.id);
          if (original) {
            return {
              ...el,
              x: (original.x || 0) + dx,
              y: (original.y || 0) + dy
            };
          }
        }
        return el;
      });
      onUpdateElements(updated);
      return;
    }

    // Marquee Box Selection
    if (state.type === 'marquee') {
      setMarqueeBox({
        startX: state.startX,
        startY: state.startY,
        currentX: pos.x,
        currentY: pos.y
      });
      const minX = Math.min(state.startX, pos.x);
      const maxX = Math.max(state.startX, pos.x);
      const minY = Math.min(state.startY, pos.y);
      const maxY = Math.max(state.startY, pos.y);

      const insideIds = elements.filter(el => {
        if (el.x !== undefined && el.y !== undefined) {
          return el.x >= minX && el.x <= maxX && el.y >= minY && el.y <= maxY;
        }
        return false;
      }).map(el => el.id);

      setSelectedIds(insideIds);
      return;
    }

    // Resizing with Handle
    if (state.type === 'resize') {
      const { handle, startX, startY, origX, origY, origW, origH, elId } = state;
      const dx = pos.x - startX;
      const dy = pos.y - startY;

      const updated = elements.map(el => {
        if (el.id !== elId) return el;
        let newX = origX;
        let newY = origY;
        let newW = origW;
        let newH = origH;

        if (handle.includes('e')) newW = Math.max(10, origW + dx);
        if (handle.includes('s')) newH = Math.max(10, origH + dy);
        if (handle.includes('w')) {
          const w = origW - dx;
          if (w > 10) { newX = origX + dx; newW = w; }
        }
        if (handle.includes('n')) {
          const h = origH - dy;
          if (h > 10) { newY = origY + dy; newH = h; }
        }

        return { ...el, x: newX, y: newY, width: newW, height: newH };
      });

      onUpdateElements(updated);
      return;
    }

    // Rotating with Rotation Handle
    if (state.type === 'rotate') {
      const { cx, cy, elId } = state;
      const angleRad = Math.atan2(pos.y - cy, pos.x - cx);
      let angleDeg = (angleRad * 180) / Math.PI + 90;
      if (angleDeg < 0) angleDeg += 360;

      const updated = elements.map(el => {
        if (el.id === elId) {
          return { ...el, rotation: Math.round(angleDeg) };
        }
        return el;
      });
      onUpdateElements(updated);
    }
  };

  const handleMouseUp = () => {
    isInteracting.current = false;
    interactionState.current = null;
    setMarqueeBox(null);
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
            onUpdateElements([...elements, newEl]);
            setSelectedIds([newEl.id]);
          };
          img.src = uploadEvent.target.result;
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Primary selected element bounding box for handles
  const primarySelected = elements.find(el => el.id === selectedIds[0]);

  return (
    <main
      className={`sb-canvas-viewport ${activeTool === 'pan' ? 'tool-pan' : activeTool === 'eyedropper' ? 'tool-eyedropper' : activeTool === 'text' ? 'tool-text' : 'tool-crosshair'}`}
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="sb-canvas-scaler-wrapper"
        onContextMenu={(e) => e.preventDefault()}
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`
        }}
      >
        {/* Pure White HTML5 Drawing Canvas */}
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="sb-drawing-canvas"
          onContextMenu={(e) => e.preventDefault()}
        />

        {/* SVG Interactive Overlay: Selection Box, Handles, Rotation */}
        <svg
          className="sb-canvas-svg-overlay"
          viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* Marquee Multi-Select Box */}
          {marqueeBox && (
            <rect
              className="sb-marquee-box"
              x={Math.min(marqueeBox.startX, marqueeBox.currentX)}
              y={Math.min(marqueeBox.startY, marqueeBox.currentY)}
              width={Math.abs(marqueeBox.currentX - marqueeBox.startX)}
              height={Math.abs(marqueeBox.currentY - marqueeBox.startY)}
            />
          )}

          {/* Single or Multi-Selection Bounding Box & Handles */}
          {primarySelected && primarySelected.x !== undefined && (
            <g
              transform={
                primarySelected.rotation
                  ? `rotate(${primarySelected.rotation}, ${primarySelected.x + primarySelected.width / 2}, ${primarySelected.y + primarySelected.height / 2})`
                  : undefined
              }
            >
              {/* Bounding outline */}
              <rect
                className="sb-selection-box"
                x={primarySelected.x - 2}
                y={primarySelected.y - 2}
                width={primarySelected.width + 4}
                height={primarySelected.height + 4}
              />

              {/* Rotation Handle */}
              <line
                className="sb-rotate-handle-stem"
                x1={primarySelected.x + primarySelected.width / 2}
                y1={primarySelected.y - 2}
                x2={primarySelected.x + primarySelected.width / 2}
                y2={primarySelected.y - 24}
              />
              <circle
                className="sb-rotate-handle-knob"
                cx={primarySelected.x + primarySelected.width / 2}
                cy={primarySelected.y - 24}
                r={5}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  isInteracting.current = true;
                  interactionState.current = {
                    type: 'rotate',
                    cx: primarySelected.x + primarySelected.width / 2,
                    cy: primarySelected.y + primarySelected.height / 2,
                    elId: primarySelected.id
                  };
                }}
              />

              {/* 8 Resize Handles */}
              {[
                { id: 'nw', x: primarySelected.x - 5, y: primarySelected.y - 5, cursor: 'nwse-resize' },
                { id: 'n', x: primarySelected.x + primarySelected.width / 2 - 4, y: primarySelected.y - 5, cursor: 'ns-resize' },
                { id: 'ne', x: primarySelected.x + primarySelected.width - 3, y: primarySelected.y - 5, cursor: 'nesw-resize' },
                { id: 'e', x: primarySelected.x + primarySelected.width - 3, y: primarySelected.y + primarySelected.height / 2 - 4, cursor: 'ew-resize' },
                { id: 'se', x: primarySelected.x + primarySelected.width - 3, y: primarySelected.y + primarySelected.height - 3, cursor: 'nwse-resize' },
                { id: 's', x: primarySelected.x + primarySelected.width / 2 - 4, y: primarySelected.y + primarySelected.height - 3, cursor: 'ns-resize' },
                { id: 'sw', x: primarySelected.x - 5, y: primarySelected.y + primarySelected.height - 3, cursor: 'nesw-resize' },
                { id: 'w', x: primarySelected.x - 5, y: primarySelected.y + primarySelected.height / 2 - 4, cursor: 'ew-resize' }
              ].map(h => (
                <rect
                  key={h.id}
                  className="sb-transform-handle"
                  x={h.x}
                  y={h.y}
                  width={8}
                  height={8}
                  style={{ cursor: h.cursor }}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    const pos = getCanvasCoordinates(e);
                    isInteracting.current = true;
                    interactionState.current = {
                      type: 'resize',
                      handle: h.id,
                      startX: pos.x,
                      startY: pos.y,
                      origX: primarySelected.x,
                      origY: primarySelected.y,
                      origW: primarySelected.width,
                      origH: primarySelected.height,
                      elId: primarySelected.id
                    };
                  }}
                />
              ))}
            </g>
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
              onUpdateElements(elements.map(el => el.id === editingTextId ? { ...el, text: editingTextVal } : el));
              setEditingTextId(null);
            }}
            autoFocus
          />
        )}
      </div>
    </main>
  );
});

/**
 * drawingEngine.js
 * Professional-grade Drawing, Hit-Testing, Geometry, and Transformation Engine
 * for Script Engine Storyboard.
 */

// 1. POINT TO LINE SEGMENT DISTANCE
export function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(px - projX, py - projY);
}

// 2. LINE SEGMENT TO LINE SEGMENT INTERSECTION
export function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
  const ccw = (ax, ay, bx, by, cx, cy) => (cy - ay) * (bx - ax) > (by - ay) * (cx - ax);
  return (
    ccw(x1, y1, x3, y3, x4, y4) !== ccw(x2, y2, x3, y3, x4, y4) &&
    ccw(x1, y1, x2, y2, x3, y3) !== ccw(x1, y1, x2, y2, x4, y4)
  );
}

// 3. STROKE BOUNDS CALCULATION
export function getStrokeBounds(points, strokeWidth = 2) {
  if (!points || points.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0, minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const w = Math.max(1, maxX - minX);
  const h = Math.max(1, maxY - minY);
  const pad = Math.max(strokeWidth / 2, 4);

  return {
    x: minX,
    y: minY,
    width: w,
    height: h,
    minX,
    minY,
    maxX,
    maxY,
    paddedX: minX - pad,
    paddedY: minY - pad,
    paddedW: w + pad * 2,
    paddedH: h + pad * 2
  };
}

// 4. GET ELEMENT BOUNDING BOX (FOR ANY ELEMENT)
export function getElementBounds(el) {
  if (!el) return { x: 0, y: 0, width: 0, height: 0 };
  if (el.type === 'stroke') {
    if (el.points && el.points.length > 0) {
      const b = getStrokeBounds(el.points, el.strokeWidth || 2);
      return { x: b.x, y: b.y, width: b.width, height: b.height };
    }
    return { x: el.x || 0, y: el.y || 0, width: el.width || 0, height: el.height || 0 };
  }
  return {
    x: el.x !== undefined ? el.x : 0,
    y: el.y !== undefined ? el.y : 0,
    width: Math.abs(el.width || 0),
    height: Math.abs(el.height || 0)
  };
}

// 5. COMBINED BOUNDS FOR MULTIPLE OBJECTS
export function getCombinedBounds(elements) {
  if (!elements || elements.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  elements.forEach(el => {
    const b = getElementBounds(el);
    minX = Math.min(minX, b.x);
    minY = Math.min(minY, b.y);
    maxX = Math.max(maxX, b.x + b.width);
    maxY = Math.max(maxY, b.y + b.height);
  });

  if (minX === Infinity) return null;
  return {
    x: minX,
    y: minY,
    width: Math.max(2, maxX - minX),
    height: Math.max(2, maxY - minY)
  };
}

// 6. ROTATE POINT AROUND CENTER
export function rotatePoint(px, py, cx, cy, angleDeg) {
  const rad = (-angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = px - cx;
  const dy = py - cy;
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos
  };
}

// 7. HIT TEST AN INDIVIDUAL ELEMENT WITH ACCURATE GEOMETRY
export function hitTestElement(el, mousePos, hitThreshold = 8) {
  if (!el) return false;

  let testX = mousePos.x;
  let testY = mousePos.y;

  // If element has rotation, un-rotate the test point around element center
  const b = getElementBounds(el);
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;

  if (el.rotation && el.rotation !== 0) {
    const unrotated = rotatePoint(testX, testY, cx, cy, el.rotation);
    testX = unrotated.x;
    testY = unrotated.y;
  }

  // 1. FREEHAND STROKES
  if (el.type === 'stroke') {
    if (!el.points || el.points.length === 0) return false;
    const thresh = Math.max((el.strokeWidth || 2) / 2 + hitThreshold, 8);

    // Fast reject with bounding box + threshold
    if (
      testX < b.x - thresh ||
      testX > b.x + b.width + thresh ||
      testY < b.y - thresh ||
      testY > b.y + b.height + thresh
    ) {
      return false;
    }

    // Single point stroke (dot)
    if (el.points.length === 1) {
      const d = Math.hypot(testX - el.points[0].x, testY - el.points[0].y);
      return d <= thresh;
    }

    // Test distance to each line segment in stroke
    for (let i = 0; i < el.points.length - 1; i++) {
      const p1 = el.points[i];
      const p2 = el.points[i + 1];
      const dist = pointToSegmentDistance(testX, testY, p1.x, p1.y, p2.x, p2.y);
      if (dist <= thresh) {
        return true;
      }
    }
    return false;
  }

  // 2. STRAIGHT LINE & ARROW
  if (el.type === 'line' || el.type === 'arrow') {
    const x1 = el.x;
    const y1 = el.y;
    const x2 = el.x + el.width;
    const y2 = el.y + el.height;
    const thresh = Math.max((el.strokeWidth || 2) / 2 + hitThreshold, 8);
    return pointToSegmentDistance(testX, testY, x1, y1, x2, y2) <= thresh;
  }

  // 3. RECTANGLE / ROUNDED RECTANGLE
  if (el.type === 'rect' || el.type === 'rounded_rect') {
    const hasFill = el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent';
    const minX = Math.min(el.x, el.x + el.width);
    const maxX = Math.max(el.x, el.x + el.width);
    const minY = Math.min(el.y, el.y + el.height);
    const maxY = Math.max(el.y, el.y + el.height);
    const thresh = Math.max((el.strokeWidth || 2) / 2 + hitThreshold, 8);

    if (hasFill) {
      return testX >= minX - thresh && testX <= maxX + thresh && testY >= minY - thresh && testY <= maxY + thresh;
    }

    // Hollow rect - test edges
    const dTop = pointToSegmentDistance(testX, testY, minX, minY, maxX, minY);
    const dBottom = pointToSegmentDistance(testX, testY, minX, maxY, maxX, maxY);
    const dLeft = pointToSegmentDistance(testX, testY, minX, minY, minX, maxY);
    const dRight = pointToSegmentDistance(testX, testY, maxX, minY, maxX, maxY);
    return Math.min(dTop, dBottom, dLeft, dRight) <= thresh;
  }

  // 4. ELLIPSE / CIRCLE
  if (el.type === 'ellipse' || el.type === 'circle') {
    const rx = Math.max(Math.abs(el.width) / 2, 1);
    const ry = Math.max(Math.abs(el.height) / 2, 1);
    const centerNormX = testX - cx;
    const centerNormY = testY - cy;
    const normalizedDist = (centerNormX * centerNormX) / (rx * rx) + (centerNormY * centerNormY) / (ry * ry);
    const hasFill = el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent';

    if (hasFill) {
      return normalizedDist <= 1.15;
    }
    // Perimeter check
    const innerBound = Math.pow(Math.max(0.1, (rx - hitThreshold) / rx), 2);
    const outerBound = Math.pow((rx + hitThreshold) / rx, 2);
    return normalizedDist >= innerBound && normalizedDist <= outerBound;
  }

  // 5. TRIANGLE
  if (el.type === 'triangle') {
    const p1 = { x: el.x + el.width / 2, y: el.y };
    const p2 = { x: el.x + el.width, y: el.y + el.height };
    const p3 = { x: el.x, y: el.y + el.height };
    const hasFill = el.fillColor && el.fillColor !== 'none' && el.fillColor !== 'transparent';

    if (hasFill) {
      // Point in triangle via barycentric coordinates
      const area = 0.5 * (-p2.y * p3.x + p1.y * (-p2.x + p3.x) + p1.x * (p2.y - p3.y) + p2.x * p3.y);
      const s = 1 / (2 * area) * (p1.y * p3.x - p1.x * p3.y + (p3.y - p1.y) * testX + (p1.x - p3.x) * testY);
      const t = 1 / (2 * area) * (p1.x * p2.y - p1.y * p2.x + (p1.y - p2.y) * testX + (p2.x - p1.x) * testY);
      return s >= 0 && t >= 0 && (1 - s - t) >= 0;
    }

    const thresh = Math.max((el.strokeWidth || 2) / 2 + hitThreshold, 8);
    const d1 = pointToSegmentDistance(testX, testY, p1.x, p1.y, p2.x, p2.y);
    const d2 = pointToSegmentDistance(testX, testY, p2.x, p2.y, p3.x, p3.y);
    const d3 = pointToSegmentDistance(testX, testY, p3.x, p3.y, p1.x, p1.y);
    return Math.min(d1, d2, d3) <= thresh;
  }

  // 6. DIAMOND, POLYGON, STAR, CLOUD, SPEECH BUBBLE
  if (['diamond', 'polygon', 'hexagon', 'star', 'cloud', 'speech_bubble', 'callout'].includes(el.type)) {
    const thresh = Math.max((el.strokeWidth || 2) / 2 + hitThreshold, 8);
    return (
      testX >= b.x - thresh &&
      testX <= b.x + b.width + thresh &&
      testY >= b.y - thresh &&
      testY <= b.y + b.height + thresh
    );
  }

  // 7. TEXT & IMAGE
  if (el.type === 'text' || el.type === 'image') {
    return (
      testX >= el.x &&
      testX <= el.x + el.width &&
      testY >= el.y &&
      testY <= el.y + el.height
    );
  }

  // Fallback to bounding box check
  return (
    testX >= b.x - hitThreshold &&
    testX <= b.x + b.width + hitThreshold &&
    testY >= b.y - hitThreshold &&
    testY <= b.y + b.height + hitThreshold
  );
}

// 8. ERASER HIT TEST: DOES AN ERASER SEGMENT (from prevPos to currPos) HIT AN ELEMENT?
export function doesEraserHitElement(el, prevPos, currPos, eraserRadius = 12) {
  if (!el) return false;

  // Freehand stroke intersection
  if (el.type === 'stroke') {
    if (!el.points || el.points.length === 0) return false;
    const b = getStrokeBounds(el.points, el.strokeWidth || 2);
    const maxBound = Math.max(eraserRadius, 20);

    // Bounding check
    const minEx = Math.min(prevPos.x, currPos.x) - maxBound;
    const maxEx = Math.max(prevPos.x, currPos.x) + maxBound;
    const minEy = Math.min(prevPos.y, currPos.y) - maxBound;
    const maxEy = Math.max(prevPos.y, currPos.y) + maxBound;

    if (b.x > maxEx || b.x + b.width < minEx || b.y > maxEy || b.y + b.height < minEy) {
      return false;
    }

    const thresh = Math.max((el.strokeWidth || 2) / 2 + eraserRadius, 10);

    for (let i = 0; i < el.points.length - 1; i++) {
      const p1 = el.points[i];
      const p2 = el.points[i + 1];

      // Segment intersection
      if (segmentsIntersect(prevPos.x, prevPos.y, currPos.x, currPos.y, p1.x, p1.y, p2.x, p2.y)) {
        return true;
      }
      // Distance from point to segment
      if (pointToSegmentDistance(currPos.x, currPos.y, p1.x, p1.y, p2.x, p2.y) <= thresh) {
        return true;
      }
      if (pointToSegmentDistance(prevPos.x, prevPos.y, p1.x, p1.y, p2.x, p2.y) <= thresh) {
        return true;
      }
    }
    return false;
  }

  // Shape hit test with current and previous positions
  return hitTestElement(el, currPos, eraserRadius) || hitTestElement(el, prevPos, eraserRadius);
}

// 9. CHECK IF ELEMENT IS ENCLOSED OR INTERSECTS RECTANGULAR MARQUEE
export function isElementInMarquee(el, minX, minY, maxX, maxY) {
  const b = getElementBounds(el);
  const elMinX = b.x;
  const elMaxX = b.x + b.width;
  const elMinY = b.y;
  const elMaxY = b.y + b.height;

  // Check overlap of bounding boxes
  return !(elMaxX < minX || elMinX > maxX || elMaxY < minY || elMinY > maxY);
}

// 10. TRANSLATE AN ELEMENT BY (dx, dy)
export function translateElement(el, dx, dy) {
  if (el.type === 'stroke') {
    const updatedPoints = (el.points || []).map(p => ({
      x: p.x + dx,
      y: p.y + dy
    }));
    const b = getStrokeBounds(updatedPoints, el.strokeWidth || 2);
    return {
      ...el,
      points: updatedPoints,
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height
    };
  }
  return {
    ...el,
    x: (el.x || 0) + dx,
    y: (el.y || 0) + dy
  };
}

// 11. TRANSFORM ELEMENT VIA RESIZE HANDLE
export function transformElement(
  el,
  handle,
  dx,
  dy,
  origBounds,
  lockAspectRatio = false,
  scaleFromCenter = false
) {
  const { origX, origY, origW, origH } = origBounds;

  let newX = origX;
  let newY = origY;
  let newW = origW;
  let newH = origH;

  // Directional adjustments
  if (handle.includes('e')) newW = origW + dx;
  if (handle.includes('s')) newH = origH + dy;
  if (handle.includes('w')) {
    newW = origW - dx;
    newX = origX + dx;
  }
  if (handle.includes('n')) {
    newH = origH - dy;
    newY = origY + dy;
  }

  // Handle minimum size
  if (newW < 8) {
    newW = 8;
    if (handle.includes('w')) newX = origX + origW - 8;
  }
  if (newH < 8) {
    newH = 8;
    if (handle.includes('n')) newY = origY + origH - 8;
  }

  // Lock aspect ratio if Shift is held
  if (lockAspectRatio && origW > 0 && origH > 0) {
    const ratio = origW / origH;
    if (Math.abs(newW / origW) > Math.abs(newH / origH)) {
      newH = newW / ratio;
      if (handle.includes('n')) newY = origY + origH - newH;
    } else {
      newW = newH * ratio;
      if (handle.includes('w')) newX = origX + origW - newW;
    }
  }

  // Scale from center if Alt is held
  if (scaleFromCenter) {
    const diffW = newW - origW;
    const diffH = newH - origH;
    newX = origX - diffW / 2;
    newY = origY - diffH / 2;
  }

  const scaleX = origW > 0 ? newW / origW : 1;
  const scaleY = origH > 0 ? newH / origH : 1;

  if (el.type === 'stroke') {
    const transformedPoints = (origBounds.origPoints || el.points || []).map(p => ({
      x: newX + (p.x - origX) * scaleX,
      y: newY + (p.y - origY) * scaleY
    }));
    return {
      ...el,
      points: transformedPoints,
      x: newX,
      y: newY,
      width: newW,
      height: newH
    };
  }

  return {
    ...el,
    x: newX,
    y: newY,
    width: newW,
    height: newH
  };
}

// 12. ROTATE ELEMENT AROUND ITS CENTER
export function rotateElement(el, angleDeg) {
  const normAngle = ((Math.round(angleDeg) % 360) + 360) % 360;
  return {
    ...el,
    rotation: normAngle
  };
}

// 13. SMOOTH STROKE POINTS USING CHAIKIN OR CATMULL-ROM
export function smoothPoints(points, iterations = 1) {
  if (!points || points.length < 3) return points;
  let current = points;
  for (let it = 0; it < iterations; it++) {
    const refined = [current[0]];
    for (let i = 0; i < current.length - 1; i++) {
      const p0 = current[i];
      const p1 = current[i + 1];
      const q = { x: 0.75 * p0.x + 0.25 * p1.x, y: 0.75 * p0.y + 0.25 * p1.y };
      const r = { x: 0.25 * p0.x + 0.75 * p1.x, y: 0.25 * p0.y + 0.75 * p1.y };
      refined.push(q);
      refined.push(r);
    }
    refined.push(current[current.length - 1]);
    current = refined;
  }
  return current;
}


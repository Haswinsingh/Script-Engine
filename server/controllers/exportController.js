import { Script } from '../models/Script.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// Helper: Generates a valid 100% binary PDF Buffer (PDF-1.4 standard)
function generateScreenplayPDFBuffer({ title, content, titlePage }) {
  const cleanTitle = (titlePage?.title || title || 'Screenplay').replace(/_/g, ' ');
  const rawScriptContent = content || 'INT. SCENE 1 - DAY\n\nScript content.';

  const pages = [];

  // Render Title Page as Page 1 if enabled
  if (titlePage && titlePage.enabled !== false) {
    const titlePageStream = [];
    
    // Project Title (Centered vertically/horizontally around y=460)
    const displayTitle = (titlePage.title || cleanTitle).toUpperCase();
    const titleX = Math.max(72, Math.round((612 - displayTitle.length * 8.4) / 2));
    titlePageStream.push({ font: '/F2', fontSize: 14, x: titleX, y: 460, text: displayTitle });

    // "written by"
    const writtenBy = titlePage.writtenBy ?? 'written by';
    if (writtenBy) {
      const wbX = Math.max(72, Math.round((612 - writtenBy.length * 6.6) / 2));
      titlePageStream.push({ font: '/F1', fontSize: 11, x: wbX, y: 410, text: writtenBy });
    }

    // Author
    const author = titlePage.author ?? '';
    if (author) {
      const authorX = Math.max(72, Math.round((612 - author.length * 7.2) / 2));
      titlePageStream.push({ font: '/F1', fontSize: 12, x: authorX, y: 375, text: author });
    }

    // Bottom-Left Contact Info
    let contactY = 140;
    if (titlePage.address) {
      titlePageStream.push({ font: '/F1', fontSize: 10, x: 72, y: contactY, text: titlePage.address });
      contactY -= 16;
    }
    if (titlePage.phone) {
      titlePageStream.push({ font: '/F1', fontSize: 10, x: 72, y: contactY, text: titlePage.phone });
      contactY -= 16;
    }
    if (titlePage.email) {
      titlePageStream.push({ font: '/F1', fontSize: 10, x: 72, y: contactY, text: titlePage.email });
    }

    pages.push(titlePageStream);
  }

  // Format screenplay content lines
  const lines = [];
  const scriptLines = rawScriptContent.split('\n');
  scriptLines.forEach((l) => lines.push(l));

  // Build PDF stream operators for script pages
  let currentPageStream = [];
  const PAGE_WIDTH = 612;
  const PAGE_HEIGHT = 792;
  const MARGIN_TOP = 72; // 1"
  const MARGIN_BOTTOM = 72; // 1"
  const CHAR_WIDTH = 7.2; // 10 pitch (12pt Courier)
  const LINE_HEIGHT = 12; // 6 lines per inch
  
  let currentY = PAGE_HEIGHT - MARGIN_TOP;
  let pageNumber = 1;

  const flushPage = () => {
    if (pageNumber > 1) {
      // Page number at 7.25" = 522pt, top 0.5" = 756pt
      currentPageStream.push({ font: '/F1', fontSize: 12, x: 522, y: 756, text: `${pageNumber}.` });
    }
    pages.push(currentPageStream);
    currentPageStream = [];
    currentY = PAGE_HEIGHT - MARGIN_TOP;
    pageNumber++;
  };

  const escapePDF = (str) => str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  const wrapText = (text, maxChars) => {
    if (text.length <= maxChars) return [text];
    const words = text.split(' ');
    const wrappedLines = [];
    let currentLine = '';
    words.forEach(word => {
      if ((currentLine + word).length > maxChars) {
        if (currentLine) {
          wrappedLines.push(currentLine.replace(/\s+$/, ''));
          currentLine = word + ' ';
        } else {
          wrappedLines.push(word);
          currentLine = '';
        }
      } else {
        currentLine += word + ' ';
      }
    });
    if (currentLine) wrappedLines.push(currentLine.replace(/\s+$/, ''));
    return wrappedLines.length ? wrappedLines : [''];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '=== PAGE BREAK ===' || trimmed === '[PAGE BREAK]') {
      if (currentPageStream.length > 0) flushPage();
      continue;
    }

    // Handle Inline Image in Screenplay PDF Export
    if (trimmed.includes('[[INLINE_IMAGE:')) {
      const match = trimmed.match(/\[\[INLINE_IMAGE:(\{.*?\})\]\]/);
      let imgCaption = 'VISUAL REFERENCE';
      let imgCategory = 'Scene Reference';
      let imgDescription = '';
      if (match) {
        try {
          const parsed = JSON.parse(match[1]);
          if (parsed.caption) imgCaption = parsed.caption.toUpperCase();
          if (parsed.category) imgCategory = parsed.category;
          if (parsed.description) imgDescription = parsed.description;
        } catch (e) {}
      }

      // Avoid splitting: ensure space remains for visual reference block
      if (currentY < MARGIN_BOTTOM + 80) {
        flushPage();
      }

      currentY -= LINE_HEIGHT;
      const bannerText = `[ VISUAL REFERENCE: ${imgCaption} (${imgCategory}) ]`;
      const bannerX = Math.max(108, Math.round((612 - bannerText.length * 7.2) / 2));
      currentPageStream.push({ font: '/F2', fontSize: 10, x: bannerX, y: currentY, text: escapePDF(bannerText) });

      if (imgDescription) {
        currentY -= LINE_HEIGHT;
        const wrappedDesc = wrapText(imgDescription, 55);
        wrappedDesc.forEach((dLine) => {
          if (currentY < MARGIN_BOTTOM) flushPage();
          const dX = Math.max(108, Math.round((612 - dLine.length * 6.5) / 2));
          currentPageStream.push({ font: '/F1', fontSize: 9, x: dX, y: currentY, text: escapePDF(dLine) });
          currentY -= LINE_HEIGHT;
        });
      }

      currentY -= LINE_HEIGHT;
      continue;
    }

    if (trimmed.length === 0) {
      currentY -= LINE_HEIGHT;
      if (currentY < MARGIN_BOTTOM) flushPage();
      continue;
    }

    let x = 108; // 1.5"
    let font = '/F1';
    let maxChars = 60; // 6.0" content width
    let type = 'ACTION';

    if (/^(INT\.|EXT\.|INT\/EXT\.|I\/E\.)/i.test(trimmed)) {
      font = '/F2';
      type = 'SCENE';
    } else if (/(TO:|FADE IN:|FADE OUT\.|CUT:)$/i.test(trimmed) && trimmed === trimmed.toUpperCase()) {
      x = Math.max(108, 540 - (trimmed.length * CHAR_WIDTH)); // Right aligned to 7.5"
      type = 'TRANSITION';
    } else if (trimmed === trimmed.toUpperCase() && trimmed.length < 35 && /[A-Z]/.test(trimmed) && !line.startsWith('  ')) {
      x = 252; // 3.5"
      maxChars = 35;
      type = 'CHARACTER';
    } else if (/^\(.*\)$/.test(trimmed)) {
      x = 216; // 3.0"
      maxChars = 25; // 5.5" max right = 2.5" width
      type = 'PARENTHETICAL';
    } else if (line.startsWith('  ')) {
      x = 180; // 2.5"
      maxChars = 30; // 5.5" max right = 3.0" width
      type = 'DIALOGUE';
    }

    // Orphan control
    if (type === 'CHARACTER' && currentY < MARGIN_BOTTOM + (3 * LINE_HEIGHT)) {
      flushPage();
    } else if (type === 'PARENTHETICAL' && currentY < MARGIN_BOTTOM + (2 * LINE_HEIGHT)) {
      flushPage();
    }

    const wrapped = wrapText(trimmed, maxChars);
    wrapped.forEach(wLine => {
      if (currentY < MARGIN_BOTTOM) flushPage();
      currentPageStream.push({ font, fontSize: 12, x, y: currentY, text: escapePDF(wLine) });
      currentY -= LINE_HEIGHT;
    });
  }

  if (currentPageStream.length > 0) {
    flushPage();
  }

  // Construct PDF Objects
  let pdfString = '%PDF-1.4\n';
  const offsets = [0];

  const addObject = (body) => {
    offsets.push(Buffer.byteLength(pdfString, 'utf8'));
    pdfString += body + '\n';
  };

  // Obj 1: Catalog
  addObject('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj');

  // Obj 2: Pages
  const pageObjIds = pages.map((_, idx) => `${5 + idx * 2} 0 R`).join(' ');
  addObject(`2 0 obj\n<< /Type /Pages /Kids [ ${pageObjIds} ] /Count ${pages.length} >>\nendobj`);

  // Obj 3: Font Courier
  addObject('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj');

  // Obj 4: Font Courier-Bold
  addObject('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj');

  // Page objects and content streams starting from obj 5
  pages.forEach((pageContent, idx) => {
    const pageObjId = 5 + idx * 2;
    const contentObjId = pageObjId + 1;

    let streamText = 'BT\n';
    pageContent.forEach((item) => {
      streamText += `${item.font} ${item.fontSize || 10} Tf\n${item.x} ${item.y} Td\n(${item.text}) Tj\n-${item.x} -${item.y} Td\n`;
    });
    streamText += 'ET';

    const streamLength = Buffer.byteLength(streamText, 'utf8');

    // Add Page Obj
    offsets.push(Buffer.byteLength(pdfString, 'utf8'));
    pdfString += `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`;

    // Add Content Stream Obj
    offsets.push(Buffer.byteLength(pdfString, 'utf8'));
    pdfString += `${contentObjId} 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamText}\nendstream\nendobj\n`;
  });

  // xref Table
  const xrefStart = Buffer.byteLength(pdfString, 'utf8');
  const totalObjs = 5 + pages.length * 2;
  pdfString += `xref\n0 ${totalObjs}\n0000000000 65535 f \n`;

  for (let i = 1; i < totalObjs; i++) {
    const off = offsets[i] || 0;
    pdfString += `${String(off).padStart(10, '0')} 00000 n \n`;
  }

  // Trailer
  pdfString += `trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdfString, 'binary');
}

// POST /api/export/txt
export const exportTXT = async (req, res, next) => {
  try {
    const projectId = req.body?.projectId || req.query?.projectId;
    let title = 'Script_Engine_Screenplay';
    let content = '';
    let titlePage = null;

    if (getDBStatus()) {
      const proj = await Project.findById(projectId);
      if (proj) {
        title = proj.title.replace(/\s+/g, '_');
        titlePage = proj.titlePage;
      }
      const script = await Script.findOne({ projectId });
      if (script) content = script.content;
    } else {
      const proj = memoryStore.projects.find((p) => p._id.toString() === (projectId || '').toString());
      if (proj) {
        title = proj.title.replace(/\s+/g, '_');
        titlePage = proj.titlePage;
      }
      const script = memoryStore.scripts.find((s) => s.projectId.toString() === (projectId || '').toString());
      if (script) content = script.content;
    }

    let outputText = '';
    if (titlePage && titlePage.enabled !== false) {
      outputText += `                    ${(titlePage.title || title).toUpperCase()}\n\n\n`;
      const writtenByText = titlePage.writtenBy ?? 'written by';
      if (writtenByText) outputText += `                     ${writtenByText}\n\n`;
      const authorText = titlePage.author ?? '';
      if (authorText) outputText += `                       ${authorText}\n\n\n\n`;
      if (titlePage.address) outputText += `${titlePage.address}\n`;
      if (titlePage.phone) outputText += `${titlePage.phone}\n`;
      if (titlePage.email) outputText += `${titlePage.email}\n`;
      outputText += `\n============================================================\n\n`;
    }

    outputText += content || `TITLE: ${title}\n\nINT. LOCATION - DAY\n\nNo script content written yet.`;

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${title}.txt"`);
    return res.send(outputText);
  } catch (error) {
    next(error);
  }
};

// POST & GET /api/export/pdf
export const exportPDF = async (req, res, next) => {
  try {
    const projectId = req.body?.projectId || req.query?.projectId || req.params?.projectId;
    let title = 'Script_Engine_Screenplay';
    let content = '';
    let titlePage = null;

    if (getDBStatus()) {
      const proj = await Project.findById(projectId);
      if (proj) {
        title = proj.title.replace(/\s+/g, '_');
        titlePage = proj.titlePage;
      }
      const script = await Script.findOne({ projectId });
      if (script) content = script.content;
    } else {
      const proj = memoryStore.projects.find((p) => p._id.toString() === (projectId || '').toString());
      if (proj) {
        title = proj.title.replace(/\s+/g, '_');
        titlePage = proj.titlePage;
      }
      const script = memoryStore.scripts.find((s) => s.projectId.toString() === (projectId || '').toString());
      if (script) content = script.content;
    }

    const pdfBuffer = generateScreenplayPDFBuffer({ title, content, titlePage });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${title}.pdf"`);
    return res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

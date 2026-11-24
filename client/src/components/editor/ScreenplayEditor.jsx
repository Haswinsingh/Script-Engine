import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { TitlePage } from './TitlePage';
import { FormatToolsSidebar, TOOLS } from './FormatToolsSidebar';
import { ImageInsertModal } from './ImageInsertModal';
import { ScreenplayImageBlock } from './ScreenplayImageBlock';
import { uploadProjectFile } from '../../services/fileService';
import { api } from '../../services/api';
import './inline-image.css';
import { ZoomIn, ZoomOut, Maximize, Minimize, Download, ChevronDown, Plus, FileText, Info, X, ImagePlus, AlertTriangle } from 'lucide-react';

// Helper: Normalize tool types
const normalizeType = (type) => {
  if (!type) return 'action';
  if (type === 'heading') return 'scene';
  return type;
};

// Helper: Extract natural image dimensions and aspect ratio from a File/Blob
const extractImageDimensions = (file) => {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        const naturalWidth = img.naturalWidth || 800;
        const naturalHeight = img.naturalHeight || 600;
        const aspectRatio = Number((naturalWidth / Math.max(1, naturalHeight)).toFixed(3));
        URL.revokeObjectURL(objectUrl);
        resolve({ naturalWidth, naturalHeight, aspectRatio });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ naturalWidth: 800, naturalHeight: 600, aspectRatio: 1.333 });
      };
      img.src = objectUrl;
    } catch (e) {
      resolve({ naturalWidth: 800, naturalHeight: 600, aspectRatio: 1.333 });
    }
  });
};

// Create a unique block object
const createBlock = (type = 'action', text = '', extra = {}) => ({
  id: extra.id || ('blk_' + Math.random().toString(36).substr(2, 9)),
  type: normalizeType(type),
  text,
  isPageBreak: !!extra.isPageBreak,
  leftChar: extra.leftChar || '',
  leftDialogue: extra.leftDialogue || '',
  rightChar: extra.rightChar || '',
  rightDialogue: extra.rightDialogue || '',
  fileId: extra.fileId || '',
  url: extra.url || '',
  caption: extra.caption || '',
  description: extra.description || '',
  category: extra.category || 'Scene References',
  alignment: extra.alignment || 'center',
  width: extra.width !== undefined ? Number(extra.width) : 70,
  height: extra.height !== undefined ? Number(extra.height) : undefined,
  aspectRatio: extra.aspectRatio !== undefined ? Number(extra.aspectRatio) : undefined,
  naturalWidth: extra.naturalWidth !== undefined ? Number(extra.naturalWidth) : undefined,
  naturalHeight: extra.naturalHeight !== undefined ? Number(extra.naturalHeight) : undefined,
  wrapMode: extra.wrapMode || 'inline',
  rotation: extra.rotation !== undefined ? Number(extra.rotation) : 0,
  cropAspect: extra.cropAspect || 'original',
  isUploading: !!extra.isUploading,
  uploadError: !!extra.uploadError
});

// Parser: Converts raw screenplay text into structured blocks
export const parseTextToBlocks = (rawText) => {
  if (!rawText || !rawText.trim()) {
    return [
      createBlock('scene', 'INT. ARC STUDIO HQ - DAY'),
      createBlock('action', 'TOBI (30s, brown hair) types furiously at his computer. Victoria (31, glasses) bends over his shoulder. He notices her, jumps.'),
      createBlock('character', 'TOBI'),
      createBlock('dialogue', "Oh hi, Victoria! I didn't see you there. I'm working on an introduction script. I started with our scene location and some action."),
      createBlock('action', 'Victoria smiles and points to the screen.'),
      createBlock('character', 'VICTORIA'),
      createBlock('dialogue', "Looks good so far. We're at Arc Studio Headquarters and it's day so this is an interior scene. Interior is abbreviated to INT, and begins the location slug line."),
      createBlock('action', 'Tobi types an action line underneath the dialogue.'),
      createBlock('character', 'TOBI'),
      createBlock('dialogue', "Let's change the scene."),
      createBlock('action', 'Tobi gets up from his desk. He and Victoria walk over to the door.'),
      createBlock('scene', 'EXT. PARK - DAY'),
      createBlock('action', 'Tobi and Victoria walk past a fountain. Victoria puts on her sunglasses.'),
      createBlock('character', 'VICTORIA'),
      createBlock('dialogue', "Now we're outside, so our scene changes. For exterior scenes, the location slug begins with EXT."),
      createBlock('character', 'TOBI'),
      createBlock('dialogue', 'Scene, action, character, and dialogue are the four main elements to get you started. Arc will usually select the one that is right at the moment.'),
      createBlock('character', 'VICTORIA'),
      createBlock('dialogue', 'You can use the Format Tools on the right to change the element formatting at any time.'),
      createBlock('action', 'Victoria points to the format tools sidebar.'),
      createBlock('character', 'TOBI')
    ];
  }

  const lines = rawText.split('\n');
  const blocks = [];
  let lastLineWasEmpty = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      lastLineWasEmpty = true;
      continue;
    }

    // Detect Page Break Marker
    if (trimmed.includes('=== PAGE BREAK ===') || trimmed.includes('[PAGE BREAK]')) {
      blocks.push(createBlock('scene', '', { isPageBreak: true }));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Dual Dialogue marker
    if (trimmed.toUpperCase().includes('[DUAL DIALOGUE]')) {
      blocks.push(createBlock('dual'));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Inline Image Block
    if (trimmed.includes('[[INLINE_IMAGE:')) {
      const match = trimmed.match(/\[\[INLINE_IMAGE:(\{.*?\})\]\]/);
      if (match) {
        try {
          const imgData = JSON.parse(match[1]);
          blocks.push(createBlock('image', '', imgData));
          lastLineWasEmpty = false;
          continue;
        } catch (e) {}
      }
    }

    // Detect Legacy [CONCEPT IMAGE: ...]
    if (/^\[CONCEPT IMAGE:\s*(.*)\]/i.test(trimmed)) {
      const match = trimmed.match(/^\[CONCEPT IMAGE:\s*(.*)\]/i);
      const urlOrCap = match ? match[1].trim() : '';
      const isUrl = urlOrCap.startsWith('http') || urlOrCap.startsWith('/') || urlOrCap.startsWith('data:');
      blocks.push(createBlock('image', '', {
        url: isUrl ? urlOrCap : '',
        caption: isUrl ? 'Concept Reference' : urlOrCap,
        category: 'Scene References'
      }));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Scene Heading (INT., EXT., INT./EXT., EXT./INT., I/E.)
    if (/^(INT\.|EXT\.|INT\/EXT\.|EXT\/INT\.|I\/E\.)/i.test(trimmed)) {
      blocks.push(createBlock('scene', trimmed.toUpperCase()));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Act Headings
    if (/^(ACT\s+[I|V|X\d]+)/i.test(trimmed)) {
      blocks.push(createBlock('new_act', trimmed.toUpperCase()));
      lastLineWasEmpty = false;
      continue;
    }
    if (/^(END OF ACT)/i.test(trimmed)) {
      blocks.push(createBlock('end_act', trimmed.toUpperCase()));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Transitions (CUT TO:, FADE IN:, FADE OUT., DISSOLVE TO:, SMASH CUT TO:)
    if (/^(CUT TO:|FADE IN:|FADE OUT\.|DISSOLVE TO:|SMASH CUT TO:|MATCH CUT TO:)/i.test(trimmed)) {
      blocks.push(createBlock('transition', trimmed.toUpperCase()));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Parenthetical
    if (/^\(.*\)$/.test(trimmed)) {
      blocks.push(createBlock('parenthetical', trimmed));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Character Name (Standalone uppercase line, e.g. TOBI, VICTORIA)
    const isUppercase = trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed);
    const isShortName = trimmed.length < 35 && !/[.?!,;:]/.test(trimmed);

    if (isUppercase && isShortName) {
      blocks.push(createBlock('character', trimmed));
      lastLineWasEmpty = false;
      continue;
    }

    // Detect Dialogue vs Action based on preceding element
    const prevBlock = blocks[blocks.length - 1];
    if (prevBlock && (prevBlock.type === 'character' || prevBlock.type === 'parenthetical')) {
      blocks.push(createBlock('dialogue', trimmed));
      lastLineWasEmpty = false;
      continue;
    }

    // Default to Action
    // Multi-line support: Append to previous Action/Text if no blank line separates them
    if (!lastLineWasEmpty && prevBlock && (prevBlock.type === 'action' || prevBlock.type === 'text')) {
      prevBlock.text += '\n' + trimmed;
    } else {
      blocks.push(createBlock('action', trimmed));
    }
    
    lastLineWasEmpty = false;
  }

  return blocks.length > 0 ? blocks : [createBlock('action', rawText)];
};

// Serializer: Converts blocks back into plain text string
export const serializeBlocksToText = (blocks) => {
  return blocks
    .map((b) => {
      let prefix = b.isPageBreak ? '=== PAGE BREAK ===\n\n' : '';
      if (b.type === 'dual') {
        return prefix + `[DUAL DIALOGUE]\n${b.leftChar || ''}\n${b.leftDialogue || ''}\n\n${b.rightChar || ''}\n${b.rightDialogue || ''}`;
      }
      if (b.type === 'image') {
        const payload = {
          id: b.id,
          fileId: b.fileId || '',
          url: b.url || '',
          caption: b.caption || '',
          description: b.description || '',
          category: b.category || 'Scene References',
          alignment: b.alignment || 'center',
          width: b.width !== undefined ? Number(b.width) : 70,
          height: b.height !== undefined ? Number(b.height) : undefined,
          aspectRatio: b.aspectRatio !== undefined ? Number(b.aspectRatio) : undefined,
          naturalWidth: b.naturalWidth !== undefined ? Number(b.naturalWidth) : undefined,
          naturalHeight: b.naturalHeight !== undefined ? Number(b.naturalHeight) : undefined,
          wrapMode: b.wrapMode || 'inline',
          rotation: b.rotation !== undefined ? Number(b.rotation) : 0,
          cropAspect: b.cropAspect || 'original'
        };
        return prefix + `[[INLINE_IMAGE:${JSON.stringify(payload)}]]`;
      }
      return prefix + (b.text || '');
    })
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

// Contextual Formatting Hints Dictionary with Exact Semantic Colors
const HINTS = {
  scene: { title: 'Scene Heading', desc: 'INT. / EXT. / INT./EXT. - LOCATION - TIME', color: '#6A31DE' },
  action: { title: 'Action', desc: 'Describe what the audience can see or hear.', color: '#FFFFFF' },
  character: { title: 'Character Name', desc: 'Type character name in UPPERCASE.', color: '#2ED8FD' },
  parenthetical: { title: 'Parenthetical', desc: 'Example: (whispering)', color: '#94A3B8' },
  dialogue: { title: 'Dialogue', desc: "Write the character's spoken words...", color: '#329EF2' },
  transition: { title: 'Transition', desc: 'CUT TO: / FADE IN: / FADE OUT. / DISSOLVE TO:', color: '#6A31DE' },
  shot: { title: 'Shot', desc: 'CLOSE ON: / WIDE SHOT: / POV: / ANGLE ON:', color: '#FFFFFF' },
  text: { title: 'Text', desc: 'Custom screenplay text or production notes.', color: '#FFFFFF' },
  note: { title: 'Script Note', desc: 'Private writer note [[NOTE: ...]]', color: '#FBBF24' },
  outline: { title: 'Outline Beat', desc: 'Scene outline or story beat summary.', color: '#A78BFA' },
  new_act: { title: 'New Act', desc: 'ACT I / ACT II heading.', color: '#6A31DE' },
  end_act: { title: 'End Act', desc: 'END OF ACT I marker.', color: '#94A3B8' },
  lyrics: { title: 'Lyrics', desc: 'Song lyrics with ♪ music indicator.', color: '#F0ABFC' },
  image: { title: 'Image Block', desc: 'Visual concept or media note.', color: '#2ED8FD' },
  sequence: { title: 'Sequence', desc: 'SEQUENCE 1 - MONTAGE divider.', color: '#6A31DE' },
  dual: { title: 'Dual Dialogue', desc: 'Side-by-side simultaneous character speech.', color: '#2ED8FD' }
};


const beginnerColors = {
  sceneHeading: '#6A31DE',
  action: '#FFFFFF',
  character: '#2ED8FD',
  dialogue: '#329EF2',
  parenthetical: '#94A3B8',
  transition: '#A855F7',
};

const getElementStyle = (elementType, editorMode) => {
  if (editorMode === 'professional') return '#000000';
  let key = elementType;
  if (key === 'scene') key = 'sceneHeading';
  return beginnerColors[key] || '#FFFFFF';
};

export const ScreenplayEditor = ({
  content,
  onChange,
  projectTitle,
  titlePage,
  onTitlePageChange,
  saveStatus,
  onExport,
  editorMode,
  projectId,
  onOpenFilesDrawer
}) => {
  const [blocks, setBlocks] = useState(() => parseTextToBlocks(content));
  const [activeBlockId, setActiveBlockId] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isShortcutsClosing, setIsShortcutsClosing] = useState(false);

  // Image Insertion & Reference State
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [replacingBlockId, setReplacingBlockId] = useState(null);
  const [selectedImageBlockId, setSelectedImageBlockId] = useState(null);

  // Drag & Drop Image Insertion State
  const [isDraggingOverEditor, setIsDraggingOverEditor] = useState(false);
  const [dropTarget, setDropTarget] = useState(null); // { index: number, blockId: string | null, position: 'before' | 'after', pageNumber: number }
  const [uploadToast, setUploadToast] = useState(null); // { text: string, type: 'error' | 'warning' | 'success' }
  const dragDepthRef = useRef(0);
  const autoScrollRafRef = useRef(null);

  const handleCloseShortcuts = () => {
    setIsShortcutsClosing(true);
    setTimeout(() => {
      setShowShortcuts(false);
      setIsShortcutsClosing(false);
    }, 300);
  };

  const [writingSeconds, setWritingSeconds] = useState(0);
  const [thinkingSeconds, setThinkingSeconds] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  // Autocomplete Popup State
  const [autocomplete, setAutocomplete] = useState({
    open: false,
    type: '',
    options: [],
    activeIndex: 0,
    blockId: null
  });

  const editorContainerRef = useRef(null);
  const scrollAreaRef = useRef(null);
  const pagesContainerRef = useRef(null);
  const [unscaledHeight, setUnscaledHeight] = useState(0);
  const lastTypingTimeRef = useRef(Date.now());
  const inputRefs = useRef({});
  const isInternalUpdate = useRef(false);

  // Undo / Redo State
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const lastHistoryPushTime = useRef(0);

  // Measure true unscaled pixel height of screenplay pages container
  useEffect(() => {
    if (!pagesContainerRef.current) return;
    const updateHeight = () => {
      if (pagesContainerRef.current) {
        setUnscaledHeight(pagesContainerRef.current.offsetHeight);
      }
    };
    updateHeight();
    const ro = new ResizeObserver(() => {
      updateHeight();
    });
    ro.observe(pagesContainerRef.current);
    return () => ro.disconnect();
  }, [blocks, titlePage]);

  // Keep blocks updated if external content prop changes
  useEffect(() => {
    if (!isInternalUpdate.current) {
      const currentSerialized = serializeBlocksToText(blocks);
      if (content && content !== currentSerialized) {
        const parsed = parseTextToBlocks(content);
        setBlocks(parsed);
        historyRef.current = [parsed];
        historyIndexRef.current = 0;
      }
    }
    isInternalUpdate.current = false;
  }, [content]);

  // Set initial active block and initialize history
  useEffect(() => {
    if (blocks.length > 0 && !activeBlockId) {
      setActiveBlockId(blocks[0].id);
    }
    if (historyRef.current.length === 0 && blocks.length > 0) {
      historyRef.current = [blocks];
      historyIndexRef.current = 0;
    }
  }, [blocks, activeBlockId]);

  // Live Timer for Writing vs Thinking Time
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const elapsedSinceLastTyping = now - lastTypingTimeRef.current;
      if (elapsedSinceLastTyping < 4000) {
        setWritingSeconds((prev) => prev + 1);
      } else {
        setThinkingSeconds((prev) => prev + 1);
        setIsTyping(false);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync back to parent onChange and push to undo history
  const updateBlocksAndEmit = useCallback((newBlocks, isStructuralChange = false) => {
    setBlocks(newBlocks);
    isInternalUpdate.current = true;
    const serialized = serializeBlocksToText(newBlocks);
    onChange(serialized);

    const now = Date.now();
    const shouldPush = isStructuralChange || (now - lastHistoryPushTime.current > 1000);

    if (shouldPush) {
      const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      newHistory.push(newBlocks);
      if (newHistory.length > 50) newHistory.shift();
      historyRef.current = newHistory;
      historyIndexRef.current = newHistory.length - 1;
      lastHistoryPushTime.current = now;
    } else {
      if (historyIndexRef.current >= 0) {
        historyRef.current[historyIndexRef.current] = newBlocks;
      }
    }
  }, [onChange]);

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      const prevBlocks = historyRef.current[historyIndexRef.current];
      setBlocks(prevBlocks);
      isInternalUpdate.current = true;
      onChange(serializeBlocksToText(prevBlocks));
      // Focus on active block if possible
      setTimeout(() => {
        const firstId = prevBlocks[0]?.id;
        if (firstId) setActiveBlockId(firstId);
      }, 50);
    }
  }, [onChange]);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      const nextBlocks = historyRef.current[historyIndexRef.current];
      setBlocks(nextBlocks);
      isInternalUpdate.current = true;
      onChange(serializeBlocksToText(nextBlocks));
      setTimeout(() => {
        const firstId = nextBlocks[0]?.id;
        if (firstId) setActiveBlockId(firstId);
      }, 50);
    }
  }, [onChange]);

  // Keyboard scrolling navigation for editor canvas
  const handleEditorScrollKeyDown = useCallback((e) => {
    const isEditing = e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT');
    if (isEditing) {
      if (e.key === 'PageDown' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        scrollAreaRef.current?.scrollBy({ top: 800, behavior: 'smooth' });
      } else if (e.key === 'PageUp' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        scrollAreaRef.current?.scrollBy({ top: -800, behavior: 'smooth' });
      }
      return;
    }
    if (e.key === 'PageDown') {
      e.preventDefault();
      scrollAreaRef.current?.scrollBy({ top: 800, behavior: 'smooth' });
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      scrollAreaRef.current?.scrollBy({ top: -800, behavior: 'smooth' });
    } else if (e.key === 'Home') {
      e.preventDefault();
      scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      e.preventDefault();
      scrollAreaRef.current?.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, []);

  // Paginate blocks into multi-page array
  const paginatedPages = useMemo(() => {
    const pages = [];
    let currentPage = [];
    let currentWeight = 0;
    const MAX_PAGE_WEIGHT = 54; // Standard 54 screenplay lines per 11-inch page

    blocks.forEach((block) => {
      if (block.isPageBreak) {
        if (currentPage.length > 0) {
          pages.push(currentPage);
          currentPage = [];
          currentWeight = 0;
        }
      }

      let blockWeight = 1;
      if (block.type === 'image') {
        if (block.wrapMode === 'behind' || block.wrapMode === 'front') {
          blockWeight = 0;
        } else {
          // Printable area width is 6.25in (~600px). Standard screenplay line height is ~16.5px (54 lines/page)
          const widthPercent = Math.min(100, Math.max(20, block.width !== undefined ? Number(block.width) : 70));
          const renderedWidthPx = (widthPercent / 100) * 600;
          let ar = Number(block.aspectRatio) || 1.777;
          if (block.rotation === 90 || block.rotation === 270) {
            ar = 1 / Math.max(0.01, ar);
          }
          let renderedHeightPx = block.height ? Number(block.height) : (renderedWidthPx / ar);
          renderedHeightPx = Math.min(540, Math.max(60, renderedHeightPx));
          const imageLines = Math.ceil(renderedHeightPx / 16.5);
          const captionLines = (block.caption ? 1 : 0) + (block.description ? 1 : 0);
          blockWeight = Math.min(48, imageLines + captionLines + 1);
        }
      } else {
        // Accurately count wrapped lines and hard newlines
        const rawText = block.text || '';
        const explicitLines = rawText.split('\n').reduce((acc, line) => {
          return acc + Math.max(1, Math.ceil(line.length / 60));
        }, 0);
        const textLines = Math.max(1, explicitLines);

        let spacingWeight = 1;
        if (block.type === 'scene') spacingWeight = 2;
        else if (block.type === 'character') spacingWeight = 1;
        else if (block.type === 'transition') spacingWeight = 2;
        else if (block.type === 'parenthetical') spacingWeight = 0;

        blockWeight = textLines + spacingWeight;
      }

      if (currentWeight + blockWeight > MAX_PAGE_WEIGHT && currentPage.length > 0) {
        pages.push(currentPage);
        currentPage = [block];
        currentWeight = blockWeight;
      } else {
        currentPage.push(block);
        currentWeight += blockWeight;
      }
    });

    if (currentPage.length > 0) {
      pages.push(currentPage);
    }

    return pages.length > 0 ? pages : [[createBlock('action', '')]];
  }, [blocks]);

  // Extract character names
  const existingCharacters = useMemo(() => {
    const names = new Set();
    blocks.forEach((b) => {
      if (b.type === 'character' && b.text.trim()) {
        names.add(b.text.trim().toUpperCase());
      }
    });
    return Array.from(names);
  }, [blocks]);

  // Find active block & page
  const activeBlockIndex = blocks.findIndex((b) => b.id === activeBlockId);
  const activeBlock = activeBlockIndex !== -1 ? blocks[activeBlockIndex] : blocks[0];
  const activeElementType = activeBlock ? activeBlock.type : 'action';

  // Determine active page index for status bar
  const activePageIndex = useMemo(() => {
    if (!activeBlockId || paginatedPages.length === 0) return 0;
    for (let pIdx = 0; pIdx < paginatedPages.length; pIdx++) {
      if (paginatedPages[pIdx].some((b) => b.id === activeBlockId)) {
        return pIdx;
      }
    }
    return 0;
  }, [activeBlockId, paginatedPages]);

  // Active Contextual Hint
  const currentHint = HINTS[activeElementType] || HINTS.action;  // Handler: Add a New Screenplay Page
  const handleAddNewPage = useCallback(() => {
    const newBlock = createBlock('scene', '', { isPageBreak: true });
    const newBlocks = [...blocks, newBlock];
    updateBlocksAndEmit(newBlocks, true);
    setActiveBlockId(newBlock.id);

    // Auto-scroll to bottom of editor container
    setTimeout(() => {
      if (inputRefs.current[newBlock.id]) {
        inputRefs.current[newBlock.id].focus();
      }
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
          top: scrollAreaRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
    }, 100);
  }, [blocks, updateBlocksAndEmit]);

  // Handle format tool click
  const handleSelectTool = useCallback((toolId) => {
    if (toolId === 'image') {
      setIsImageModalOpen(true);
      return;
    }
    const targetType = normalizeType(toolId);
    
    if (activeBlockIndex === -1) {
      // Create new block if none selected
      const newBlock = createBlock(targetType, '');
      const newBlocks = [...blocks, newBlock];
      updateBlocksAndEmit(newBlocks, true);
      setActiveBlockId(newBlock.id);
      setTimeout(() => inputRefs.current[newBlock.id]?.focus(), 50);
      return;
    }

    const newBlocks = [...blocks];
    const target = { ...newBlocks[activeBlockIndex], type: targetType };

    if (target.text && target.text.trim()) {
      if (targetType === 'scene' || targetType === 'character' || targetType === 'transition' || targetType === 'shot') {
        target.text = target.text.toUpperCase();
      }
    }

    newBlocks[activeBlockIndex] = target;
    updateBlocksAndEmit(newBlocks, true);

    setTimeout(() => {
      const el = inputRefs.current[target.id];
      if (el) el.focus();
    }, 50);
  }, [activeBlockIndex, blocks, updateBlocksAndEmit]);

  // Insert image at cursor position (or replace existing block)
  const handleInsertImage = useCallback((imageData) => {
    const newImageBlock = createBlock('image', '', {
      fileId: imageData.fileId,
      url: imageData.url,
      caption: imageData.caption || '',
      description: imageData.description || '',
      category: imageData.category || 'Scene References',
      alignment: imageData.alignment || 'center',
      width: imageData.width !== undefined ? imageData.width : 70,
      height: imageData.height,
      aspectRatio: imageData.aspectRatio,
      naturalWidth: imageData.naturalWidth,
      naturalHeight: imageData.naturalHeight,
      wrapMode: imageData.wrapMode || 'inline',
      rotation: imageData.rotation || 0,
      cropAspect: imageData.cropAspect || 'original'
    });

    if (replacingBlockId) {
      const newBlocks = blocks.map((b) => (b.id === replacingBlockId ? newImageBlock : b));
      updateBlocksAndEmit(newBlocks, true);
      setActiveBlockId(newImageBlock.id);
      setSelectedImageBlockId(newImageBlock.id);
      setReplacingBlockId(null);
      return;
    }

    const newBlocks = [...blocks];
    if (activeBlockIndex !== -1) {
      newBlocks.splice(activeBlockIndex + 1, 0, newImageBlock);
    } else {
      newBlocks.push(newImageBlock);
    }

    updateBlocksAndEmit(newBlocks, true);
    setActiveBlockId(newImageBlock.id);
    setSelectedImageBlockId(newImageBlock.id);
  }, [activeBlockIndex, blocks, replacingBlockId, updateBlocksAndEmit]);

  // Insert image at explicit block index (e.g. from Drag & Drop)
  const handleInsertImageAt = useCallback((imageData, targetIndex) => {
    const newImageBlock = createBlock('image', '', {
      fileId: imageData.fileId,
      url: imageData.url,
      caption: imageData.caption || '',
      description: imageData.description || '',
      category: imageData.category || 'Scene References',
      alignment: imageData.alignment || 'center',
      width: imageData.width !== undefined ? imageData.width : 70,
      height: imageData.height,
      aspectRatio: imageData.aspectRatio,
      naturalWidth: imageData.naturalWidth,
      naturalHeight: imageData.naturalHeight,
      wrapMode: imageData.wrapMode || 'inline',
      rotation: imageData.rotation || 0,
      cropAspect: imageData.cropAspect || 'original'
    });

    const newBlocks = [...blocks];
    const insertAt = Math.max(0, Math.min(newBlocks.length, targetIndex));
    newBlocks.splice(insertAt, 0, newImageBlock);
    updateBlocksAndEmit(newBlocks, true);
    setActiveBlockId(newImageBlock.id);
    setSelectedImageBlockId(newImageBlock.id);
  }, [blocks, updateBlocksAndEmit]);

  // Update image block properties (width, alignment, caption, description)
  const handleUpdateImageBlock = useCallback((blockId, updates) => {
    const newBlocks = blocks.map((b) => (b.id === blockId ? { ...b, ...updates } : b));
    updateBlocksAndEmit(newBlocks, true);
  }, [blocks, updateBlocksAndEmit]);

  // Delete image from document (keeps original file in Project Files)
  const handleDeleteImageBlock = useCallback((blockId) => {
    const newBlocks = blocks.filter((b) => b.id !== blockId);
    updateBlocksAndEmit(newBlocks, true);
    setSelectedImageBlockId(null);
  }, [blocks, updateBlocksAndEmit]);

  // Reorder image block up/down
  const handleMoveImageBlock = useCallback((blockId, direction) => {
    const idx = blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;

    const newBlocks = [...blocks];
    const temp = newBlocks[idx];
    newBlocks[idx] = newBlocks[targetIdx];
    newBlocks[targetIdx] = temp;

    updateBlocksAndEmit(newBlocks, true);
    setActiveBlockId(blockId);
  }, [blocks, updateBlocksAndEmit]);

  // Replace image trigger
  const handleReplaceImage = useCallback((blockId) => {
    setReplacingBlockId(blockId);
    setIsImageModalOpen(true);
  }, []);

  // Auto-scroll while dragging near viewport / container edges
  const handleAutoScroll = useCallback((clientY) => {
    if (autoScrollRafRef.current) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }

    const scrollContainer = scrollAreaRef.current || window;
    const isWindow = scrollContainer === window;
    const viewportHeight = isWindow ? window.innerHeight : scrollContainer.clientHeight;
    const threshold = 90;

    let scrollSpeed = 0;
    if (clientY < threshold) {
      scrollSpeed = -Math.round(((threshold - clientY) / threshold) * 22);
    } else if (clientY > viewportHeight - threshold) {
      scrollSpeed = Math.round(((clientY - (viewportHeight - threshold)) / threshold) * 22);
    }

    if (scrollSpeed !== 0) {
      const scrollStep = () => {
        if (isWindow) {
          window.scrollBy({ top: scrollSpeed, behavior: 'auto' });
        } else {
          scrollContainer.scrollTop += scrollSpeed;
        }
      };
      autoScrollRafRef.current = requestAnimationFrame(scrollStep);
    }
  }, []);

  const stopAutoScroll = useCallback(() => {
    if (autoScrollRafRef.current) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }
  }, []);

  // Prevent default browser file-opening navigation when dropping a file outside valid drop targets
  useEffect(() => {
    const handleWindowDragOver = (e) => {
      e.preventDefault();
    };
    const handleWindowDrop = (e) => {
      e.preventDefault();
      setIsDraggingOverEditor(false);
      setDropTarget(null);
      dragDepthRef.current = 0;
      stopAutoScroll();
    };

    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('drop', handleWindowDrop);
    return () => {
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, [stopAutoScroll]);

  // Drag-and-drop boundary and indicator handlers
  const handleEditorDragEnter = useCallback((e) => {
    e.preventDefault();
    dragDepthRef.current += 1;
    if (dragDepthRef.current === 1) {
      setIsDraggingOverEditor(true);
    }
  }, []);

  const handleEditorDragLeave = useCallback((e) => {
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDraggingOverEditor(false);
      setDropTarget(null);
      stopAutoScroll();
    }
  }, [stopAutoScroll]);

  const handleBlockDragOver = useCallback((e, blockId, globalIndex, pageNumber) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    handleAutoScroll(e.clientY);

    const rect = e.currentTarget.getBoundingClientRect();
    const isTopHalf = e.clientY < rect.top + rect.height / 2;
    const insertIndex = isTopHalf ? globalIndex : globalIndex + 1;

    setDropTarget({
      index: insertIndex,
      blockId,
      position: isTopHalf ? 'before' : 'after',
      pageNumber
    });
  }, [handleAutoScroll]);

  const handlePageEmptyDragOver = useCallback((e, pageBlocks, pageNumber) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    handleAutoScroll(e.clientY);

    if (!pageBlocks || pageBlocks.length === 0) {
      setDropTarget({ index: blocks.length, blockId: null, position: 'after', pageNumber });
      return;
    }

    // Inspect actual block drop zones on this page to find the block closest to e.clientY
    const pageEl = e.currentTarget;
    const blockEls = Array.from(pageEl.querySelectorAll('.screenplay-block-drop-zone[data-block-id]'));

    if (blockEls.length === 0) {
      const lastBlock = pageBlocks[pageBlocks.length - 1];
      const lastGlobalIdx = blocks.findIndex((b) => b.id === lastBlock.id);
      const insertIndex = lastGlobalIdx !== -1 ? lastGlobalIdx + 1 : blocks.length;

      setDropTarget({
        index: insertIndex,
        blockId: lastBlock.id,
        position: 'after',
        pageNumber
      });
      return;
    }

    // Find closest block element based on cursor Y coordinate
    let closestEl = null;
    let minDistance = Infinity;
    let isBefore = false;

    for (const el of blockEls) {
      const rect = el.getBoundingClientRect();
      const midY = rect.top + rect.height / 2;
      const dist = Math.abs(e.clientY - midY);

      if (dist < minDistance) {
        minDistance = dist;
        closestEl = el;
        isBefore = e.clientY < midY;
      }
    }

    if (closestEl) {
      const targetBlockId = closestEl.getAttribute('data-block-id');
      const targetGlobalIndexStr = closestEl.getAttribute('data-global-index');
      const targetGlobalIndex = targetGlobalIndexStr ? parseInt(targetGlobalIndexStr, 10) : -1;
      const safeGlobalIndex = targetGlobalIndex !== -1 ? targetGlobalIndex : blocks.findIndex((b) => b.id === targetBlockId);
      const insertIndex = isBefore ? safeGlobalIndex : safeGlobalIndex + 1;

      setDropTarget({
        index: insertIndex,
        blockId: targetBlockId,
        position: isBefore ? 'before' : 'after',
        pageNumber
      });
    }
  }, [blocks, handleAutoScroll]);

  // Handle Drag & Drop Drop Event (Files, Internal Blocks, Project Files)
  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    stopAutoScroll();
    dragDepthRef.current = 0;
    setIsDraggingOverEditor(false);

    const targetIndex = (dropTarget && typeof dropTarget.index === 'number')
      ? dropTarget.index
      : (activeBlockIndex !== -1 ? activeBlockIndex + 1 : blocks.length);

    setDropTarget(null);

    // 1. Internal re-ordering (dragging an existing screenplay image block)
    const rawJson = e.dataTransfer.getData('application/json');
    if (rawJson) {
      try {
        const parsed = JSON.parse(rawJson);
        if (parsed.type === 'se_internal_image_block' && parsed.blockId) {
          const oldIndex = blocks.findIndex((b) => b.id === parsed.blockId);
          if (oldIndex !== -1) {
            const newBlocks = [...blocks];
            const [movedBlock] = newBlocks.splice(oldIndex, 1);
            const destinationIndex = oldIndex < targetIndex ? targetIndex - 1 : targetIndex;
            const clampedIndex = Math.max(0, Math.min(newBlocks.length, destinationIndex));
            newBlocks.splice(clampedIndex, 0, movedBlock);
            updateBlocksAndEmit(newBlocks, true);
            setActiveBlockId(movedBlock.id);
            setSelectedImageBlockId(movedBlock.id);
            return;
          }
        }

        // 2. Project Files card drop (from Project Files drawer or Files page)
        if (parsed.type === 'se_project_file' && parsed.file) {
          const f = parsed.file;
          handleInsertImageAt({
            fileId: f.fileId || f._id,
            url: f.url,
            caption: f.caption || f.originalName,
            description: f.description || '',
            category: f.category || 'Scene References',
            alignment: 'center',
            width: 70
          }, targetIndex);
          return;
        }
      } catch (err) {
        console.warn('Drop JSON parse error:', err);
      }
    }

    // 3. External Files from Windows File Explorer / desktop / downloads
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length === 0) return;

    // Validate MIME types
    const validImages = files.filter((f) => f.type && f.type.startsWith('image/'));
    if (validImages.length === 0) {
      setUploadToast({
        text: 'Unsupported file type. Please drop PNG, JPG, WebP, or GIF images.',
        type: 'error'
      });
      setTimeout(() => setUploadToast(null), 4000);
      return;
    }

    if (validImages.length < files.length) {
      setUploadToast({
        text: `Skipped ${files.length - validImages.length} non-image file(s). Only images can be inserted.`,
        type: 'warning'
      });
      setTimeout(() => setUploadToast(null), 4000);
    }

    // Validate size (max 25MB)
    const MAX_SIZE = 25 * 1024 * 1024;
    const sizeValidImages = validImages.filter((f) => f.size <= MAX_SIZE);
    if (sizeValidImages.length < validImages.length) {
      setUploadToast({
        text: 'Some images exceed the 25MB limit and were skipped.',
        type: 'error'
      });
      setTimeout(() => setUploadToast(null), 4000);
    }

    if (sizeValidImages.length === 0) return;

    // Optimistic Insertion: Create blocks immediately with local blob previews
    const createdOptimistic = [];
    const pendingUploads = [];

    for (let i = 0; i < sizeValidImages.length; i++) {
      const file = sizeValidImages[i];
      const optimisticId = 'blk_' + Math.random().toString(36).substr(2, 9);
      const localUrl = URL.createObjectURL(file);
      const caption = file.name ? file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ') : 'Pasted Reference';

      const optimisticBlock = createBlock('image', '', {
        id: optimisticId,
        url: localUrl,
        fileId: '',
        caption,
        description: '',
        category: 'Scene References',
        alignment: 'center',
        width: 70,
        wrapMode: 'inline',
        rotation: 0,
        cropAspect: 'original',
        isUploading: true
      });

      createdOptimistic.push(optimisticBlock);
      pendingUploads.push({ file, blockId: optimisticId, localUrl, caption });
    }

    // Immediately insert optimistic blocks at exact targetIndex
    const insertAt = Math.max(0, Math.min(blocks.length, targetIndex));
    const newBlocks = [...blocks];
    newBlocks.splice(insertAt, 0, ...createdOptimistic);
    updateBlocksAndEmit(newBlocks, true);

    if (createdOptimistic.length > 0) {
      setActiveBlockId(createdOptimistic[0].id);
      setSelectedImageBlockId(createdOptimistic[0].id);
    }

    // Upload files asynchronously in background and update block state
    for (const item of pendingUploads) {
      (async () => {
        try {
          const dims = await extractImageDimensions(item.file);
          const uploaded = await uploadProjectFile(projectId || 'demo', {
            file: item.file,
            category: 'Scene References',
            caption: item.caption
          });

          setBlocks((currentBlocks) => {
            const updated = currentBlocks.map((b) => {
              if (b.id === item.blockId) {
                return {
                  ...b,
                  fileId: uploaded.fileId || uploaded._id,
                  url: uploaded.url,
                  naturalWidth: dims.naturalWidth,
                  naturalHeight: dims.naturalHeight,
                  aspectRatio: dims.aspectRatio,
                  isUploading: false,
                  uploadError: false
                };
              }
              return b;
            });
            updateBlocksAndEmit(updated, false);
            return updated;
          });
          URL.revokeObjectURL(item.localUrl);
        } catch (uploadErr) {
          console.error('Async upload failed for block:', item.blockId, uploadErr);
          setBlocks((currentBlocks) => {
            const updated = currentBlocks.map((b) => {
              if (b.id === item.blockId) {
                return {
                  ...b,
                  isUploading: false,
                  uploadError: true
                };
              }
              return b;
            });
            updateBlocksAndEmit(updated, false);
            return updated;
          });
          setUploadToast({
            text: 'Image upload failed. You can retry from the image card.',
            type: 'error'
          });
          setTimeout(() => setUploadToast(null), 4000);
        }
      })();
    }
  }, [blocks, dropTarget, activeBlockIndex, projectId, handleInsertImageAt, stopAutoScroll, updateBlocksAndEmit]);

  // Retry failed upload for an image block
  const handleRetryUpload = useCallback(async (blockId) => {
    const block = blocks.find((b) => b.id === blockId);
    if (!block) return;

    if (block.url && block.url.startsWith('blob:')) {
      try {
        setBlocks((currentBlocks) => {
          return currentBlocks.map((b) => (b.id === blockId ? { ...b, isUploading: true, uploadError: false } : b));
        });
        const res = await fetch(block.url);
        const blob = await res.blob();
        const file = new File([blob], (block.caption || 'image') + '.png', { type: blob.type || 'image/png' });
        const uploaded = await uploadProjectFile(projectId || 'demo', {
          file,
          category: block.category || 'Scene References',
          caption: block.caption
        });
        setBlocks((currentBlocks) => {
          const updated = currentBlocks.map((b) => {
            if (b.id === blockId) {
              return {
                ...b,
                fileId: uploaded.fileId || uploaded._id,
                url: uploaded.url,
                isUploading: false,
                uploadError: false
              };
            }
            return b;
          });
          updateBlocksAndEmit(updated, false);
          return updated;
        });
      } catch (err) {
        setBlocks((currentBlocks) => {
          return currentBlocks.map((b) => (b.id === blockId ? { ...b, isUploading: false, uploadError: true } : b));
        });
      }
    } else {
      handleReplaceImage(blockId);
    }
  }, [blocks, projectId, handleReplaceImage, updateBlocksAndEmit]);

  // Clipboard Paste Support (Ctrl+V with an image or intra-document image copy)
  useEffect(() => {
    const handleWindowPaste = async (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      // 1. Check for native clipboard image blob/file (e.g., screenshot or copied image file)
      let imageFile = null;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          imageFile = items[i].getAsFile();
          if (imageFile) break;
        }
      }

      if (imageFile) {
        e.preventDefault();
        try {
          const dims = await extractImageDimensions(imageFile);
          const uploaded = await uploadProjectFile(projectId || 'demo', {
            file: imageFile,
            category: 'Scene References',
            caption: imageFile.name && !imageFile.name.startsWith('image') ? imageFile.name.replace(/\.[^/.]+$/, '') : ''
          });
          handleInsertImage({
            fileId: uploaded.fileId || uploaded._id,
            url: uploaded.url,
            caption: uploaded.caption || '',
            description: uploaded.description || '',
            category: uploaded.category || 'Scene References',
            alignment: 'center',
            width: 70,
            naturalWidth: dims.naturalWidth,
            naturalHeight: dims.naturalHeight,
            aspectRatio: dims.aspectRatio,
            wrapMode: 'inline',
            rotation: 0,
            cropAspect: 'original'
          });
        } catch (err) {
          console.error('Failed to upload pasted image:', err);
        }
        return;
      }

      // 2. Intra-document copy/paste (Ctrl+C / Ctrl+V of an existing image block)
      const isInputActive = ['input', 'textarea'].includes(document.activeElement?.tagName?.toLowerCase());
      const textContent = e.clipboardData?.getData('text/plain');
      const copiedBlockJson = localStorage.getItem('se_clipboard_image_block');

      if (!isInputActive && !textContent && copiedBlockJson) {
        try {
          const copiedBlock = JSON.parse(copiedBlockJson);
          if (copiedBlock && copiedBlock.url) {
            e.preventDefault();
            handleInsertImage({
              fileId: copiedBlock.fileId,
              url: copiedBlock.url,
              caption: copiedBlock.caption || '',
              description: copiedBlock.description || '',
              category: copiedBlock.category || 'Scene References',
              alignment: copiedBlock.alignment || 'center',
              width: copiedBlock.width || 70,
              height: copiedBlock.height,
              aspectRatio: copiedBlock.aspectRatio,
              naturalWidth: copiedBlock.naturalWidth,
              naturalHeight: copiedBlock.naturalHeight,
              wrapMode: copiedBlock.wrapMode || 'inline',
              rotation: copiedBlock.rotation || 0,
              cropAspect: copiedBlock.cropAspect || 'original'
            });
            return;
          }
        } catch (err) {}
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [projectId, handleInsertImage]);

  // Handle Ctrl+C / Ctrl+X on selected image block (preserves block in clipboard without re-uploading)
  useEffect(() => {
    const handleCopyCut = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (selectedImageBlockId) {
        const blockToCopy = blocks.find((b) => b.id === selectedImageBlockId);
        if (blockToCopy) {
          localStorage.setItem('se_clipboard_image_block', JSON.stringify(blockToCopy));
          if (e.type === 'cut') {
            handleDeleteImageBlock(selectedImageBlockId);
          }
        }
      }
    };

    window.addEventListener('copy', handleCopyCut);
    window.addEventListener('cut', handleCopyCut);
    return () => {
      window.removeEventListener('copy', handleCopyCut);
      window.removeEventListener('cut', handleCopyCut);
    };
  }, [selectedImageBlockId, blocks, handleDeleteImageBlock]);

  // Handle insertFileId from query parameter (Two-way sync from Files section)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const insertFileId = searchParams.get('insertFileId');
    if (insertFileId) {
      (async () => {
        try {
          const res = await api.get(`/files/${insertFileId}`).catch(() => null);
          if (res?.file) {
            const f = res.file;
            handleInsertImage({
              fileId: f.fileId || f._id,
              url: f.url,
              caption: f.caption || f.originalName,
              description: f.description || '',
              category: f.category || 'Scene References',
              alignment: 'center',
              width: 70
            });
            searchParams.delete('insertFileId');
            const newQuery = searchParams.toString();
            window.history.replaceState({}, '', `${window.location.pathname}${newQuery ? '?' + newQuery : ''}`);
          }
        } catch (e) {
          console.warn('Failed to insert file from query param:', e);
        }
      })();
    }
  }, [handleInsertImage]);

  // Check & trigger autocompletes
  const checkAutocomplete = useCallback((block, text) => {
    const trimmed = text.toUpperCase();

    if (block.type === 'scene' || /^(I|E|IN|EX)$/i.test(trimmed)) {
      const options = ['INT.', 'EXT.', 'INT./EXT.', 'EXT./INT.', 'I/E.'].filter(
        (o) => o.startsWith(trimmed) || trimmed === ''
      );
      if (options.length > 0 && !(options.length === 1 && options[0] === trimmed)) {
        setAutocomplete({ open: true, type: 'scene', options, activeIndex: 0, blockId: block.id });
        return;
      }
    }

    if (block.type === 'character' && trimmed.length >= 1) {
      const options = existingCharacters.filter((c) => c.startsWith(trimmed));
      if (options.length > 0 && !(options.length === 1 && options[0] === trimmed)) {
        setAutocomplete({ open: true, type: 'character', options, activeIndex: 0, blockId: block.id });
        return;
      }
    }

    if (block.type === 'transition') {
      const options = ['CUT TO:', 'FADE IN:', 'FADE OUT.', 'DISSOLVE TO:', 'SMASH CUT TO:', 'MATCH CUT TO:'].filter(
        (t) => t.startsWith(trimmed) || trimmed === ''
      );
      if (options.length > 0 && !(options.length === 1 && options[0] === trimmed)) {
        setAutocomplete({ open: true, type: 'transition', options, activeIndex: 0, blockId: block.id });
        return;
      }
    }

    if (block.type === 'shot') {
      const options = ['CLOSE ON:', 'CLOSE UP:', 'WIDE SHOT:', 'MEDIUM SHOT:', 'INSERT:', 'POV:', 'ANGLE ON:'].filter(
        (s) => s.startsWith(trimmed) || trimmed === ''
      );
      if (options.length > 0 && !(options.length === 1 && options[0] === trimmed)) {
        setAutocomplete({ open: true, type: 'shot', options, activeIndex: 0, blockId: block.id });
        return;
      }
    }

    setAutocomplete((prev) => ({ ...prev, open: false }));
  }, [existingCharacters]);

  // Apply autocomplete selection
  const selectAutocomplete = useCallback((value) => {
    if (!autocomplete.blockId) return;

    const newBlocks = blocks.map((b) => {
      if (b.id === autocomplete.blockId) {
        return { ...b, text: value };
      }
      return b;
    });

    updateBlocksAndEmit(newBlocks, true);
    setAutocomplete((prev) => ({ ...prev, open: false }));

    const el = inputRefs.current[autocomplete.blockId];
    if (el) el.focus();
  }, [autocomplete.blockId, blocks, updateBlocksAndEmit]);

  // Handle block text editing
  const handleBlockTextChange = useCallback((id, newText) => {
    lastTypingTimeRef.current = Date.now();
    setIsTyping(true);

    const blockIndex = blocks.findIndex((b) => b.id === id);
    if (blockIndex === -1) return;

    const block = blocks[blockIndex];
    let formattedText = newText;

    if (block.type === 'scene' || block.type === 'character' || block.type === 'transition') {
      formattedText = newText.toUpperCase();
    }

    const newBlocks = [...blocks];
    newBlocks[blockIndex] = { ...block, text: formattedText };
    updateBlocksAndEmit(newBlocks, false);

    checkAutocomplete(block, formattedText);
  }, [blocks, checkAutocomplete, updateBlocksAndEmit]);

  // Handle Dual Dialogue inputs
  const handleDualChange = useCallback((id, field, val) => {
    lastTypingTimeRef.current = Date.now();
    setIsTyping(true);

    const newBlocks = blocks.map((b) => {
      if (b.id === id) {
        return { ...b, [field]: val };
      }
      return b;
    });

    updateBlocksAndEmit(newBlocks, false);
  }, [blocks, updateBlocksAndEmit]);

  // Smart Enter & Keyboard navigation handler
  const handleKeyDown = useCallback((e, index) => {
    const currentBlock = blocks[index];

    // Autocomplete Navigation
    if (autocomplete.open) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setAutocomplete((prev) => ({ ...prev, activeIndex: (prev.activeIndex + 1) % prev.options.length }));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setAutocomplete((prev) => ({ ...prev, activeIndex: (prev.activeIndex - 1 + prev.options.length) % prev.options.length }));
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        selectAutocomplete(autocomplete.options[autocomplete.activeIndex]);
        return;
      }
      if (e.key === 'Enter') {
        const selectedValue = autocomplete.options[autocomplete.activeIndex];
        if (currentBlock.text.trim().toUpperCase() === selectedValue.toUpperCase()) {
          setAutocomplete((prev) => ({ ...prev, open: false }));
        } else {
          e.preventDefault();
          selectAutocomplete(selectedValue);
          return;
        }
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setAutocomplete((prev) => ({ ...prev, open: false }));
        return;
      }
    }

    // Ctrl+Enter / Cmd+Enter Shortcut for New Page
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleAddNewPage();
      return;
    }

    // Global Format Shortcuts: Ctrl+1 .. Ctrl+6
    if ((e.ctrlKey || e.metaKey) && ['1', '2', '3', '4', '5', '6'].includes(e.key)) {
      e.preventDefault();
      const shortcutMap = { '1': 'scene', '2': 'action', '3': 'character', '4': 'dialogue', '5': 'parenthetical', '6': 'transition' };
      handleSelectTool(shortcutMap[e.key]);
      return;
    }

    // Screenplay Element Shortcuts (Alt + S/A/C/P/D/T/G)
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      const key = e.key.toLowerCase();
      const altMap = {
        's': 'scene',
        'a': 'action',
        'c': 'character',
        'p': 'parenthetical',
        'd': 'dialogue',
        't': 'transition',
        'g': 'text' // general
      };
      if (altMap[key]) {
        e.preventDefault();
        handleSelectTool(altMap[key]);
        return;
      }
    }

    // Editor Undo/Redo & Clipboard shortcuts pass-through
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase();
      
      if (key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      // Allow browser native handling for Cut, Copy, Paste, Bold, Italic, Underline
      if (['x', 'c', 'v', 'b', 'i', 'u'].includes(key)) {
        return; 
      }
    }

    // Smart Tab: Cycle block formatting
    if (e.key === 'Tab') {
      e.preventDefault();
      let nextType = 'action';
      if (currentBlock.type === 'action') nextType = 'character';
      else if (currentBlock.type === 'character') nextType = 'parenthetical';
      else if (currentBlock.type === 'parenthetical') nextType = 'dialogue';
      else if (currentBlock.type === 'dialogue') nextType = 'transition';
      else if (currentBlock.type === 'scene') nextType = 'action';

      const newBlocks = [...blocks];
      newBlocks[index] = { ...currentBlock, type: nextType };
      updateBlocksAndEmit(newBlocks, true);
      return;
    }

    // Backspace on empty block: Delete block
    if (e.key === 'Backspace' && !currentBlock.text && blocks.length > 1) {
      e.preventDefault();
      const prevBlock = blocks[index - 1] || blocks[index + 1];
      const newBlocks = blocks.filter((_, i) => i !== index);
      updateBlocksAndEmit(newBlocks, true);
      if (prevBlock) {
        setActiveBlockId(prevBlock.id);
        setTimeout(() => inputRefs.current[prevBlock.id]?.focus(), 50);
      }
      return;
    }

    // Enter Behavior
    if (e.key === 'Enter' && !e.shiftKey) {
      const isMultiLineBlock = currentBlock.type === 'action' || currentBlock.type === 'text';
      
      // If Action/Text block, let the Enter key insert a newline naturally
      if (isMultiLineBlock) {
        return;
      }
      
      // Original logic for creating a new block
      e.preventDefault();

      if (!currentBlock.text.trim()) {
        setOpenMenuBlockId(currentBlock.id);
        return;
      }

      let nextType = 'action';
      if (currentBlock.type === 'scene') nextType = 'action';
      else if (currentBlock.type === 'action') nextType = 'action';
      else if (currentBlock.type === 'character') nextType = 'dialogue';
      else if (currentBlock.type === 'parenthetical') nextType = 'dialogue';
      else if (currentBlock.type === 'dialogue') nextType = 'dialogue';
      else if (currentBlock.type === 'transition') nextType = 'scene';
      else if (currentBlock.type === 'shot') nextType = 'action';
      else if (currentBlock.type === 'new_act') nextType = 'scene';
      else if (currentBlock.type === 'end_act') nextType = 'action';
      else if (currentBlock.type === 'lyrics') nextType = 'lyrics';
      else if (currentBlock.type === 'sequence') nextType = 'scene';

      const newBlock = createBlock(nextType, '');
      const newBlocks = [...blocks];
      newBlocks.splice(index + 1, 0, newBlock);
      updateBlocksAndEmit(newBlocks, true);

      setActiveBlockId(newBlock.id);
      setTimeout(() => inputRefs.current[newBlock.id]?.focus(), 50);
    }
  }, [autocomplete, blocks, handleAddNewPage, handleSelectTool, selectAutocomplete, updateBlocksAndEmit, handleUndo, handleRedo]);

  // Screenplay Stats
  const words = useMemo(() => {
    return blocks.reduce((acc, b) => acc + (b.text ? b.text.trim().split(/\s+/).filter(Boolean).length : 0), 0);
  }, [blocks]);

  const charactersCount = useMemo(() => {
    return blocks.reduce((acc, b) => acc + (b.text ? b.text.length : 0), 0);
  }, [blocks]);

  const hasTitlePage = titlePage && titlePage.enabled !== false;
  const totalPages = paginatedPages.length + (hasTitlePage ? 1 : 0);
  const currentActivePage = (activePageIndex + 1) + (hasTitlePage ? 1 : 0);
  const scenesCount = blocks.filter((b) => b.type === 'scene').length;

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      editorContainerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={editorContainerRef}
      className={`screenplay-workspace-root editor-mode-${editorMode}`}
      style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, overflow: 'hidden', position: 'relative' }}
    >
      {/* Central Screenplay & Right Tool Sidebar Flex Container */}
      <div className="screenplay-workspace-body">
        {/* Positioning Wrapper for Hint Banner */}
        <div style={{ flex: 1, position: 'relative', display: 'flex', minWidth: 0, minHeight: 0 }}>
          
          {/* Contextual Formatting Hint Banner (Fixed relative to wrapper, does not scroll) */}
          {currentHint && (
            <div className="screenplay-hint-banner" style={{ borderColor: `${currentHint.color}50` }}>
              <span
                className="hint-type-badge"
                style={{
                  color: currentHint.color,
                  borderColor: `${currentHint.color}70`,
                  background: `${currentHint.color}15`
                }}
              >
                {currentHint.title}
              </span>
              <span className="hint-text">{currentHint.desc}</span>
            </div>
          )}

          {/* Large Screenplay Editor Surface (THE ONLY SCROLL CONTAINER) */}
          <div
            className="screenplay-editor-wrapper"
            ref={scrollAreaRef}
            onKeyDown={handleEditorScrollKeyDown}
            tabIndex={0}
          >
            <div className="screenplay-canvas-centering-area">
              <div
                className="screenplay-zoom-scaler"
                style={{
                  width: `${8.5 * zoomLevel}in`,
                  height: unscaledHeight ? `${unscaledHeight * zoomLevel}px` : 'auto',
                  transition: 'width 150ms ease, height 150ms ease'
                }}
              >
                <div
                  ref={pagesContainerRef}
                  className="screenplay-pages-container"
                  style={{
                    width: '8.5in',
                    transform: `scale(${zoomLevel})`,
                    transformOrigin: 'top left',
                    position: 'relative'
                  }}
                >
                  {/* Page 1: Title Page (Direct child aligned with all script pages) */}
                  {hasTitlePage && (
                    <TitlePage
                      id="screenplay-page-1"
                      pageNumber={1}
                      titlePage={titlePage}
                      onChange={onTitlePageChange}
                      isPageActive={activePageIndex === -1}
                    />
                  )}

            {/* Screenplay Multi-Page Cards */}
            {(() => {
              const renderablePages = [...paginatedPages];
              
              // Ensure we don't render a trailing empty page (created by an empty block)
              // unless the user is actively typing in it.
              if (renderablePages.length > 1) {
                const lastPage = renderablePages[renderablePages.length - 1];
                const hasContent = lastPage.some((block) => 
                  (block.type === 'image' && (block.url || block.fileId || block.isUploading)) || 
                  (block.text && block.text.trim().length > 0)
                );
                const isActive = lastPage.some((block) => block.id === activeBlockId);
                
                if (!hasContent && !isActive) {
                  renderablePages.pop();
                }
              }

              const renderDropIndicator = (index) => {
                if (!dropTarget || dropTarget.index !== index) return null;
                return (
                  <div className="screenplay-drop-indicator-wrap" key={`drop-indicator-${index}`}>
                    <div className="screenplay-drop-indicator-line" />
                    <div className="screenplay-drop-indicator-badge">
                      <ImagePlus size={12} color="#050B14" />
                      <span>Drop image to insert</span>
                    </div>
                  </div>
                );
              };

              return renderablePages.map((pageBlocks, pageIdx) => {
                const isPageActive = activePageIndex === pageIdx;
                const pageNumber = pageIdx + (hasTitlePage ? 2 : 1);
                const isPageDropTarget = dropTarget?.pageNumber === pageNumber;

                return (
                  <div
                    key={pageIdx}
                    id={`screenplay-page-${pageNumber}`}
                    data-page-number={pageNumber}
                    className={`screenplay-paper-page ${isPageActive ? 'active-page' : ''} ${isPageDropTarget ? 'drop-target-page' : ''}`}
                    onDragEnter={handleEditorDragEnter}
                    onDragLeave={handleEditorDragLeave}
                    onDragOver={(e) => handlePageEmptyDragOver(e, pageBlocks, pageNumber)}
                    onDrop={handleDrop}
                  >
                  {/* Page Watermark Header */}
                  <div className="page-header-watermark">
                    <span>PAGE {pageNumber}</span>
                    <span>{projectTitle || 'CHRONO: THE QUANTUM INITIATIVE'}</span>
                  </div>

                  {/* Empty Page Placeholder */}
                  {pageBlocks.length === 1 && !pageBlocks[0].text && (
                    <div className="empty-page-placeholder">Start writing...</div>
                  )}

                  {/* Screenplay Structured Block Canvas */}
                  <div
                    className="screenplay-canvas"
                    onDragOver={(e) => handlePageEmptyDragOver(e, pageBlocks, pageNumber)}
                    onDrop={handleDrop}
                  >
                    {pageBlocks.map((block) => {
                      const globalIndex = blocks.findIndex((b) => b.id === block.id);
                      const isFocused = block.id === activeBlockId;
                      const isIndicatorBefore = dropTarget?.index === globalIndex;

                      return (
                        <React.Fragment key={block.id}>
                          {isIndicatorBefore && renderDropIndicator(globalIndex)}

                          <div
                            id={`block-wrapper-${block.id}`}
                            className="screenplay-block-drop-zone"
                            data-block-id={block.id}
                            data-global-index={globalIndex}
                            onDragOver={(e) => handleBlockDragOver(e, block.id, globalIndex, pageNumber)}
                            onDrop={handleDrop}
                          >
                            {block.type === 'image' ? (
                              <ScreenplayImageBlock
                                key={block.id}
                                block={block}
                                isSelected={activeBlockId === block.id || selectedImageBlockId === block.id}
                                onSelect={() => {
                                  setActiveBlockId(block.id);
                                  setSelectedImageBlockId(block.id);
                                }}
                                onUpdate={(updates) => handleUpdateImageBlock(block.id, updates)}
                                onDelete={() => handleDeleteImageBlock(block.id)}
                                onMoveUp={() => handleMoveImageBlock(block.id, 'up')}
                                onMoveDown={() => handleMoveImageBlock(block.id, 'down')}
                                onReplace={() => handleReplaceImage(block.id)}
                                onRetry={() => handleRetryUpload(block.id)}
                                canMoveUp={globalIndex > 0}
                                canMoveDown={globalIndex < blocks.length - 1}
                              />
                            ) : block.type === 'dual' ? (
                              <div
                                key={block.id}
                                className={`screenplay-block-item block-dual-grid ${isFocused ? 'focused' : ''}`}
                                onClick={() => setActiveBlockId(block.id)}
                              >
                                <div className="dual-column">
                                  <input
                                    type="text"
                                    className="screenplay-block-textarea dual-char-input"
                                    value={block.leftChar}
                                    onChange={(e) => handleDualChange(block.id, 'leftChar', e.target.value)}
                                    placeholder="CHARACTER 1"
                                    onFocus={() => setActiveBlockId(block.id)}
                                    style={{ color: getElementStyle('character', editorMode) }}
                                  />
                                  <textarea
                                    className="screenplay-block-textarea dual-dialogue-input"
                                    value={block.leftDialogue}
                                    onChange={(e) => handleDualChange(block.id, 'leftDialogue', e.target.value)}
                                    placeholder="Left dialogue..."
                                    rows={2}
                                    onFocus={() => setActiveBlockId(block.id)}
                                    style={{ color: getElementStyle('dialogue', editorMode) }}
                                  />
                                </div>
                                <div className="dual-column">
                                  <input
                                    type="text"
                                    className="screenplay-block-textarea dual-char-input"
                                    value={block.rightChar}
                                    onChange={(e) => handleDualChange(block.id, 'rightChar', e.target.value)}
                                    placeholder="CHARACTER 2"
                                    onFocus={() => setActiveBlockId(block.id)}
                                    style={{ color: getElementStyle('character', editorMode) }}
                                  />
                                  <textarea
                                    className="screenplay-block-textarea dual-dialogue-input"
                                    value={block.rightDialogue}
                                    onChange={(e) => handleDualChange(block.id, 'rightDialogue', e.target.value)}
                                    placeholder="Right dialogue..."
                                    rows={2}
                                    onFocus={() => setActiveBlockId(block.id)}
                                    style={{ color: getElementStyle('dialogue', editorMode) }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <div
                                key={block.id}
                                className={`screenplay-block-item block-${block.type} ${isFocused ? 'focused' : ''}`}
                                onClick={() => setActiveBlockId(block.id)}
                              >
                          {(() => {
                            const isAutoGrowBlock = block.type === 'action' || block.type === 'text';

                            if (isAutoGrowBlock) {
                              return (
                                <textarea
                                  ref={(el) => {
                                    inputRefs.current[block.id] = el;
                                    if (el) {
                                      el.style.height = 'auto';
                                      el.style.height = el.scrollHeight + 'px';
                                    }
                                  }}
                                  className="screenplay-block-textarea inline-screenplay-editor"
                                  value={block.text}
                                  onChange={(e) => {
                                    e.target.style.height = 'auto';
                                    e.target.style.height = e.target.scrollHeight + 'px';
                                    handleBlockTextChange(block.id, e.target.value);
                                  }}
                                  onKeyDown={(e) => handleKeyDown(e, globalIndex)}
                                  onFocus={() => {
                                    setActiveBlockId(block.id);
                                  }}
                                  placeholder={block.type === 'text' ? 'Write text here...' : 'Write action here...'}
                                  rows={Math.max(1, (block.text || '').split('\n').length)}
                                  spellCheck="false"
                                  style={{ 
                                    color: getElementStyle(block.type, editorMode),
                                    height: 'auto',
                                    overflow: 'hidden',
                                    resize: 'none',
                                    background: 'transparent',
                                    border: 'none',
                                    outline: 'none',
                                    boxShadow: 'none',
                                    padding: 0
                                  }}
                                />
                              );
                            }

                            // Original Implementation for all other elements (Inline Screenplay Editor)
                            return (
                              <textarea
                                ref={(el) => (inputRefs.current[block.id] = el)}
                                className="screenplay-block-textarea inline-screenplay-editor"
                                value={block.text}
                                onChange={(e) => handleBlockTextChange(block.id, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, globalIndex)}
                                onFocus={() => {
                                  setActiveBlockId(block.id);
                                }}
                                placeholder={
                                  block.type === 'scene'
                                    ? 'INT. LOCATION - DAY'
                                    : block.type === 'character'
                                    ? 'CHARACTER NAME'
                                    : block.type === 'parenthetical'
                                    ? '(whispering)'
                                    : block.type === 'dialogue'
                                    ? 'Dialogue text...'
                                    : block.type === 'transition'
                                    ? 'CUT TO:'
                                    : block.type === 'shot'
                                    ? 'CLOSE ON - '
                                    : block.type === 'note'
                                    ? '[[NOTE: ]]'
                                    : block.type === 'outline'
                                    ? '# OUTLINE BEAT'
                                    : block.type === 'new_act'
                                    ? 'ACT I'
                                    : block.type === 'end_act'
                                    ? 'END OF ACT I'
                                    : block.type === 'lyrics'
                                    ? '♪ (singing) ♪'
                                    : block.type === 'image'
                                    ? '[CONCEPT IMAGE: ]'
                                    : block.type === 'sequence'
                                    ? 'SEQUENCE 1 - MONTAGE'
                                    : 'Enter text...'
                                }
                                rows={
                                  block.type === 'dialogue'
                                    ? Math.max(1, Math.ceil((block.text || '').length / 38))
                                    : block.type === 'parenthetical'
                                    ? Math.max(1, Math.ceil((block.text || '').length / 28))
                                    : block.type === 'character'
                                    ? Math.max(1, Math.ceil((block.text || '').length / 25))
                                    : Math.max(1, Math.ceil((block.text || '').length / 62))
                                }
                                spellCheck="false"
                                style={{ color: getElementStyle(block.type, editorMode) }}
                              />
                            );
                          })()}

                          {/* Inline Autocomplete Popup */}
                          {isFocused && autocomplete.open && autocomplete.blockId === block.id && (
                            <div className="screenplay-autocomplete-popup" style={{ borderColor: `${currentHint.color}60` }}>
                              <div className="autocomplete-header" style={{ color: currentHint.color, background: `${currentHint.color}15` }}>
                                {autocomplete.type} Suggestions
                              </div>
                              {autocomplete.options.map((opt, i) => (
                                <div
                                  key={opt}
                                  className={`autocomplete-item ${i === autocomplete.activeIndex ? 'active' : ''}`}
                                  style={{
                                    color: i === autocomplete.activeIndex ? currentHint.color : undefined
                                  }}
                                  onClick={() => selectAutocomplete(opt)}
                                >
                                  {opt}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
                    })}

                    {/* Trailing drop indicator if target is immediately after last block of this page */}
                    {(() => {
                      if (!dropTarget) return null;
                      const lastBlock = pageBlocks[pageBlocks.length - 1];
                      if (!lastBlock) {
                        if (dropTarget.pageNumber === pageNumber) {
                          return renderDropIndicator(dropTarget.index);
                        }
                        return null;
                      }
                      const lastGlobalIdx = blocks.findIndex((b) => b.id === lastBlock.id);
                      if (dropTarget.index === lastGlobalIdx + 1 && dropTarget.pageNumber === pageNumber) {
                        return renderDropIndicator(dropTarget.index);
                      }
                      return null;
                    })()}
                  </div>
                </div>
              );
            });
            })()}

            {/* Dedicated + New Page Control at Bottom of Screenplay Workspace */}
            <div className="new-page-control-wrapper">
              <div className="new-page-divider-line" />
              <button
                onClick={handleAddNewPage}
                className="new-page-btn"
                title="Create New Screenplay Page (Ctrl+Enter)"
              >
                <Plus size={16} />
                <span>New Page</span>
              </button>
              <div className="new-page-divider-line" />
            </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edge-Attached Collapsible Right Format Tools Sidebar */}
        <FormatToolsSidebar
          activeElementType={activeElementType}
          onSelectTool={handleSelectTool}
        />
      </div>

      {/* Bottom Status Bar */}
      <div className="editor-statusbar">
        <div className="statusbar-group-left">
          <span>Scene: <strong>{scenesCount > 0 ? `Scene ${scenesCount}` : '1'}</strong></span>
          <span className="statusbar-divider">•</span>
          <span>Page: <strong>{currentActivePage} of {totalPages}</strong></span>
          <span className="statusbar-divider statusbar-item-secondary">•</span>
          <span className="statusbar-item-secondary">Words: <strong>{words}</strong></span>
          <span className="statusbar-divider statusbar-item-secondary">•</span>
          <span className="statusbar-item-secondary">Characters: <strong>{charactersCount}</strong></span>
          <span className="statusbar-divider statusbar-item-extended">•</span>
          <span className="statusbar-item-extended">Writing: <strong>{formatTime(writingSeconds)}</strong></span>
          <span className="statusbar-divider statusbar-item-extended">•</span>
          <span className="statusbar-item-extended">Thinking: <strong>{formatTime(thinkingSeconds)}</strong></span>
        </div>

        <div className="statusbar-group-right">
          {!hasTitlePage && onTitlePageChange && (
            <button
              onClick={() =>
                onTitlePageChange({
                  enabled: true,
                  title: projectTitle || '',
                  writtenBy: 'written by',
                  author: '',
                  address: '',
                  phone: '',
                  email: ''
                })
              }
              className="control-btn"
              title="Add Title Page as Page 1"
              style={{ color: '#00E5FF', borderColor: 'rgba(0, 229, 255, 0.3)' }}
            >
              <FileText size={13} />
              <span>+ Title Page</span>
            </button>
          )}

          <div className="statusbar-save-indicator" style={{ color: saveStatus === 'Saving...' ? '#f59e0b' : '#10b981' }}>
            ● {saveStatus || 'Autosaved'}
          </div>

          <div className="statusbar-zoom-controls">
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.1))}
              className="control-btn"
              title="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            <span className="zoom-text">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(1.4, z + 0.1))}
              className="control-btn"
              title="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
          </div>

          {onExport && (
            <button onClick={onExport} className="control-btn export-btn" title="Export Screenplay">
              <Download size={13} />
              <span>Export</span>
            </button>
          )}

          <button onClick={toggleFullscreen} className="control-btn fullscreen-btn" title="Toggle Fullscreen">
            {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>

          <div className="shortcuts-info-container">
            <button 
              onClick={() => showShortcuts ? handleCloseShortcuts() : setShowShortcuts(true)} 
              className={`control-btn info-btn ${showShortcuts ? 'active' : ''}`} 
              title="Keyboard Shortcuts"
            >
              <Info size={14} />
            </button>

            {showShortcuts && (
              <div className={`shortcuts-popup ${isShortcutsClosing ? 'closing' : ''}`}>
                <div className="shortcuts-popup-header">
                  <Info size={14} color="#2ed8fd" />
                  <span>Keyboard Shortcuts</span>
                  <button className="close-shortcuts-btn" onClick={handleCloseShortcuts}>
                    <X size={14} />
                  </button>
                </div>
                <div className="shortcuts-popup-content">
                  <div className="shortcut-group">
                    <h4>Screenplay Elements</h4>
                    <div className="shortcut-row"><span className="key">Alt + S</span><span className="desc">Scene Setting</span></div>
                    <div className="shortcut-row"><span className="key">Alt + A</span><span className="desc">Action</span></div>
                    <div className="shortcut-row"><span className="key">Alt + C</span><span className="desc">Character</span></div>
                    <div className="shortcut-row"><span className="key">Alt + P</span><span className="desc">Parenthetical</span></div>
                    <div className="shortcut-row"><span className="key">Alt + D</span><span className="desc">Dialogue</span></div>
                    <div className="shortcut-row"><span className="key">Alt + T</span><span className="desc">Transition</span></div>
                    <div className="shortcut-row"><span className="key">Alt + G</span><span className="desc">General</span></div>
                  </div>
                  
                  <div className="shortcut-group">
                    <h4>Text Formatting</h4>
                    <div className="shortcut-row"><span className="key">Ctrl + B</span><span className="desc">Bold</span></div>
                    <div className="shortcut-row"><span className="key">Ctrl + I</span><span className="desc">Italic</span></div>
                    <div className="shortcut-row"><span className="key">Ctrl + U</span><span className="desc">Underline</span></div>
                  </div>
                  
                  <div className="shortcut-group">
                    <h4>Editing</h4>
                    <div className="shortcut-row"><span className="key">Ctrl + Z</span><span className="desc">Undo</span></div>
                    <div className="shortcut-row"><span className="key">Ctrl+Shift+Z</span><span className="desc">Redo</span></div>
                    <div className="shortcut-row"><span className="key">Ctrl + X</span><span className="desc">Cut</span></div>
                    <div className="shortcut-row"><span className="key">Ctrl + C</span><span className="desc">Copy</span></div>
                    <div className="shortcut-row"><span className="key">Ctrl + V</span><span className="desc">Paste</span></div>
                  </div>

                  <div className="shortcut-tip">
                    <span className="tip-highlight">Enter</span> on empty line &rarr; screenplay menu
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visual Reference Image Insertion Modal */}
      <ImageInsertModal
        isOpen={isImageModalOpen}
        onClose={() => {
          setIsImageModalOpen(false);
          setReplacingBlockId(null);
        }}
        projectId={projectId || 'demo'}
        onInsertImage={handleInsertImage}
      />

      {/* Drag & Drop Upload Notification Toast */}
      {uploadToast && (
        <div
          className={`screenplay-upload-toast ${uploadToast.type}`}
          style={{
            position: 'fixed',
            bottom: '48px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 18px',
            borderRadius: '10px',
            background: uploadToast.type === 'error' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(10, 20, 36, 0.95)',
            border: uploadToast.type === 'error' ? '1px solid #EF4444' : '1px solid #00E5FF',
            color: '#FFFFFF',
            fontSize: '0.82rem',
            fontWeight: 600,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'floatToolbarIn 0.2s ease-out'
          }}
        >
          {uploadToast.type === 'error' ? <AlertTriangle size={16} color="#EF4444" /> : <Info size={16} color="#00E5FF" />}
          <span>{uploadToast.text}</span>
          <button
            type="button"
            onClick={() => setUploadToast(null)}
            style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0, marginLeft: '8px' }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

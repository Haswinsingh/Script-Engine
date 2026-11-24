import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { TitlePage } from './TitlePage';
import { FormatToolsSidebar, TOOLS } from './FormatToolsSidebar';
import { ImageInsertModal } from './ImageInsertModal';
import { ScreenplayImageBlock } from './ScreenplayImageBlock';
import { uploadProjectFile } from '../../services/fileService';
import { api } from '../../services/api';
import './inline-image.css';
import { ZoomIn, ZoomOut, Maximize, Minimize, Download, ChevronDown, Plus, FileText, Info, X } from 'lucide-react';

// Helper: Normalize tool types
const normalizeType = (type) => {
  if (!type) return 'action';
  if (type === 'heading') return 'scene';
  return type;
};

// Create a unique block object
const createBlock = (type = 'action', text = '', extra = {}) => ({
  id: 'blk_' + Math.random().toString(36).substr(2, 9),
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
  width: extra.width || 70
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
          fileId: b.fileId || '',
          url: b.url || '',
          caption: b.caption || '',
          description: b.description || '',
          category: b.category || 'Scene References',
          alignment: b.alignment || 'center',
          width: b.width || 70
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
  projectId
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
  const [dragOverBlockId, setDragOverBlockId] = useState(null);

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
        const w = block.width || 70;
        const baseLines = Math.round((w / 100) * 18);
        const captionLines = (block.caption || block.description) ? 3 : 0;
        blockWeight = Math.max(8, baseLines + captionLines);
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
      width: imageData.width || 70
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
      width: imageData.width || 70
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

  // Clipboard Paste Support (Ctrl+V with an image)
  useEffect(() => {
    const handleWindowPaste = async (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            try {
              const uploaded = await uploadProjectFile(projectId || 'demo', {
                file,
                category: 'Scene References',
                caption: 'Pasted Reference Image'
              });
              handleInsertImage({
                fileId: uploaded.fileId || uploaded._id,
                url: uploaded.url,
                caption: 'Pasted Reference Image',
                category: 'Scene References',
                alignment: 'center',
                width: 70
              });
            } catch (err) {
              console.error('Failed to upload pasted image:', err);
            }
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [projectId, handleInsertImage]);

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
                const hasContent = lastPage.some((block) => block.text && block.text.trim().length > 0);
                const isActive = lastPage.some((block) => block.id === activeBlockId);
                
                if (!hasContent && !isActive) {
                  renderablePages.pop();
                }
              }

              return renderablePages.map((pageBlocks, pageIdx) => {
                const isPageActive = activePageIndex === pageIdx;
                const pageNumber = pageIdx + (hasTitlePage ? 2 : 1);

                return (
                  <div
                    key={pageIdx}
                    id={`screenplay-page-${pageNumber}`}
                    data-page-number={pageNumber}
                    className={`screenplay-paper-page ${isPageActive ? 'active-page' : ''}`}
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
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onDrop={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        const file = e.dataTransfer.files[0];
                        if (file.type.startsWith('image/')) {
                          try {
                            const uploaded = await uploadProjectFile(projectId || 'demo', {
                              file,
                              category: 'Scene References',
                              caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
                            });
                            handleInsertImage({
                              fileId: uploaded.fileId || uploaded._id,
                              url: uploaded.url,
                              caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
                              category: 'Scene References',
                              alignment: 'center',
                              width: 70
                            });
                          } catch (err) {
                            console.error('Canvas drop upload failed:', err);
                          }
                        }
                      }
                    }}
                  >
                    {pageBlocks.map((block) => {
                      const globalIndex = blocks.findIndex((b) => b.id === block.id);
                      const isFocused = block.id === activeBlockId;

                      if (block.type === 'image') {
                        return (
                          <ScreenplayImageBlock
                            key={block.id}
                            block={block}
                            isSelected={activeBlockId === block.id}
                            onSelect={() => {
                              setActiveBlockId(block.id);
                              setSelectedImageBlockId(block.id);
                            }}
                            onUpdate={(updates) => handleUpdateImageBlock(block.id, updates)}
                            onDelete={() => handleDeleteImageBlock(block.id)}
                            onMoveUp={() => handleMoveImageBlock(block.id, 'up')}
                            onMoveDown={() => handleMoveImageBlock(block.id, 'down')}
                            onReplace={() => handleReplaceImage(block.id)}
                            canMoveUp={globalIndex > 0}
                            canMoveDown={globalIndex < blocks.length - 1}
                          />
                        );
                      }

                      if (block.type === 'dual') {
                        return (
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
                        );
                      }

                      return (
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
                      );
                    })}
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
    </div>
  );
};

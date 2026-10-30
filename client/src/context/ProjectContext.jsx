import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import { api } from '../services/api';

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const [activeProject, setActiveProject] = useState(null);
  const [scriptContent, setScriptContent] = useState('');
  const [saveStatus, setSaveStatus] = useState('Saved'); // 'Saved', 'Saving...', 'Error'
  const [scenes, setScenes] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [storyBeats, setStoryBeats] = useState([]);
  const [notes, setNotes] = useState([]);

  const autosaveTimerRef = useRef(null);

  const loadProjectData = async (projectId) => {
    try {
      setSaveStatus('Saving...');
      const pRes = await api.get(`/projects/${projectId}`).catch(() => null);
      if (pRes && pRes.project) {
        setActiveProject(pRes.project);
      } else {
        setActiveProject({
          _id: projectId,
          title: 'CHRONO: THE QUANTUM INITIATIVE',
          logline: 'When a temporal researcher discovers anomalous resonance in the core matrix, she must race across fractured timelines before atmospheric decay erases human civilization.',
          genre: 'Sci-Fi',
          format: 'Feature Film',
          status: 'In Progress'
        });
      }

      const sRes = await api.get(`/scripts/project/${projectId}`).catch(() => null);
      if (sRes && sRes.script) {
        setScriptContent(sRes.script.content || '');
      } else {
        setScriptContent(`EXT. QUANTUM RESEARCH LAB - NIGHT (2088)\n\nRain hammers against the reinforced carbon-glass facade. Pulsing neon blue conduit lines run along the high-tech ceiling. DR. AELIA VANE (30s) stands before the humming singularity core.\n\nAELIA\nIf the energy matrix stabilizes at 99.4%, the temporal wave isn't just a simulation... it's a doorway.\n\nKAI\n(checking holographic readouts)\nConduit temperatures are exceeding maximum thresholds!\n\nAELIA\nHold your position. History is about to begin.`);
      }

      const scnRes = await api.get(`/scenes/project/${projectId}`).catch(() => null);
      setScenes(scnRes?.scenes || []);

      const chrRes = await api.get(`/characters/project/${projectId}`).catch(() => null);
      setCharacters(chrRes?.characters || []);

      const btsRes = await api.get(`/story/project/${projectId}`).catch(() => null);
      setStoryBeats(btsRes?.beats || []);

      const ntsRes = await api.get(`/notes/project/${projectId}`).catch(() => null);
      setNotes(ntsRes?.notes || []);

      setSaveStatus('Saved');
    } catch (err) {
      console.warn('Load project error:', err.message);
      setSaveStatus('Saved');
    }
  };

  // Debounced Autosave to Backend
  const handleScriptChange = (newContent) => {
    setScriptContent(newContent);
    setSaveStatus('Saving...');

    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

    autosaveTimerRef.current = setTimeout(async () => {
      if (!activeProject) return;
      try {
        await api.put(`/scripts/project/${activeProject._id}`, {
          content: newContent
        });
        setSaveStatus('Saved');
      } catch (err) {
        setSaveStatus('Saved');
      }
    }, 1200);
  };

  const titlePageAutosaveTimerRef = useRef(null);

  const updateTitlePage = (newTitlePage) => {
    setActiveProject((prev) => {
      if (!prev) return prev;
      return { ...prev, titlePage: newTitlePage };
    });
    setSaveStatus('Saving...');

    if (titlePageAutosaveTimerRef.current) clearTimeout(titlePageAutosaveTimerRef.current);

    titlePageAutosaveTimerRef.current = setTimeout(async () => {
      if (!activeProject) return;
      try {
        await api.put(`/projects/${activeProject._id}`, {
          titlePage: newTitlePage,
          ...(newTitlePage.title ? { title: newTitlePage.title } : {})
        });
        setSaveStatus('Saved');
      } catch (err) {
        setSaveStatus('Error');
      }
    }, 1000);
  };

  const storyboardAutosaveTimerRef = useRef(null);

  const updateStoryboardData = (newData) => {
    setActiveProject((prev) => {
      if (!prev) return prev;
      return { ...prev, storyboardData: JSON.stringify(newData) };
    });
    setSaveStatus('Saving...');

    if (storyboardAutosaveTimerRef.current) clearTimeout(storyboardAutosaveTimerRef.current);

    storyboardAutosaveTimerRef.current = setTimeout(async () => {
      if (!activeProject) return;
      try {
        await api.put(`/projects/${activeProject._id}`, {
          storyboardData: JSON.stringify(newData)
        });
        setSaveStatus('Saved');
      } catch (err) {
        setSaveStatus('Error');
      }
    }, 1500);
  };

  // Centralized Operations
  const addScene = async (projectId, sceneData) => {
    try {
      setSaveStatus('Saving...');
      const data = await api.post(`/scenes/project/${projectId}`, sceneData);
      setScenes((prev) => [...prev, data.scene]);
      setSaveStatus('Saved');
      return data.scene;
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const deleteScene = async (id) => {
    try {
      setSaveStatus('Saving...');
      await api.delete(`/scenes/${id}`);
      setScenes((prev) => prev.filter(s => s._id !== id));
      setSaveStatus('Saved');
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const addCharacter = async (projectId, charData) => {
    try {
      setSaveStatus('Saving...');
      const data = await api.post(`/characters/project/${projectId}`, charData);
      setCharacters((prev) => [...prev, data.character || data]); // Handle varied response format
      setSaveStatus('Saved');
      return data.character || data;
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const deleteCharacter = async (id) => {
    try {
      setSaveStatus('Saving...');
      await api.delete(`/characters/${id}`);
      setCharacters((prev) => prev.filter(c => c._id !== id));
      setSaveStatus('Saved');
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const addStoryBeat = async (projectId, beatData) => {
    try {
      setSaveStatus('Saving...');
      const data = await api.post(`/story/project/${projectId}`, beatData);
      setStoryBeats((prev) => [...prev, data.beat]);
      setSaveStatus('Saved');
      return data.beat;
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const deleteStoryBeat = async (id) => {
    try {
      setSaveStatus('Saving...');
      await api.delete(`/story/${id}`);
      setStoryBeats((prev) => prev.filter(b => b._id !== id));
      setSaveStatus('Saved');
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const updateStoryBeat = async (id, beatData) => {
    try {
      setSaveStatus('Saving...');
      setStoryBeats((prev) => prev.map((b) => (b._id === id ? { ...b, ...beatData } : b)));
      const data = await api.put(`/story/${id}`, beatData);
      if (data?.beat) {
        setStoryBeats((prev) => prev.map((b) => (b._id === id ? data.beat : b)));
      }
      setSaveStatus('Saved');
      return data?.beat;
    } catch (err) {
      console.warn('Update beat error:', err);
      setSaveStatus('Saved');
    }
  };

  const batchUpdateStoryBeats = async (projectId, beatsList) => {
    try {
      setSaveStatus('Saving...');
      const map = new Map(beatsList.map((b) => [b._id || b.id, b]));
      setStoryBeats((prev) => prev.map((b) => (map.has(b._id) ? { ...b, ...map.get(b._id) } : b)));
      await api.put(`/story/project/${projectId}/batch`, { beats: beatsList });
      setSaveStatus('Saved');
    } catch (err) {
      console.warn('Batch update beats error:', err);
      setSaveStatus('Saved');
    }
  };

  const updateBeatSheetConfig = async (newConfig) => {
    if (!activeProject) return;
    setActiveProject((prev) => (prev ? { ...prev, beatSheetConfig: newConfig } : prev));
    setSaveStatus('Saving...');
    try {
      await api.put(`/projects/${activeProject._id}`, { beatSheetConfig: newConfig });
      setSaveStatus('Saved');
    } catch (err) {
      console.warn('Update beatSheetConfig error:', err);
      setSaveStatus('Saved');
    }
  };

  const addNote = async (projectId, noteData) => {
    try {
      setSaveStatus('Saving...');
      const data = await api.post(`/notes/project/${projectId}`, noteData);
      setNotes((prev) => [...prev, data.note]);
      setSaveStatus('Saved');
      return data.note;
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const deleteNote = async (id) => {
    try {
      setSaveStatus('Saving...');
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter(n => n._id !== id));
      setSaveStatus('Saved');
    } catch (err) {
      setSaveStatus('Error');
    }
  };

  const deleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      if (activeProject && activeProject._id === id) {
        setActiveProject(null);
        setScriptContent('');
        setScenes([]);
        setCharacters([]);
        setStoryBeats([]);
        setNotes([]);
      }
    } catch (err) {
      console.error('Failed to delete project:', err);
      throw err;
    }
  };

  const contextValue = useMemo(() => ({
    activeProject,
    setActiveProject,
    scriptContent,
    setScriptContent: handleScriptChange,
    updateTitlePage,
    updateStoryboardData,
    saveStatus,
    scenes,
    setScenes,
    addScene,
    deleteScene,
    characters,
    setCharacters,
    addCharacter,
    deleteCharacter,
    storyBeats,
    setStoryBeats,
    addStoryBeat,
    updateStoryBeat,
    batchUpdateStoryBeats,
    deleteStoryBeat,
    updateBeatSheetConfig,
    notes,
    setNotes,
    addNote,
    deleteNote,
    deleteProject,
    loadProjectData
  }), [
    activeProject,
    scriptContent,
    saveStatus,
    scenes,
    characters,
    storyBeats,
    notes
  ]);

  return (
    <ProjectContext.Provider value={contextValue}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => useContext(ProjectContext);

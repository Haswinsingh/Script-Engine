import { Note } from '../models/Note.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/notes/project/:projectId
export const getNotesByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (getDBStatus()) {
      const notes = await Note.find({ projectId }).sort({ isPinned: -1, createdAt: -1 });
      return res.json({ notes });
    } else {
      const notes = memoryStore.notes.filter((n) => n.projectId.toString() === projectId.toString());
      notes.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
      return res.json({ notes });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/notes/project/:projectId
export const createNote = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user._id || req.user.id;
    const { title, content, isPinned } = req.body;

    if (!title) return res.status(400).json({ message: 'Note title is required' });

    if (getDBStatus()) {
      const note = await Note.create({
        projectId,
        userId,
        title,
        content: content || '',
        isPinned: isPinned || false
      });
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() });
      return res.status(201).json({ note });
    } else {
      const newNote = {
        _id: 'note_' + Date.now(),
        projectId,
        userId: userId.toString(),
        title,
        content: content || '',
        isPinned: isPinned || false,
        createdAt: new Date()
      };
      memoryStore.notes.push(newNote);
      const proj = memoryStore.projects.find(p => p._id.toString() === projectId.toString());
      if (proj) proj.updatedAt = new Date();
      return res.status(201).json({ note: newNote });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/notes/:id
export const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const note = await Note.findByIdAndUpdate(id, req.body, { new: true });
      if (note) await Project.findByIdAndUpdate(note.projectId, { updatedAt: new Date() });
      return res.json({ note });
    } else {
      const note = memoryStore.notes.find((n) => n._id.toString() === id.toString());
      if (note) {
        Object.assign(note, req.body);
        const proj = memoryStore.projects.find(p => p._id.toString() === note.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ note });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/notes/:id
export const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const note = await Note.findByIdAndDelete(id);
      if (note) await Project.findByIdAndUpdate(note.projectId, { updatedAt: new Date() });
      return res.json({ message: 'Note deleted' });
    } else {
      const note = memoryStore.notes.find((n) => n._id.toString() === id.toString());
      memoryStore.notes = memoryStore.notes.filter((n) => n._id.toString() !== id.toString());
      if (note) {
        const proj = memoryStore.projects.find(p => p._id.toString() === note.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ message: 'Note deleted' });
    }
  } catch (error) {
    next(error);
  }
};

import { StoryBeat } from '../models/StoryBeat.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/story/project/:projectId
export const getStoryBeatsByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (getDBStatus()) {
      const beats = await StoryBeat.find({ projectId }).sort({ order: 1 });
      return res.json({ beats });
    } else {
      const beats = memoryStore.storyBeats.filter((b) => b.projectId.toString() === projectId.toString());
      beats.sort((a, b) => (a.order || 0) - (b.order || 0));
      return res.json({ beats });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/story/project/:projectId
export const createStoryBeat = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { act, title, description, type } = req.body;

    if (!act || !title) {
      return res.status(400).json({ message: 'Act and beat title are required' });
    }

    if (getDBStatus()) {
      const count = await StoryBeat.countDocuments({ projectId });
      const beat = await StoryBeat.create({
        projectId,
        act,
        title,
        description: description || '',
        type: type || 'Major Beat',
        order: count
      });
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() });
      return res.status(201).json({ beat });
    } else {
      const projectBeats = memoryStore.storyBeats.filter((b) => b.projectId.toString() === projectId.toString());
      const newBeat = {
        _id: 'beat_' + Date.now(),
        projectId,
        act,
        title,
        description: description || '',
        type: type || 'Major Beat',
        order: projectBeats.length,
        createdAt: new Date()
      };
      memoryStore.storyBeats.push(newBeat);
      const proj = memoryStore.projects.find(p => p._id.toString() === projectId.toString());
      if (proj) proj.updatedAt = new Date();
      return res.status(201).json({ beat: newBeat });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/story/:id
export const updateStoryBeat = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const beat = await StoryBeat.findByIdAndUpdate(id, req.body, { new: true });
      if (beat) await Project.findByIdAndUpdate(beat.projectId, { updatedAt: new Date() });
      return res.json({ beat });
    } else {
      const beat = memoryStore.storyBeats.find((b) => b._id.toString() === id.toString());
      if (beat) {
        Object.assign(beat, req.body);
        const proj = memoryStore.projects.find(p => p._id.toString() === beat.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ beat });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/story/:id
export const deleteStoryBeat = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const beat = await StoryBeat.findByIdAndDelete(id);
      if (beat) await Project.findByIdAndUpdate(beat.projectId, { updatedAt: new Date() });
      return res.json({ message: 'Story beat deleted' });
    } else {
      const beat = memoryStore.storyBeats.find((b) => b._id.toString() === id.toString());
      memoryStore.storyBeats = memoryStore.storyBeats.filter((b) => b._id.toString() !== id.toString());
      if (beat) {
        const proj = memoryStore.projects.find(p => p._id.toString() === beat.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ message: 'Story beat deleted' });
    }
  } catch (error) {
    next(error);
  }
};

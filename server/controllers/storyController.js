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
    const {
      act,
      title,
      description,
      type,
      pageStart,
      pageEnd,
      sequenceId,
      color,
      image,
      tags,
      storyline,
      notes,
      character,
      location,
      order
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Beat title is required' });
    }

    if (getDBStatus()) {
      const count = await StoryBeat.countDocuments({ projectId });
      const beat = await StoryBeat.create({
        projectId,
        act: act || null,
        title: title.trim(),
        description: description || '',
        type: type || 'Major Beat',
        order: order != null ? order : count,
        pageStart: pageStart != null ? pageStart : null,
        pageEnd: pageEnd != null ? pageEnd : (pageStart != null ? pageStart : null),
        sequenceId: sequenceId || null,
        color: color || '',
        image: image || '',
        tags: Array.isArray(tags) ? tags : [],
        storyline: storyline || '',
        notes: notes || '',
        character: character || '',
        location: location || ''
      });
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() });
      return res.status(201).json({ beat });
    } else {
      const projectBeats = memoryStore.storyBeats.filter((b) => b.projectId.toString() === projectId.toString());
      const newBeat = {
        _id: 'beat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        projectId,
        act: act || null,
        title: title.trim(),
        description: description || '',
        type: type || 'Major Beat',
        order: order != null ? order : projectBeats.length,
        pageStart: pageStart != null ? pageStart : null,
        pageEnd: pageEnd != null ? pageEnd : (pageStart != null ? pageStart : null),
        sequenceId: sequenceId || null,
        color: color || '',
        image: image || '',
        tags: Array.isArray(tags) ? tags : [],
        storyline: storyline || '',
        notes: notes || '',
        character: character || '',
        location: location || '',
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

// PUT /api/story/project/:projectId/batch
export const batchUpdateStoryBeats = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { beats } = req.body;

    if (!Array.isArray(beats)) {
      return res.status(400).json({ message: 'Beats array is required' });
    }

    if (getDBStatus()) {
      const bulkOps = beats.map((b) => ({
        updateOne: {
          filter: { _id: b._id || b.id },
          update: {
            $set: {
              ...(b.act !== undefined && { act: b.act }),
              ...(b.title !== undefined && { title: b.title }),
              ...(b.description !== undefined && { description: b.description }),
              ...(b.type !== undefined && { type: b.type }),
              ...(b.order !== undefined && { order: b.order }),
              ...(b.pageStart !== undefined && { pageStart: b.pageStart }),
              ...(b.pageEnd !== undefined && { pageEnd: b.pageEnd }),
              ...(b.sequenceId !== undefined && { sequenceId: b.sequenceId }),
              ...(b.color !== undefined && { color: b.color }),
              ...(b.image !== undefined && { image: b.image }),
              ...(b.tags !== undefined && { tags: b.tags }),
              ...(b.storyline !== undefined && { storyline: b.storyline }),
              ...(b.notes !== undefined && { notes: b.notes }),
              ...(b.character !== undefined && { character: b.character }),
              ...(b.location !== undefined && { location: b.location })
            }
          }
        }
      }));

      if (bulkOps.length > 0) {
        await StoryBeat.bulkWrite(bulkOps);
      }
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() });
      return res.json({ success: true, updatedCount: bulkOps.length });
    } else {
      beats.forEach((incoming) => {
        const id = (incoming._id || incoming.id || '').toString();
        const existing = memoryStore.storyBeats.find((b) => b._id.toString() === id);
        if (existing) {
          Object.assign(existing, incoming);
        }
      });
      const proj = memoryStore.projects.find((p) => p._id.toString() === projectId.toString());
      if (proj) proj.updatedAt = new Date();
      return res.json({ success: true, updatedCount: beats.length });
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

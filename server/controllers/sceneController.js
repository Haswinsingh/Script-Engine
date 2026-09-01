import { Scene } from '../models/Scene.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/scenes/project/:projectId
export const getScenesByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (getDBStatus()) {
      const scenes = await Scene.find({ projectId }).sort({ order: 1 });
      return res.json({ scenes });
    } else {
      const scenes = memoryStore.scenes.filter((s) => s.projectId.toString() === projectId.toString());
      scenes.sort((a, b) => (a.order || 0) - (b.order || 0));
      return res.json({ scenes });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/scenes/project/:projectId
export const createScene = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { heading, location, time, summary, characters } = req.body;

    if (getDBStatus()) {
      const count = await Scene.countDocuments({ projectId });
      const scene = await Scene.create({
        projectId,
        sceneNumber: count + 1,
        heading: heading || 'INT. NEW LOCATION - DAY',
        location: location || 'INTERIOR',
        time: time || 'DAY',
        summary: summary || '',
        characters: characters || [],
        order: count
      });
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() });
      return res.status(201).json({ scene });
    } else {
      const projectScenes = memoryStore.scenes.filter((s) => s.projectId.toString() === projectId.toString());
      const newScene = {
        _id: 'scn_' + Date.now(),
        projectId,
        sceneNumber: projectScenes.length + 1,
        heading: heading || 'INT. NEW LOCATION - DAY',
        location: location || 'INTERIOR',
        time: time || 'DAY',
        summary: summary || '',
        characters: characters || [],
        order: projectScenes.length,
        createdAt: new Date()
      };
      memoryStore.scenes.push(newScene);
      const proj = memoryStore.projects.find(p => p._id.toString() === projectId.toString());
      if (proj) proj.updatedAt = new Date();
      return res.status(201).json({ scene: newScene });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/scenes/:id
export const updateScene = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const scene = await Scene.findByIdAndUpdate(id, req.body, { new: true });
      if (scene) await Project.findByIdAndUpdate(scene.projectId, { updatedAt: new Date() });
      return res.json({ scene });
    } else {
      const scene = memoryStore.scenes.find((s) => s._id.toString() === id.toString());
      if (scene) {
        Object.assign(scene, req.body);
        const proj = memoryStore.projects.find(p => p._id.toString() === scene.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ scene });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/scenes/:id
export const deleteScene = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const scene = await Scene.findByIdAndDelete(id);
      if (scene) await Project.findByIdAndUpdate(scene.projectId, { updatedAt: new Date() });
      return res.json({ message: 'Scene deleted' });
    } else {
      const scene = memoryStore.scenes.find((s) => s._id.toString() === id.toString());
      memoryStore.scenes = memoryStore.scenes.filter((s) => s._id.toString() !== id.toString());
      if (scene) {
        const proj = memoryStore.projects.find(p => p._id.toString() === scene.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ message: 'Scene deleted' });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/scenes/reorder
export const reorderScenes = async (req, res, next) => {
  try {
    const { sceneOrders } = req.body; // Array of { id, order }
    if (getDBStatus()) {
      for (let item of sceneOrders) {
        const s = await Scene.findByIdAndUpdate(item.id, { order: item.order });
        if (s) await Project.findByIdAndUpdate(s.projectId, { updatedAt: new Date() });
      }
    } else {
      sceneOrders.forEach((item) => {
        const scn = memoryStore.scenes.find((s) => s._id.toString() === item.id.toString());
        if (scn) {
          scn.order = item.order;
          const proj = memoryStore.projects.find(p => p._id.toString() === scn.projectId.toString());
          if (proj) proj.updatedAt = new Date();
        }
      });
    }
    return res.json({ message: 'Scenes reordered successfully' });
  } catch (error) {
    next(error);
  }
};

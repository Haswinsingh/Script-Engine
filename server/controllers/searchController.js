import { Project } from '../models/Project.js';
import { Scene } from '../models/Scene.js';
import { Character } from '../models/Character.js';
import { Note } from '../models/Note.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/search?q=query
export const globalSearch = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
      return res.json({ results: [] });
    }

    const regex = new RegExp(q, 'i');
    const results = [];

    if (getDBStatus()) {
      const userProjects = await Project.find({ userId, isDeleted: false });
      const pIds = userProjects.map((p) => p._id);

      // Search projects
      const matchingProjects = await Project.find({
        userId,
        isDeleted: false,
        $or: [{ title: regex }, { logline: regex }, { genre: regex }]
      });
      matchingProjects.forEach((p) => {
        results.push({
          type: 'Project',
          title: p.title,
          subtitle: p.logline || p.genre,
          projectId: p._id,
          url: `/projects/${p._id}`
        });
      });

      // Search scenes
      const matchingScenes = await Scene.find({ projectId: { $in: pIds }, heading: regex });
      matchingScenes.forEach((s) => {
        results.push({
          type: 'Scene',
          title: s.heading,
          subtitle: `Scene ${s.sceneNumber} - ${s.location}`,
          projectId: s.projectId,
          url: `/projects/${s.projectId}/editor`
        });
      });

      // Search characters
      const matchingCharacters = await Character.find({ projectId: { $in: pIds }, name: regex });
      matchingCharacters.forEach((c) => {
        results.push({
          type: 'Character',
          title: c.name,
          subtitle: `${c.role} (${c.age})`,
          projectId: c.projectId,
          url: `/projects/${c.projectId}/characters`
        });
      });

      // Search notes
      const matchingNotes = await Note.find({ userId, title: regex });
      matchingNotes.forEach((n) => {
        results.push({
          type: 'Note',
          title: n.title,
          subtitle: n.content.substring(0, 50),
          projectId: n.projectId,
          url: `/projects/${n.projectId}/notes`
        });
      });
    } else {
      const userProjects = memoryStore.projects.filter(
        (p) => p.userId.toString() === userId.toString() && !p.isDeleted
      );
      const pIds = userProjects.map((p) => p._id.toString());

      userProjects.forEach((p) => {
        if (regex.test(p.title) || regex.test(p.logline) || regex.test(p.genre)) {
          results.push({
            type: 'Project',
            title: p.title,
            subtitle: p.logline || p.genre,
            projectId: p._id,
            url: `/projects/${p._id}`
          });
        }
      });

      memoryStore.scenes.forEach((s) => {
        if (pIds.includes(s.projectId.toString()) && regex.test(s.heading)) {
          results.push({
            type: 'Scene',
            title: s.heading,
            subtitle: `Scene ${s.sceneNumber}`,
            projectId: s.projectId,
            url: `/projects/${s.projectId}/editor`
          });
        }
      });

      memoryStore.characters.forEach((c) => {
        if (pIds.includes(c.projectId.toString()) && regex.test(c.name)) {
          results.push({
            type: 'Character',
            title: c.name,
            subtitle: `${c.role}`,
            projectId: c.projectId,
            url: `/projects/${c.projectId}/characters`
          });
        }
      });
    }

    return res.json({ results });
  } catch (error) {
    next(error);
  }
};

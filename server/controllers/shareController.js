import { ShareLink } from '../models/ShareLink.js';
import { Project } from '../models/Project.js';
import { Script } from '../models/Script.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// POST /api/share/project/:projectId
export const createShareLink = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { permission = 'view' } = req.body;

    const token = 'sh_' + Math.random().toString(36).substring(2, 14);

    if (getDBStatus()) {
      const shareLink = await ShareLink.create({
        projectId,
        token,
        permission
      });
      return res.status(201).json({ shareLink, token });
    } else {
      const newShare = {
        _id: 'sh_id_' + Date.now(),
        projectId,
        token,
        permission,
        createdAt: new Date()
      };
      memoryStore.shareLinks.push(newShare);
      return res.status(201).json({ shareLink: newShare, token });
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/share/:token
export const getSharedProject = async (req, res, next) => {
  try {
    const { token } = req.params;

    if (getDBStatus()) {
      const shareLink = await ShareLink.findOne({ token });
      if (!shareLink) return res.status(404).json({ message: 'Invalid or expired share link' });

      const project = await Project.findById(shareLink.projectId);
      const script = await Script.findOne({ projectId: shareLink.projectId });

      return res.json({ project, script, permission: shareLink.permission });
    } else {
      const shareLink = memoryStore.shareLinks.find((s) => s.token === token);
      if (!shareLink) return res.status(404).json({ message: 'Invalid or expired share link' });

      const project = memoryStore.projects.find((p) => p._id.toString() === shareLink.projectId.toString());
      const script = memoryStore.scripts.find((s) => s.projectId.toString() === shareLink.projectId.toString());

      return res.json({ project, script, permission: shareLink.permission });
    }
  } catch (error) {
    next(error);
  }
};

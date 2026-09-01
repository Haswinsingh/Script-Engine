import { Project } from '../models/Project.js';
import { Script } from '../models/Script.js';
import { Scene } from '../models/Scene.js';
import { Character } from '../models/Character.js';
import { StoryBeat } from '../models/StoryBeat.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/projects
export const getProjects = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { filter = 'active' } = req.query; // 'active', 'recents', 'favorites', 'trash'

    if (getDBStatus()) {
      let query = { userId };
      if (filter === 'trash') {
        query.isDeleted = true;
      } else {
        query.isDeleted = false;
        if (filter === 'favorites') query.isFavorite = true;
        if (filter === 'archived') query.isArchived = true;
      }

      let projects = await Project.find(query).sort(
        filter === 'recents' ? { lastOpenedAt: -1 } : { updatedAt: -1 }
      );
      return res.json({ projects });
    } else {
      let projects = memoryStore.projects.filter((p) => p.userId.toString() === userId.toString());
      if (filter === 'trash') {
        projects = projects.filter((p) => p.isDeleted);
      } else {
        projects = projects.filter((p) => !p.isDeleted);
        if (filter === 'favorites') projects = projects.filter((p) => p.isFavorite);
        if (filter === 'archived') projects = projects.filter((p) => p.isArchived);
      }

      if (filter === 'recents') {
        projects.sort((a, b) => new Date(b.lastOpenedAt) - new Date(a.lastOpenedAt));
      } else {
        projects.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
      }
      return res.json({ projects });
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:id
export const getProjectById = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;

    if (getDBStatus()) {
      const project = await Project.findOne({ _id: id, userId });
      if (!project) return res.status(404).json({ message: 'Project not found' });

      project.lastOpenedAt = new Date();
      await project.save();

      return res.json({ project });
    } else {
      const project = memoryStore.projects.find(
        (p) => p._id.toString() === id.toString() && p.userId.toString() === userId.toString()
      );
      if (!project) return res.status(404).json({ message: 'Project not found' });

      project.lastOpenedAt = new Date();
      return res.json({ project });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects
export const createProject = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { title, logline, description, genre, format, language, targetDuration } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Project title is required' });
    }

    const authorName = req.user?.displayName || req.user?.name || '';
    const userEmail = req.user?.email || '';
    const userPhone = req.user?.phone || '';
    const userAddress = req.user?.address || '';

    const titlePageData = {
      enabled: true,
      title: title,
      writtenBy: 'written by',
      author: authorName,
      address: userAddress,
      phone: userPhone,
      email: userEmail
    };

    if (getDBStatus()) {
      const project = await Project.create({
        userId,
        title,
        logline: logline || '',
        description: description || '',
        genre: genre || 'Sci-Fi',
        format: format || 'Feature Film',
        language: language || 'English',
        targetDuration: targetDuration || '120 mins',
        lastOpenedAt: new Date(),
        titlePage: titlePageData
      });

      // Create empty script
      await Script.create({
        projectId: project._id,
        content: `INT. ${title.toUpperCase()} LOCATION - NIGHT\n\nRain falls silently over the city skyline.\n\nCHARACTER\nYour story begins here.`,
        wordCount: 22,
        pageCount: 1
      });

      return res.status(201).json({ project });
    } else {
      const pId = 'proj_' + Date.now();
      const newProj = {
        _id: pId,
        userId: userId.toString(),
        title,
        logline: logline || '',
        description: description || '',
        genre: genre || 'Sci-Fi',
        format: format || 'Feature Film',
        language: language || 'English',
        targetDuration: targetDuration || '120 mins',
        status: 'In Progress',
        isFavorite: false,
        isArchived: false,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastOpenedAt: new Date(),
        titlePage: titlePageData
      };
      memoryStore.projects.push(newProj);

      memoryStore.scripts.push({
        _id: 'scr_' + Date.now(),
        projectId: pId,
        content: `INT. ${title.toUpperCase()} LOCATION - NIGHT\n\nRain falls silently over the city skyline.\n\nCHARACTER\nYour story begins here.`,
        version: 1,
        wordCount: 22,
        pageCount: 1,
        updatedAt: new Date()
      });

      return res.status(201).json({ project: newProj });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:id
export const updateProject = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;

    if (getDBStatus()) {
      const project = await Project.findOneAndUpdate(
        { _id: id, userId },
        { ...req.body, updatedAt: new Date() },
        { new: true }
      );
      if (!project) return res.status(404).json({ message: 'Project not found' });
      return res.json({ project });
    } else {
      const project = memoryStore.projects.find(
        (p) => p._id.toString() === id.toString() && p.userId.toString() === userId.toString()
      );
      if (!project) return res.status(404).json({ message: 'Project not found' });

      Object.assign(project, req.body, { updatedAt: new Date() });
      return res.json({ project });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id (Move to Trash)
export const deleteProject = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;

    if (getDBStatus()) {
      const project = await Project.findOneAndUpdate(
        { _id: id, userId },
        { isDeleted: true, updatedAt: new Date() },
        { new: true }
      );
      if (!project) return res.status(404).json({ message: 'Project not found' });
      return res.json({ message: 'Project moved to trash', project });
    } else {
      const project = memoryStore.projects.find(
        (p) => p._id.toString() === id.toString() && p.userId.toString() === userId.toString()
      );
      if (!project) return res.status(404).json({ message: 'Project not found' });
      project.isDeleted = true;
      project.updatedAt = new Date();
      return res.json({ message: 'Project moved to trash', project });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:id/restore
export const restoreProject = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;

    if (getDBStatus()) {
      const project = await Project.findOneAndUpdate(
        { _id: id, userId },
        { isDeleted: false, updatedAt: new Date() },
        { new: true }
      );
      if (!project) return res.status(404).json({ message: 'Project not found' });
      return res.json({ message: 'Project restored', project });
    } else {
      const project = memoryStore.projects.find(
        (p) => p._id.toString() === id.toString() && p.userId.toString() === userId.toString()
      );
      if (!project) return res.status(404).json({ message: 'Project not found' });
      project.isDeleted = false;
      project.updatedAt = new Date();
      return res.json({ message: 'Project restored', project });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id/permanent
export const permanentDeleteProject = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;

    if (getDBStatus()) {
      await Project.deleteOne({ _id: id, userId });
      await Script.deleteOne({ projectId: id });
      await Scene.deleteMany({ projectId: id });
      await Character.deleteMany({ projectId: id });
      await StoryBeat.deleteMany({ projectId: id });
      return res.json({ message: 'Project permanently deleted' });
    } else {
      memoryStore.projects = memoryStore.projects.filter(
        (p) => !(p._id.toString() === id.toString() && p.userId.toString() === userId.toString())
      );
      return res.json({ message: 'Project permanently deleted' });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/use-template
export const createFromTemplate = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { templateName, genre, format, sampleScript } = req.body;

    const title = `${templateName || 'New Project'} - ${new Date().toLocaleDateString()}`;

    const authorName = req.user?.displayName || req.user?.name || 'Author';
    const titlePageData = {
      enabled: true,
      title: title,
      writtenBy: 'written by',
      author: authorName,
      address: req.user?.address || '',
      phone: req.user?.phone || '',
      email: req.user?.email || ''
    };

    if (getDBStatus()) {
      const project = await Project.create({
        userId,
        title,
        logline: `A captivating ${genre || 'Feature'} screenplay template.`,
        genre: genre || 'Drama',
        format: format || 'Feature Film',
        lastOpenedAt: new Date(),
        titlePage: titlePageData
      });

      await Script.create({
        projectId: project._id,
        content: sampleScript || `EXT. TEMPLATE LOCATION - DAY\n\nYour cinematic scene begins here.`,
        wordCount: 150,
        pageCount: 2
      });

      return res.status(201).json({ project });
    } else {
      const pId = 'proj_tmpl_' + Date.now();
      const newProj = {
        _id: pId,
        userId: userId.toString(),
        title,
        logline: `A captivating ${genre || 'Feature'} screenplay template.`,
        genre: genre || 'Drama',
        format: format || 'Feature Film',
        status: 'In Progress',
        isFavorite: false,
        isArchived: false,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastOpenedAt: new Date(),
        titlePage: titlePageData
      };
      memoryStore.projects.push(newProj);
      memoryStore.scripts.push({
        _id: 'scr_' + Date.now(),
        projectId: pId,
        content: sampleScript || `EXT. TEMPLATE LOCATION - DAY\n\nYour cinematic scene begins here.`,
        version: 1,
        wordCount: 150,
        pageCount: 2,
        updatedAt: new Date()
      });
      return res.status(201).json({ project: newProj });
    }
  } catch (error) {
    next(error);
  }
};

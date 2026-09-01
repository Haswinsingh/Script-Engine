import { Script } from '../models/Script.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/scripts/project/:projectId
export const getScriptByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (getDBStatus()) {
      let script = await Script.findOne({ projectId });
      if (!script) {
        script = await Script.create({
          projectId,
          content: `INT. MAIN LOCATION - DAY\n\nAction description goes here.\n\nCHARACTER\n(parenthetical)\nDialogue text goes here.`
        });
      }
      return res.json({ script });
    } else {
      let script = memoryStore.scripts.find((s) => s.projectId.toString() === projectId.toString());
      if (!script) {
        script = {
          _id: 'scr_' + Date.now(),
          projectId,
          content: `INT. MAIN LOCATION - DAY\n\nAction description goes here.\n\nCHARACTER\n(parenthetical)\nDialogue text goes here.`,
          version: 1,
          wordCount: 18,
          pageCount: 1,
          updatedAt: new Date()
        };
        memoryStore.scripts.push(script);
      }
      return res.json({ script });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/scripts/project/:projectId (Autosave endpoint)
export const saveScript = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { content, wordCount, pageCount } = req.body;

    const computedWords = wordCount || (content ? content.trim().split(/\s+/).length : 0);
    const computedPages = pageCount || Math.max(1, Math.ceil((content ? content.length : 0) / 1800));

    if (getDBStatus()) {
      let script = await Script.findOneAndUpdate(
        { projectId },
        {
          content,
          wordCount: computedWords,
          pageCount: computedPages,
          $inc: { version: 1 }
        },
        { new: true, upsert: true }
      );

      // Touch project lastOpenedAt and updatedAt
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() });

      return res.json({
        message: 'Script saved successfully',
        script,
        savedAt: new Date()
      });
    } else {
      let script = memoryStore.scripts.find((s) => s.projectId.toString() === projectId.toString());
      if (!script) {
        script = {
          _id: 'scr_' + Date.now(),
          projectId,
          content,
          version: 1,
          wordCount: computedWords,
          pageCount: computedPages,
          updatedAt: new Date()
        };
        memoryStore.scripts.push(script);
      } else {
        script.content = content;
        script.wordCount = computedWords;
        script.pageCount = computedPages;
        script.version += 1;
        script.updatedAt = new Date();
      }

      const proj = memoryStore.projects.find((p) => p._id.toString() === projectId.toString());
      if (proj) proj.updatedAt = new Date();

      return res.json({
        message: 'Script saved successfully',
        script,
        savedAt: new Date()
      });
    }
  } catch (error) {
    next(error);
  }
};

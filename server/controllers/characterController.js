import { Character } from '../models/Character.js';
import { Project } from '../models/Project.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/characters/project/:projectId
export const getCharactersByProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (getDBStatus()) {
      const characters = await Character.find({ projectId }).sort({ createdAt: 1 });
      return res.json({ characters });
    } else {
      const characters = memoryStore.characters.filter((c) => c.projectId.toString() === projectId.toString());
      return res.json({ characters });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/characters/project/:projectId
export const createCharacter = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { name, age, role, personality, motivation, goal, conflict, backstory, arc } = req.body;

    if (!name) return res.status(400).json({ message: 'Character name is required' });

    if (getDBStatus()) {
      const character = await Character.create({
        projectId,
        name,
        age: age || '30s',
        role: role || 'Supporting',
        personality: personality || '',
        motivation: motivation || '',
        goal: goal || '',
        conflict: conflict || '',
        backstory: backstory || '',
        arc: arc || ''
      });
      await Project.findByIdAndUpdate(projectId, { updatedAt: new Date() });
      return res.status(201).json({ character });
    } else {
      const newChar = {
        _id: 'chr_' + Date.now(),
        projectId,
        name,
        age: age || '30s',
        role: role || 'Supporting',
        personality: personality || '',
        motivation: motivation || '',
        goal: goal || '',
        conflict: conflict || '',
        backstory: backstory || '',
        arc: arc || '',
        createdAt: new Date()
      };
      memoryStore.characters.push(newChar);
      const proj = memoryStore.projects.find(p => p._id.toString() === projectId.toString());
      if (proj) proj.updatedAt = new Date();
      return res.status(201).json({ character: newChar });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/characters/:id
export const updateCharacter = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const character = await Character.findByIdAndUpdate(id, req.body, { new: true });
      if (character) await Project.findByIdAndUpdate(character.projectId, { updatedAt: new Date() });
      return res.json({ character });
    } else {
      const character = memoryStore.characters.find((c) => c._id.toString() === id.toString());
      if (character) {
        Object.assign(character, req.body);
        const proj = memoryStore.projects.find(p => p._id.toString() === character.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ character });
    }
  } catch (error) {
    next(error);
  }
};

// DELETE /api/characters/:id
export const deleteCharacter = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      const character = await Character.findByIdAndDelete(id);
      if (character) await Project.findByIdAndUpdate(character.projectId, { updatedAt: new Date() });
      return res.json({ message: 'Character deleted' });
    } else {
      const character = memoryStore.characters.find((c) => c._id.toString() === id.toString());
      memoryStore.characters = memoryStore.characters.filter((c) => c._id.toString() !== id.toString());
      if (character) {
        const proj = memoryStore.projects.find(p => p._id.toString() === character.projectId.toString());
        if (proj) proj.updatedAt = new Date();
      }
      return res.json({ message: 'Character deleted' });
    }
  } catch (error) {
    next(error);
  }
};

// POST /api/characters/generate-ai
export const generateAICharacter = async (req, res, next) => {
  try {
    const { role = 'Protagonist', genre = 'Sci-Fi', archetype = 'Visionary' } = req.body;

    const names = ['Kaelen Vance', 'Dr. Mara Sterling', 'Jaxson Thorne', 'Elena Rostova', 'Orion Chen'];
    const name = names[Math.floor(Math.random() * names.length)];

    const aiCharacterData = {
      name,
      age: '34',
      role,
      personality: `Brilliant, intense, driven by relentless pursuit of truth in a ${genre} universe.`,
      motivation: 'To uncover the suppressed origin of the quantum core.',
      goal: 'Stabilize the time energy field before atmospheric decay.',
      conflict: 'Storn between loyalty to the agency and protecting innocent lives.',
      backstory: 'Former lead researcher at Titan Dynamics who went underground after discovering temporal breaches.',
      arc: 'Transitions from solitary skeptic to courageous leader willing to sacrifice everything.'
    };

    return res.json({ character: aiCharacterData });
  } catch (error) {
    next(error);
  }
};

import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { Script } from '../models/Script.js';
import { Scene } from '../models/Scene.js';
import { Character } from '../models/Character.js';
import { StoryBeat } from '../models/StoryBeat.js';
import { Note } from '../models/Note.js';
import { connectDB, getDBStatus, memoryStore } from '../config/db.js';

export const seedDatabase = async () => {
  console.log('[Seed] Verifying demo data...');

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  const demoUser = {
    _id: new mongoose.Types.ObjectId('65c000000000000000000001'),
    name: 'Alex Rivera',
    email: 'alex@scriptengine.ai',
    passwordHash,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    preferences: { theme: 'dark', fontSize: 14, autosave: true, notifications: true }
  };

  const demoProject = {
    _id: new mongoose.Types.ObjectId('65c000000000000000000002'),
    userId: demoUser._id,
    title: 'CHRONO: THE QUANTUM INITIATIVE',
    logline: 'When a temporal researcher discovers anomalous resonance in the core matrix, she must race across fractured timelines before atmospheric decay erases human civilization.',
    description: 'High-concept sci-fi feature film exploring quantum ethics and temporal paradoxes.',
    genre: 'Sci-Fi',
    format: 'Feature Film',
    language: 'English',
    targetDuration: '115 mins',
    status: 'In Progress',
    isFavorite: true,
    isArchived: false,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastOpenedAt: new Date()
  };

  const demoScript = {
    _id: new mongoose.Types.ObjectId('65c000000000000000000003'),
    projectId: demoProject._id,
    content: `EXT. QUANTUM RESEARCH LAB - NIGHT (2088)

Rain hammers against the reinforced carbon-glass facade. Pulsing neon blue conduit lines run along the high-tech ceiling. DR. AELIA VANE (30s) stands before the humming singularity core.

AELIA
If the energy matrix stabilizes at 99.4%, the temporal wave isn't just a simulation... it's a doorway.

KAI (40s), lead engineer, frantically types into holographic keypads suspended in mid-air.

KAI
The quantum decay rate is cascading! We have less than forty seconds before containment collapses!

INT. CONTAINMENT CHAMBER - CONTINUOUS

A blinding cyan flash ignites from the center ring. Digital particles ignite and swirl around the core... forming the exact signature of the SCRIPT ENGINE matrix.

AELIA
(smiling faintly)
Hold your position. History is about to begin.`,
    version: 4,
    wordCount: 142,
    pageCount: 2,
    updatedAt: new Date()
  };

  const demoScenes = [
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000004'),
      projectId: demoProject._id,
      sceneNumber: 1,
      heading: 'EXT. QUANTUM RESEARCH LAB - NIGHT (2088)',
      location: 'EXTERIOR LAB',
      time: 'NIGHT',
      summary: 'Aelia and Kai monitor the opening energy surge of the quantum core during a thunderstorm.',
      characters: ['AELIA', 'KAI'],
      order: 1
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000005'),
      projectId: demoProject._id,
      sceneNumber: 2,
      heading: 'INT. CONTAINMENT CHAMBER - CONTINUOUS',
      location: 'INTERIOR CHAMBER',
      time: 'CONTINUOUS',
      summary: 'The singularity ring reaches critical mass as digital cyan particles converge into a temporal gateway.',
      characters: ['AELIA', 'KAI'],
      order: 2
    }
  ];

  const demoCharacters = [
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000006'),
      projectId: demoProject._id,
      name: 'Dr. Aelia Vane',
      age: '34',
      role: 'Protagonist',
      personality: 'Brilliant, unyielding, driven by relentless pursuit of temporal truth.',
      motivation: 'Save human history from timeline overwrite.',
      goal: 'Stabilize the core before atmospheric decay.',
      conflict: 'Storn between saving her lost brother or preserving the master timeline.'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000007'),
      projectId: demoProject._id,
      name: 'Kai Vance',
      age: '42',
      role: 'Lead Engineer',
      personality: 'Pragmatic, cautious, fiercely loyal friend.',
      motivation: 'Ensure the safety of the laboratory team.',
      goal: 'Maintain containment parameters under pressure.'
    }
  ];

  const demoStoryBeats = [
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000008'),
      projectId: demoProject._id,
      act: 'Act I',
      title: 'The Singularity Experiment',
      description: 'Dr. Aelia Vane initiates trial sequence #94 at midnight, uncovering anomalous temporal resonance.',
      type: 'Inciting Incident',
      pageStart: 1,
      pageEnd: 3,
      color: '#00E5FF',
      tags: ['#setup', '#sci-fi'],
      storyline: 'Main Plot',
      character: 'Dr. Aelia Vane',
      location: 'Quantum Research Lab',
      order: 0
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000009'),
      projectId: demoProject._id,
      act: 'Act I',
      title: 'Kai Discovers the Core Leak',
      description: 'Senior engineer Kai detects thermal runaway in the secondary cooling manifold.',
      type: 'Major Beat',
      pageStart: 5,
      pageEnd: 6,
      color: '#3B82F6',
      tags: ['#conflict'],
      storyline: 'Main Plot',
      character: 'Kai',
      location: 'Control Room',
      order: 1
    },
    {
      _id: new mongoose.Types.ObjectId('65c00000000000000000001a'),
      projectId: demoProject._id,
      act: 'Act II',
      title: 'Corporate Enforcer Ambush',
      description: 'Armed security operatives breach the sub-level trying to seize the temporal drive.',
      type: 'Plot Point 1',
      pageStart: 12,
      pageEnd: 15,
      color: '#EF4444',
      tags: ['#action', '#chase'],
      storyline: 'Main Plot',
      character: 'Commander Vance',
      location: 'Sub-level Corridor',
      order: 2
    },
    {
      _id: new mongoose.Types.ObjectId('65c00000000000000000001b'),
      projectId: demoProject._id,
      act: 'Act II',
      title: 'The Alternate Timeline Glimpse',
      description: 'Aelia triggers an emergency rift that reveals a burning skyline 20 years in the future.',
      type: 'Midpoint',
      pageStart: 35,
      pageEnd: 37,
      color: '#A855F7',
      tags: ['#twist', '#vision'],
      storyline: 'Character Arc',
      character: 'Dr. Aelia Vane',
      location: 'The Temporal Threshold',
      order: 3
    },
    {
      _id: new mongoose.Types.ObjectId('65c00000000000000000001c'),
      projectId: demoProject._id,
      act: 'Act III',
      title: 'Collapsing the Horizon',
      description: 'Final showdown at the singularity core to seal the rift before atmospheric decay is irreversible.',
      type: 'Climax',
      pageStart: 72,
      pageEnd: 76,
      color: '#F59E0B',
      tags: ['#climax', '#resolution'],
      storyline: 'Main Plot',
      character: 'Dr. Aelia Vane & Kai',
      location: 'Singularity Chamber',
      order: 4
    },
    // Brainstorm / Unassigned Beats
    {
      _id: new mongoose.Types.ObjectId('65c00000000000000000001d'),
      projectId: demoProject._id,
      act: null,
      title: 'Secret encrypted transmission from 2108',
      description: 'A fragmented radio transmission warning about the paradox cascade.',
      type: 'Idea',
      pageStart: null,
      pageEnd: null,
      color: '#10B981',
      tags: ['#clue', '#mystery'],
      storyline: 'Mystery',
      order: 0
    },
    {
      _id: new mongoose.Types.ObjectId('65c00000000000000000001e'),
      projectId: demoProject._id,
      act: null,
      title: 'Betrayal over the memory drive',
      description: 'Someone close to Aelia has been leaking encrypted telemetries to the syndicate.',
      type: 'Twist Idea',
      pageStart: null,
      pageEnd: null,
      color: '#EC4899',
      tags: ['#betrayal'],
      storyline: 'Character Arc',
      order: 1
    }
  ];

  const demoNotes = [
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000010'),
      projectId: demoProject._id,
      userId: demoUser._id,
      title: 'Visual Motif Note',
      content: 'Maintain high contrast cyan and deep purple lighting in all laboratory scenes to reflect SCRIPT ENGINE branding.',
      isPinned: true
    }
  ];

  if (getDBStatus()) {
    try {
      // Check if demo user already exists - NEVER delete existing users or data!
      const existingDemoUser = await User.findOne({ email: demoUser.email.toLowerCase() });
      if (!existingDemoUser) {
        await User.create(demoUser);
        console.log('[Seed] Demo user created:', demoUser.email);
      } else {
        console.log('[Seed] Demo user already exists. Preserving all existing users.');
      }

      // Check if demo project already exists
      const existingDemoProject = await Project.findById(demoProject._id);
      if (!existingDemoProject) {
        await Project.create(demoProject);
        await Script.create(demoScript);
        await Scene.insertMany(demoScenes);
        await Character.insertMany(demoCharacters);
        await StoryBeat.insertMany(demoStoryBeats);
        await Note.insertMany(demoNotes);
        console.log('[Seed] Demo project and assets initialized.');
      } else {
        console.log('[Seed] Demo project already exists. Preserving all existing project data.');
      }

      console.log('[Seed] Database verification complete.');
    } catch (e) {
      console.warn('[Seed] Seed verification warning:', e.message);
    }
  } else {
    if (memoryStore.users.length === 0) {
      memoryStore.users = [demoUser];
      memoryStore.projects = [demoProject];
      memoryStore.scripts = [demoScript];
      memoryStore.scenes = demoScenes;
      memoryStore.characters = demoCharacters;
      memoryStore.storyBeats = demoStoryBeats;
      memoryStore.notes = demoNotes;
      console.log('In-Memory Store initialized with demo data.');
    }
  }
};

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
import { CatalogItem } from '../models/CatalogItem.js';
import { ProductionPerson } from '../models/ProductionPerson.js';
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

  const demoCatalog = [
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000021'),
      projectId: demoProject._id,
      name: 'Vintage Desk Lamp',
      category: 'Props',
      description: 'Art Deco brass finish lamp for Dr. Vane’s private quantum observation desk.',
      itemCode: 'PROP-012',
      priority: 'High',
      status: 'Confirmed',
      associatedScenes: ['Scene 1', 'Scene 2'],
      shootDays: ['Day 1', 'Day 2'],
      quantity: 1,
      responsibleDepartment: 'Art Department',
      assignedPerson: 'Rohan Sharma',
      estimatedCost: 2500,
      actualCost: 2400,
      vendor: 'Vintage Antiques Hub',
      notes: 'Requires warm amber LED bulb matching 2700K color temperature.'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000022'),
      projectId: demoProject._id,
      name: 'Aelia Quantum Coat',
      category: 'Wardrobe',
      description: 'Charcoal weather-treated tactical coat with high collar and cyan luminescence trim.',
      itemCode: 'WARD-004',
      priority: 'Critical',
      status: 'In Use',
      associatedScenes: ['Scene 1', 'Scene 2'],
      associatedCharacters: ['AELIA'],
      shootDays: ['Day 1', 'Day 2', 'Day 3'],
      quantity: 2,
      responsibleDepartment: 'Costume & Wardrobe',
      assignedPerson: 'Meera Sen',
      estimatedCost: 4000,
      actualCost: 4200,
      vendor: 'CineWardrobe Studios',
      notes: 'Hero jacket and stunt double duplicate ready on set.'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000023'),
      projectId: demoProject._id,
      name: 'Containment Core Chamber',
      category: 'Locations',
      description: 'Industrial high-voltage testing facility standing stage with neon conduit matrix.',
      itemCode: 'LOC-001',
      priority: 'Critical',
      status: 'Confirmed',
      associatedScenes: ['Scene 1', 'Scene 2'],
      shootDays: ['Day 1', 'Day 2'],
      quantity: 1,
      responsibleDepartment: 'Locations',
      assignedPerson: 'Suresh Menon',
      estimatedCost: 10000,
      actualCost: 9500,
      vendor: 'NeoFilm Stages Complex',
      notes: 'Sound-dampened soundstage with 3-phase 440V distribution.'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000024'),
      projectId: demoProject._id,
      name: 'ARRI Alexa Mini LF Package A',
      category: 'Equipment',
      description: 'Full frame cinema camera with Signature Prime lenses and wireless Teradek feed.',
      itemCode: 'EQP-001',
      priority: 'Critical',
      status: 'Rented',
      associatedScenes: ['Scene 1', 'Scene 2'],
      shootDays: ['Day 1', 'Day 2', 'Day 3'],
      quantity: 1,
      responsibleDepartment: 'Camera',
      assignedPerson: 'Priya Kulkarni',
      estimatedCost: 15000,
      actualCost: 14500,
      rentalCost: 14500,
      vendor: 'Prime Optics Rental Corp',
      notes: 'Insured under production equipment float policy.'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000025'),
      projectId: demoProject._id,
      name: 'Atmospheric Rain FX Rig',
      category: 'Special Effects (SFX)',
      description: 'High-pressure continuous rain truss with overhead diffusers outside glass facade.',
      itemCode: 'SFX-007',
      priority: 'High',
      status: 'Required',
      associatedScenes: ['Scene 1'],
      shootDays: ['Day 1'],
      quantity: 1,
      responsibleDepartment: 'Special Effects (SFX)',
      assignedPerson: 'Vikram Joshi',
      estimatedCost: 6000,
      actualCost: 0,
      vendor: 'HydroFX Dynamics',
      notes: 'Water drainage catchment channels inspected.'
    }
  ];

  const demoPeople = [
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000031'),
      projectId: demoProject._id,
      type: 'cast',
      name: 'Aarav Singhania',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      email: 'aarav@creativecast.com',
      phone: '+91 98200 12345',
      status: 'Confirmed',
      characterName: 'KAI',
      characterType: 'Lead',
      actingCategory: 'Lead Actor',
      languages: ['English', 'Hindi'],
      skills: ['Combat', 'Stunt Driving', 'Teleprompter'],
      agentName: 'Apex Talent Agency',
      agentEmail: 'talent@apex.agency',
      assignedScenes: ['Scene 1', 'Scene 2'],
      shootDays: ['Day 1', 'Day 2', 'Day 3'],
      callTime: '06:30 AM',
      contractStatus: 'Signed',
      dailyRate: 15000,
      totalCost: 45000,
      notes: 'Requires 45 mins makeup for cybernetic ocular prosthetic.'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000032'),
      projectId: demoProject._id,
      type: 'cast',
      name: 'Meera Sen',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      email: 'meera.sen@cinemaarts.com',
      phone: '+91 98331 67890',
      status: 'Confirmed',
      characterName: 'AELIA',
      characterType: 'Lead',
      actingCategory: 'Lead Actor',
      languages: ['English', 'French', 'Bengali'],
      skills: ['Method Acting', 'Scuba', 'Classical Vocals'],
      agentName: 'Global Artists Management',
      agentEmail: 'contact@gam.com',
      assignedScenes: ['Scene 1', 'Scene 2'],
      shootDays: ['Day 1', 'Day 2', 'Day 3'],
      callTime: '06:00 AM',
      contractStatus: 'Signed',
      dailyRate: 18000,
      totalCost: 54000,
      notes: 'Lead protagonist. All wardrobe tests approved.'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000033'),
      projectId: demoProject._id,
      type: 'crew',
      name: 'Suresh Nair',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      email: 'suresh.director@scriptengine.ai',
      phone: '+91 98110 54321',
      status: 'Confirmed',
      department: 'Direction',
      jobTitle: 'Film Director',
      experience: '14 Years',
      specialization: 'High-concept Sci-Fi & Psychological Thrillers',
      assignedResponsibilities: 'Principal direction, dramatic blocking, performance coaching',
      shootDays: ['Day 1', 'Day 2', 'Day 3', 'Day 4'],
      dailyRate: 25000,
      totalCost: 100000,
      contractStatus: 'Signed',
      callTime: '06:00 AM'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000034'),
      projectId: demoProject._id,
      type: 'crew',
      name: 'Priya Kulkarni',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      email: 'priya.dop@opticslab.in',
      phone: '+91 98450 99887',
      status: 'Confirmed',
      department: 'Cinematography',
      jobTitle: 'Director of Photography (DoP)',
      experience: '9 Years',
      specialization: 'Anamorphic framing, neon contrast lighting',
      assignedResponsibilities: 'Lighting design, camera movement, LUT supervision',
      shootDays: ['Day 1', 'Day 2', 'Day 3'],
      dailyRate: 20000,
      totalCost: 60000,
      contractStatus: 'Signed',
      callTime: '06:30 AM'
    },
    {
      _id: new mongoose.Types.ObjectId('65c000000000000000000035'),
      projectId: demoProject._id,
      type: 'vendor',
      name: 'Prime Optics Rental Corp',
      companyName: 'Prime Optics Rental Corp',
      contactPerson: 'David Chen',
      email: 'rentals@primeoptics.com',
      phone: '+91 98765 43210',
      status: 'Confirmed',
      businessCategory: 'Equipment Rentals',
      website: 'https://primeoptics.com',
      servicesProvided: 'Cinema cameras, anamorphic lenses, wireless monitors, grip trucks',
      quotationAmount: 50000,
      agreedAmount: 48000,
      paymentStatus: 'Partial',
      paymentTerms: '50% Advance, balance on wrap',
      notes: 'Primary equipment partner for CHRONO feature film.'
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
        await CatalogItem.insertMany(demoCatalog);
        await ProductionPerson.insertMany(demoPeople);
        console.log('[Seed] Demo project, catalog and people initialized.');
      } else {
        console.log('[Seed] Demo project already exists. Preserving all existing project data.');
        const catCount = await CatalogItem.countDocuments({ projectId: demoProject._id });
        if (catCount === 0) {
          await CatalogItem.insertMany(demoCatalog);
          console.log('[Seed] Seeded initial catalog assets.');
        }
        const pplCount = await ProductionPerson.countDocuments({ projectId: demoProject._id });
        if (pplCount === 0) {
          await ProductionPerson.insertMany(demoPeople);
          console.log('[Seed] Seeded initial cast, crew & vendors.');
        }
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
      memoryStore.catalogItems = demoCatalog;
      memoryStore.people = demoPeople;
      console.log('In-Memory Store initialized with demo data.');
    }
  }
};

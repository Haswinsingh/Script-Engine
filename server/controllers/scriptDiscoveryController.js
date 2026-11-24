import { ScriptDiscoveryItem } from '../models/ScriptDiscoveryItem.js';
import { SavedScript } from '../models/SavedScript.js';
import { SearchHistory } from '../models/SearchHistory.js';
import { Project } from '../models/Project.js';
import { Scene } from '../models/Scene.js';
import { getDBStatus, memoryStore } from '../config/db.js';
import { executeScriptDiscoverySearch, getScriptSearchSuggestions } from '../services/scriptSearchService.js';
import { VERIFIED_DISCOVERY_SCRIPTS } from '../seed/scriptDiscoverySeed.js';

// Pre-populate memory fallback if empty
if (!memoryStore.scriptDiscoveryItems || memoryStore.scriptDiscoveryItems.length === 0) {
  memoryStore.scriptDiscoveryItems = VERIFIED_DISCOVERY_SCRIPTS.map((item, idx) => ({
    _id: `disc_${idx + 1}`,
    ...item
  }));
}

// Category taxonomy definition
export const DISCOVERY_CATEGORIES = [
  {
    id: 'cinema',
    name: 'Cinema & Screenplay',
    subcategories: [
      'Feature Film Screenplays',
      'Short Film Scripts',
      'Hollywood Screenplays',
      'Indian Cinema Screenplays',
      'Tamil Cinema Scripts',
      'Telugu Cinema Scripts',
      'Malayalam Cinema Scripts',
      'Kannada Cinema Scripts',
      'Hindi Cinema Scripts',
      'Web Series Scripts',
      'TV Serial Scripts',
      'Animation Scripts',
      'Documentary Scripts',
      'Experimental Film Scripts'
    ]
  },
  {
    id: 'theatre',
    name: 'Theatre & Stage Plays',
    subcategories: [
      'Drama',
      'Comedy',
      'Tragedy',
      'Historical Plays',
      'Mythological Plays',
      'One-Act Plays',
      'Street Plays',
      'Stage Performances',
      'Monologues',
      'Two-Person Plays',
      'School and College Plays'
    ]
  },
  {
    id: 'story',
    name: 'Story & Dialogue Writing',
    subcategories: [
      'Short Stories',
      'Story Outlines',
      'Character Dialogues',
      'Romantic Dialogues',
      'Comedy Dialogues',
      'Emotional Dialogues',
      'Action Dialogues',
      'Motivational Dialogues',
      'Narration Scripts',
      'Voice-Over Scripts',
      'Character Monologues',
      'Scene-Wise Scripts'
    ]
  },
  {
    id: 'presentation',
    name: 'Presentation & Speech',
    subcategories: [
      'Business Presentation Scripts',
      'Seminar Scripts',
      'Conference Speeches',
      'Keynote Speeches',
      'Welcome Addresses',
      'Vote of Thanks',
      'Anchoring Scripts',
      'Debate Scripts',
      'Educational Presentation Scripts',
      'Product Launch Scripts',
      'Public Speaking Scripts'
    ]
  },
  {
    id: 'news',
    name: 'News & Journalism',
    subcategories: [
      'News Anchor Scripts',
      'News Bulletin Scripts',
      'Breaking News Scripts',
      'Field Reporter Scripts',
      'Live Reporting Scripts',
      'Interview Scripts',
      'News Debate Scripts',
      'Weather Reporting Scripts',
      'Sports News Scripts',
      'Political Reporting Scripts',
      'Documentary Journalism'
    ]
  },
  {
    id: 'digital',
    name: 'Digital Media & Entertainment',
    subcategories: [
      'YouTube Video Scripts',
      'Podcast Scripts',
      'Instagram Reels Scripts',
      'Advertisement Scripts',
      'Promotional Video Scripts',
      'Corporate Video Scripts',
      'Explainer Video Scripts',
      'Educational Videos',
      'Social Media Content',
      'Radio Jingles',
      'Radio Program Scripts'
    ]
  }
];

// GET /api/discovery/categories
export const getCategories = async (req, res) => {
  return res.json({ categories: DISCOVERY_CATEGORIES });
};

// GET /api/discovery/search
export const searchScripts = async (req, res, next) => {
  try {
    const {
      q = '',
      category = 'All',
      contentType = 'All',
      genre = 'All',
      language = 'All',
      availability = 'All',
      sort = 'relevance',
      page = 1,
      limit = 24
    } = req.query;

    const data = await executeScriptDiscoverySearch({
      query: q,
      category,
      contentType,
      genre,
      language,
      availability,
      sort,
      page,
      limit
    });

    // Record search history if user is logged in
    if (req.user && q && q.trim().length > 1) {
      try {
        const userId = req.user._id || req.user.id;
        if (getDBStatus()) {
          await SearchHistory.create({
            userId,
            query: q.trim(),
            category,
            resultsCount: data.total
          });
        }
      } catch (err) {}
    }

    return res.json(data);
  } catch (error) {
    next(error);
  }
};

// GET /api/discovery/suggestions
export const getSuggestions = async (req, res, next) => {
  try {
    const { q = '' } = req.query;
    const suggestions = await getScriptSearchSuggestions(q);
    return res.json({ suggestions });
  } catch (error) {
    next(error);
  }
};

// GET /api/discovery/home
export const getDiscoveryHome = async (req, res, next) => {
  try {
    if (!getDBStatus()) {
      const items = memoryStore.scriptDiscoveryItems || [];
      return res.json({
        trending: items.slice(0, 6),
        popularScreenplays: items.filter((i) => i.contentType === 'Screenplay').slice(0, 6),
        theatrePlays: items.filter((i) => i.category === 'Theatre & Stage Plays').slice(0, 6),
        speeches: items.filter((i) => i.category === 'Presentation & Speech').slice(0, 6),
        newsAndJournalism: items.filter((i) => i.category === 'News & Journalism').slice(0, 6),
        publicDomain: items.filter((i) => i.availability === 'Public Domain').slice(0, 6)
      });
    }

    const [
      trending,
      popularScreenplays,
      theatrePlays,
      dialogues,
      speeches,
      newsScripts,
      publicDomain
    ] = await Promise.all([
      ScriptDiscoveryItem.find({ trending: true }).limit(6).lean(),
      ScriptDiscoveryItem.find({ contentType: 'Screenplay' }).sort({ viewsCount: -1 }).limit(6).lean(),
      ScriptDiscoveryItem.find({ category: 'Theatre & Stage Plays' }).limit(6).lean(),
      ScriptDiscoveryItem.find({ category: 'Story & Dialogue Writing' }).limit(6).lean(),
      ScriptDiscoveryItem.find({ category: 'Presentation & Speech' }).limit(6).lean(),
      ScriptDiscoveryItem.find({ category: 'News & Journalism' }).limit(6).lean(),
      ScriptDiscoveryItem.find({ availability: 'Public Domain' }).limit(6).lean()
    ]);

    return res.json({
      trending: trending.length > 0 ? trending : popularScreenplays.slice(0, 6),
      popularScreenplays,
      theatrePlays,
      dialogues,
      speeches,
      newsScripts,
      publicDomain
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/discovery/script/:id
export const getScriptDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    let script = null;
    if (getDBStatus()) {
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        script = await ScriptDiscoveryItem.findById(id).lean();
        if (script) {
          // Increment views
          await ScriptDiscoveryItem.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } });
        }
      }
    } else {
      script = (memoryStore.scriptDiscoveryItems || []).find((i) => i._id.toString() === id);
    }

    if (!script) {
      // Check if it's an external item passed via client or search service
      return res.status(404).json({ message: 'Script not found in repository.' });
    }

    // Fetch 4 related scripts
    let related = [];
    if (getDBStatus()) {
      related = await ScriptDiscoveryItem.find({
        _id: { $ne: script._id },
        category: script.category
      })
        .limit(4)
        .lean();
    }

    return res.json({ script, related });
  } catch (error) {
    next(error);
  }
};

// POST /api/discovery/save
export const saveScriptReference = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const {
      scriptId,
      title,
      author,
      category,
      subcategory,
      contentType,
      genre,
      language,
      year,
      sourceWebsite,
      sourceUrl,
      availability,
      isDownloadable,
      canImport,
      description,
      excerpt,
      collectionName = 'Favorites',
      personalNotes = '',
      tags = []
    } = req.body;

    if (!title || !scriptId) {
      return res.status(400).json({ message: 'Title and script ID are required.' });
    }

    if (!getDBStatus()) {
      const existing = (memoryStore.savedScripts || []).find(
        (s) => s.userId.toString() === userId.toString() && s.scriptId === scriptId
      );
      if (existing) {
        existing.collectionName = collectionName;
        existing.personalNotes = personalNotes;
        return res.json({ message: 'Saved script updated.', savedScript: existing });
      }
      const newSaved = {
        _id: `saved_${Date.now()}`,
        userId,
        scriptId,
        title,
        author,
        category,
        subcategory,
        contentType,
        genre,
        language,
        year,
        sourceWebsite,
        sourceUrl,
        availability,
        isDownloadable,
        canImport,
        description,
        excerpt,
        collectionName,
        personalNotes,
        tags,
        createdAt: new Date()
      };
      memoryStore.savedScripts.push(newSaved);
      return res.status(201).json({ message: 'Script saved to your library.', savedScript: newSaved });
    }

    const savedScript = await SavedScript.findOneAndUpdate(
      { userId, scriptId },
      {
        userId,
        scriptId,
        title,
        author,
        category,
        subcategory,
        contentType,
        genre,
        language,
        year,
        sourceWebsite,
        sourceUrl,
        availability,
        isDownloadable,
        canImport,
        description,
        excerpt,
        collectionName,
        personalNotes,
        tags
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Increment saveCount on original item if internal
    if (scriptId.match(/^[0-9a-fA-F]{24}$/)) {
      await ScriptDiscoveryItem.findByIdAndUpdate(scriptId, { $inc: { saveCount: 1 } });
    }

    return res.status(201).json({ message: 'Script saved to your library.', savedScript });
  } catch (error) {
    next(error);
  }
};

// GET /api/discovery/saved
export const getSavedScripts = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { collection } = req.query;

    if (!getDBStatus()) {
      let list = (memoryStore.savedScripts || []).filter(
        (s) => s.userId.toString() === userId.toString()
      );
      if (collection && collection !== 'All') {
        list = list.filter((s) => s.collectionName === collection);
      }
      const collections = [...new Set((memoryStore.savedScripts || []).map((s) => s.collectionName || 'Favorites'))];
      return res.json({ savedScripts: list, collections });
    }

    const query = { userId };
    if (collection && collection !== 'All') {
      query.collectionName = collection;
    }

    const [savedScripts, distinctCollections] = await Promise.all([
      SavedScript.find(query).sort({ createdAt: -1 }).lean(),
      SavedScript.distinct('collectionName', { userId })
    ]);

    return res.json({
      savedScripts,
      collections: distinctCollections.length > 0 ? distinctCollections : ['Favorites']
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/discovery/saved/:id
export const removeSavedScript = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;

    if (!getDBStatus()) {
      memoryStore.savedScripts = (memoryStore.savedScripts || []).filter(
        (s) => s._id.toString() !== id || s.userId.toString() !== userId.toString()
      );
      return res.json({ message: 'Script reference removed from library.' });
    }

    await SavedScript.findOneAndDelete({ _id: id, userId });
    return res.json({ message: 'Script reference removed from library.' });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/discovery/saved/:id
export const updateSavedScript = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;
    const { personalNotes, collectionName, tags } = req.body;

    if (!getDBStatus()) {
      const item = (memoryStore.savedScripts || []).find((s) => s._id.toString() === id && s.userId.toString() === userId.toString());
      if (item) {
        if (personalNotes !== undefined) item.personalNotes = personalNotes;
        if (collectionName !== undefined) item.collectionName = collectionName;
        if (tags !== undefined) item.tags = tags;
      }
      return res.json({ message: 'Saved script updated.', savedScript: item });
    }

    const updated = await SavedScript.findOneAndUpdate(
      { _id: id, userId },
      { $set: { personalNotes, collectionName, tags } },
      { new: true }
    );

    return res.json({ message: 'Saved script updated.', savedScript: updated });
  } catch (error) {
    next(error);
  }
};

// POST /api/discovery/import/:id
// Import authorized public domain / permitted script into a user project
export const importScriptToProject = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { id } = req.params;
    const { targetProjectId, projectTitle } = req.body;

    let scriptItem = null;
    if (getDBStatus()) {
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        scriptItem = await ScriptDiscoveryItem.findById(id).lean();
      }
    } else {
      scriptItem = (memoryStore.scriptDiscoveryItems || []).find((i) => i._id.toString() === id);
    }

    if (!scriptItem) {
      return res.status(404).json({ message: 'Script resource not found for import.' });
    }

    if (!scriptItem.canImport && scriptItem.availability !== 'Public Domain' && scriptItem.availability !== 'Creative Commons') {
      return res.status(403).json({
        message: 'This script is an external reference and cannot be directly cloned without licensing permission. Please refer to the original source link.'
      });
    }

    let destinationProject = null;

    if (targetProjectId) {
      destinationProject = await Project.findOne({ _id: targetProjectId, userId });
    } else {
      // Create new imported study project
      const newTitle = projectTitle || `[Study] ${scriptItem.title}`;
      if (getDBStatus()) {
        destinationProject = await Project.create({
          userId,
          title: newTitle,
          logline: scriptItem.description || `Imported screenplay study for ${scriptItem.title}`,
          genre: scriptItem.genre || 'Drama',
          format: scriptItem.contentType || 'Screenplay'
        });
      }
    }

    if (!destinationProject) {
      return res.status(400).json({ message: 'Unable to resolve destination project.' });
    }

    // Create opening scene with the permitted excerpt
    if (getDBStatus() && destinationProject) {
      await Scene.create({
        projectId: destinationProject._id,
        sceneNumber: 1,
        heading: `EXT. ${scriptItem.title.toUpperCase()} - DAY`,
        location: 'LOCATION INTRO',
        timeOfDay: 'DAY',
        content: scriptItem.excerpt || scriptItem.fullContent || `Opening scene transcription from ${scriptItem.title}. Source: ${scriptItem.sourceWebsite}.`
      });
    }

    return res.status(201).json({
      message: `Script successfully imported to project "${destinationProject.title}".`,
      projectId: destinationProject._id
    });
  } catch (error) {
    next(error);
  }
};

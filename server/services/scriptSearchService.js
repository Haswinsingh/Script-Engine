import { ScriptDiscoveryItem } from '../models/ScriptDiscoveryItem.js';
import { getDBStatus, memoryStore } from '../config/db.js';
import { VERIFIED_DISCOVERY_SCRIPTS } from '../seed/scriptDiscoverySeed.js';

// Pre-populate memory fallback with verified scripts
if (!memoryStore.scriptDiscoveryItems || memoryStore.scriptDiscoveryItems.length === 0) {
  memoryStore.scriptDiscoveryItems = VERIFIED_DISCOVERY_SCRIPTS.map((item, idx) => ({
    _id: `disc_${idx + 1}`,
    ...item
  }));
}

// Simple in-memory cache with TTL (15 minutes)
const searchCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;

function getCached(key) {
  const item = searchCache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    searchCache.delete(key);
    return null;
  }
  return item.data;
}

function setCache(key, data) {
  if (searchCache.size > 200) {
    // Evict oldest entries
    const firstKey = searchCache.keys().next().value;
    searchCache.delete(firstKey);
  }
  searchCache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS
  });
}

/**
 * Fetch public domain drama and stage scripts from Project Gutenberg (Gutendex API)
 */
async function fetchGutenbergScripts(query) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const url = `https://gutendex.com/books/?search=${encodeURIComponent(query)}&topic=drama`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) return [];
    const data = await response.json();
    if (!data.results || !Array.isArray(data.results)) return [];

    return data.results.slice(0, 8).map((book) => {
      const author = book.authors && book.authors.length > 0 ? book.authors[0].name.replace(/, /g, ' ') : 'Classic Playwright';
      const webUrl = book.formats && (book.formats['text/html'] || book.formats['text/plain; charset=utf-8'] || `https://www.gutenberg.org/ebooks/${book.id}`);

      return {
        _id: `gutenberg_${book.id}`,
        id: `gutenberg_${book.id}`,
        title: book.title,
        category: 'Theatre & Stage Plays',
        subcategory: 'Historical Plays',
        contentType: 'Stage Play',
        genre: 'Drama',
        language: book.languages && book.languages.includes('en') ? 'English' : 'English',
        author,
        year: 'Public Domain Classic',
        sourceWebsite: 'Project Gutenberg',
        sourceUrl: webUrl,
        availability: 'Public Domain',
        isDownloadable: true,
        canImport: true,
        description: `Full public domain theatre play: ${book.title} by ${author}. Distributed by Project Gutenberg library.`,
        excerpt: `[Scene starts. Dramatis Personae and original stage directions documented in Project Gutenberg edition #${book.id}]`,
        tags: ['Gutenberg', 'Public Domain', 'Classic Play', 'Theatre'],
        isExternal: true
      };
    });
  } catch (err) {
    // Graceful fallback if Gutenberg API is slow or offline
    return [];
  }
}

/**
 * Fetch public screenplay archives, radio bulletins & speeches from Internet Archive API
 */
async function fetchInternetArchiveScripts(query) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const qParam = encodeURIComponent(`(${query}) AND (mediatype:texts OR mediatype:audio) AND (subject:screenplay OR subject:script OR subject:drama OR subject:speech)`);
    const url = `https://archive.org/advancedsearch.php?q=${qParam}&fl[]=identifier,title,creator,year,description,mediatype,licenseurl&rows=8&page=1&output=json`;
    
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) return [];
    const data = await response.json();
    if (!data.response || !data.response.docs || !Array.isArray(data.response.docs)) return [];

    return data.response.docs.map((doc) => {
      const isPublic = doc.licenseurl || true;
      return {
        _id: `archive_${doc.identifier}`,
        id: `archive_${doc.identifier}`,
        title: doc.title || query,
        category: 'Cinema & Screenplay',
        subcategory: 'Feature Film Screenplays',
        contentType: 'Screenplay',
        genre: 'Drama',
        language: 'English',
        author: doc.creator || 'Archived Writer',
        year: doc.year ? String(doc.year) : 'Archived',
        sourceWebsite: 'Internet Archive',
        sourceUrl: `https://archive.org/details/${doc.identifier}`,
        availability: doc.licenseurl ? 'Creative Commons' : 'Public Domain',
        isDownloadable: true,
        canImport: true,
        description: doc.description ? (typeof doc.description === 'string' ? doc.description.substring(0, 180) : 'Archived public script resource.') : 'Archived public script preserved by Internet Archive.',
        excerpt: `Archived script document identifier: ${doc.identifier}. Preserved in open public digital archive.`,
        tags: ['Internet Archive', 'Public Access', 'Screenplay Archive'],
        isExternal: true
      };
    });
  } catch (err) {
    // Graceful fallback
    return [];
  }
}

/**
 * Search local verified Script Discovery database in MongoDB
 */
async function searchInternalDatabase(query, filters = {}, sortOption = 'relevance', skip = 0, limit = 20) {
  if (!getDBStatus()) {
    // Fallback to in-memory store
    let items = memoryStore.scriptDiscoveryItems || [];
    if (query) {
      const qLower = query.toLowerCase();
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(qLower) ||
          i.author.toLowerCase().includes(qLower) ||
          i.description.toLowerCase().includes(qLower) ||
          (i.subcategory && i.subcategory.toLowerCase().includes(qLower)) ||
          (i.tags && i.tags.some((t) => t.toLowerCase().includes(qLower)))
      );
    }
    if (filters.category && filters.category !== 'All') {
      items = items.filter((i) => i.category === filters.category);
    }
    if (filters.contentType && filters.contentType !== 'All') {
      items = items.filter((i) => i.contentType === filters.contentType);
    }
    if (filters.genre && filters.genre !== 'All') {
      items = items.filter((i) => i.genre === filters.genre);
    }
    if (filters.language && filters.language !== 'All') {
      items = items.filter((i) => i.language === filters.language);
    }
    if (filters.availability && filters.availability !== 'All') {
      items = items.filter((i) => i.availability === filters.availability);
    }
    return {
      total: items.length,
      results: items.slice(skip, skip + limit)
    };
  }

  const mongoFilter = {};

  if (query && query.trim().length > 0) {
    const regex = new RegExp(query.trim(), 'i');
    mongoFilter.$or = [
      { title: regex },
      { author: regex },
      { subcategory: regex },
      { description: regex },
      { tags: regex },
      { sourceWebsite: regex },
      { excerpt: regex }
    ];
  }

  if (filters.category && filters.category !== 'All') {
    mongoFilter.category = filters.category;
  }
  if (filters.contentType && filters.contentType !== 'All') {
    mongoFilter.contentType = filters.contentType;
  }
  if (filters.genre && filters.genre !== 'All') {
    mongoFilter.genre = filters.genre;
  }
  if (filters.language && filters.language !== 'All') {
    mongoFilter.language = filters.language;
  }
  if (filters.availability && filters.availability !== 'All') {
    mongoFilter.availability = filters.availability;
  }

  let sortCriteria = { createdAt: -1 };
  if (sortOption === 'recent') {
    sortCriteria = { year: -1, createdAt: -1 };
  } else if (sortOption === 'title_asc') {
    sortCriteria = { title: 1 };
  } else if (sortOption === 'views') {
    sortCriteria = { viewsCount: -1 };
  }

  const [total, results] = await Promise.all([
    ScriptDiscoveryItem.countDocuments(mongoFilter),
    ScriptDiscoveryItem.find(mongoFilter).sort(sortCriteria).skip(skip).limit(limit).lean()
  ]);

  return { total, results };
}

/**
 * Unified Discovery Search Engine Orchestrator
 */
export async function executeScriptDiscoverySearch({
  query = '',
  category = 'All',
  contentType = 'All',
  genre = 'All',
  language = 'All',
  availability = 'All',
  sort = 'relevance',
  page = 1,
  limit = 24
}) {
  const cacheKey = JSON.stringify({ query, category, contentType, genre, language, availability, sort, page, limit });
  const cached = getCached(cacheKey);
  if (cached) {
    return cached;
  }

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const filters = { category, contentType, genre, language, availability };

  // 1. Search indexed local MongoDB database
  const { total: internalTotal, results: internalResults } = await searchInternalDatabase(
    query,
    filters,
    sort,
    skip,
    Number(limit)
  );

  let combinedResults = [...internalResults];

  // 2. If query is provided, federate across external internet archives when appropriate
  if (query && query.trim().length >= 2 && page == 1) {
    try {
      const [gutenbergResults, archiveResults] = await Promise.all([
        (category === 'All' || category === 'Theatre & Stage Plays') ? fetchGutenbergScripts(query) : Promise.resolve([]),
        (category === 'All' || category === 'Cinema & Screenplay') ? fetchInternetArchiveScripts(query) : Promise.resolve([])
      ]);

      const externalResults = [...gutenbergResults, ...archiveResults];

      // Filter external results against user selected filters
      const filteredExternal = externalResults.filter((item) => {
        if (filters.category !== 'All' && item.category !== filters.category) return false;
        if (filters.contentType !== 'All' && item.contentType !== filters.contentType) return false;
        if (filters.genre !== 'All' && item.genre !== filters.genre) return false;
        if (filters.availability !== 'All' && item.availability !== filters.availability) return false;
        return true;
      });

      // Deduplicate by title
      const existingTitles = new Set(combinedResults.map((r) => r.title.toLowerCase().trim()));
      filteredExternal.forEach((ext) => {
        if (!existingTitles.has(ext.title.toLowerCase().trim())) {
          combinedResults.push(ext);
          existingTitles.add(ext.title.toLowerCase().trim());
        }
      });
    } catch (e) {
      // Continue with internal results if external fetch has an issue
    }
  }

  const finalResponse = {
    results: combinedResults,
    total: Math.max(combinedResults.length, internalTotal),
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(Math.max(combinedResults.length, internalTotal) / Number(limit)),
    query,
    filters
  };

  setCache(cacheKey, finalResponse);
  return finalResponse;
}

/**
 * Get instant autocomplete suggestions
 */
export async function getScriptSearchSuggestions(prefix) {
  if (!prefix || prefix.trim().length === 0) return [];
  const regex = new RegExp(`^${prefix.trim()}`, 'i');
  const anywhereRegex = new RegExp(prefix.trim(), 'i');

  if (!getDBStatus()) {
    const items = memoryStore.scriptDiscoveryItems || [];
    const matched = items
      .filter((i) => anywhereRegex.test(i.title) || anywhereRegex.test(i.author))
      .slice(0, 8)
      .map((i) => ({ title: i.title, author: i.author, category: i.category, subcategory: i.subcategory }));
    return matched;
  }

  const items = await ScriptDiscoveryItem.find({
    $or: [{ title: anywhereRegex }, { author: anywhereRegex }, { subcategory: anywhereRegex }]
  })
    .select('title author category subcategory contentType')
    .limit(8)
    .lean();

  return items;
}

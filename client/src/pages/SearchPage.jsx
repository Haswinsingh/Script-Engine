import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSearch } from '../context/SearchContext';
import {
  Compass,
  Search,
  Filter,
  SlidersHorizontal,
  X,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Download,
  BookOpen,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Film,
  Theater,
  MessageSquare,
  Mic,
  Tv,
  PlaySquare,
  Check,
  Plus,
  Trash2,
  Share2,
  FileText,
  FolderPlus,
  Info,
  Clock,
  Layers,
  ChevronRight,
  Globe
} from 'lucide-react';

const CATEGORIES = [
  { id: 'All', label: 'All Categories', icon: Globe },
  { id: 'Cinema & Screenplay', label: 'Cinema & Screenplays', icon: Film },
  { id: 'Theatre & Stage Plays', label: 'Theatre & Stage Plays', icon: Theater },
  { id: 'Story & Dialogue Writing', label: 'Story & Dialogues', icon: MessageSquare },
  { id: 'Presentation & Speech', label: 'Presentation & Speeches', icon: Mic },
  { id: 'News & Journalism', label: 'News & Journalism', icon: Tv },
  { id: 'Digital Media & Entertainment', label: 'Digital Media', icon: PlaySquare }
];

const CONTENT_TYPES = [
  'All',
  'Screenplay',
  'Stage Play',
  'Dialogue',
  'Story',
  'Presentation',
  'Speech',
  'News Script',
  'Reporter Script',
  'Podcast',
  'Advertisement'
];

const GENRES = [
  'All',
  'Action',
  'Adventure',
  'Romance',
  'Comedy',
  'Thriller',
  'Horror',
  'Drama',
  'Mystery',
  'Science Fiction',
  'Fantasy',
  'Historical',
  'Documentary',
  'Educational'
];

const LANGUAGES = [
  'All',
  'English',
  'Tamil',
  'Hindi',
  'Telugu',
  'Malayalam',
  'Kannada'
];

const SOURCES = [
  'All',
  'Public Domain',
  'Creative Commons',
  'Officially Published',
  'Educational Fair Use',
  'External Reference'
];

export const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isLight } = useTheme();
  const { addRecentSearch } = useSearch();

  // URL state sync
  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'All';
  const selectedIdParam = searchParams.get('id') || null;

  // View Mode: 'discovery' (feed/search) | 'saved' (my library)
  const [activeView, setActiveView] = useState('discovery');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [activeCategory, setActiveCategory] = useState(categoryParam);
  const [contentType, setContentType] = useState('All');
  const [genre, setGenre] = useState('All');
  const [language, setLanguage] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [sortBy, setSortBy] = useState('relevance');
  const [page, setPage] = useState(1);

  // Data State
  const [results, setResults] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [discoveryHome, setDiscoveryHome] = useState(null);
  const [loadingHome, setLoadingHome] = useState(true);

  // Saved Library State
  const [savedScripts, setSavedScripts] = useState([]);
  const [savedCollections, setSavedCollections] = useState(['Favorites']);
  const [activeCollection, setActiveCollection] = useState('All');
  const [loadingSaved, setLoadingSaved] = useState(false);

  // Modals State
  const [selectedScript, setSelectedScript] = useState(null);
  const [scriptDetails, setScriptDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [savingScript, setSavingScript] = useState(null);
  const [saveCollectionName, setSaveCollectionName] = useState('Favorites');
  const [savePersonalNotes, setSavePersonalNotes] = useState('');
  const [savedSuccessMsg, setSavedSuccessMsg] = useState('');

  const [importingScript, setImportingScript] = useState(null);
  const [userProjects, setUserProjects] = useState([]);
  const [targetProjectId, setTargetProjectId] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [importSuccessMsg, setImportSuccessMsg] = useState('');

  // Fetch Discovery Home feed on mount
  useEffect(() => {
    const fetchHome = async () => {
      setLoadingHome(true);
      try {
        const data = await api.get('/discovery/home');
        setDiscoveryHome(data);
      } catch (e) {
      } finally {
        setLoadingHome(false);
      }
    };
    fetchHome();
  }, []);

  // Sync state if URL query changes
  useEffect(() => {
    if (queryParam !== searchQuery) {
      setSearchQuery(queryParam);
    }
    if (categoryParam !== activeCategory) {
      setActiveCategory(categoryParam);
    }
  }, [queryParam, categoryParam]);

  // Execute Search when filters or query change
  useEffect(() => {
    if (!searchQuery && activeCategory === 'All' && contentType === 'All' && genre === 'All' && language === 'All' && availability === 'All') {
      setResults([]);
      setTotalResults(0);
      return;
    }

    const executeSearch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          q: searchQuery,
          category: activeCategory,
          contentType,
          genre,
          language,
          availability,
          sort: sortBy,
          page,
          limit: 20
        });

        const data = await api.get(`/discovery/search?${params.toString()}`);
        setResults(data.results || []);
        setTotalResults(data.total || 0);

        if (searchQuery) {
          addRecentSearch(searchQuery);
        }
      } catch (err) {
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const debounced = setTimeout(executeSearch, 250);
    return () => clearTimeout(debounced);
  }, [searchQuery, activeCategory, contentType, genre, language, availability, sortBy, page]);

  // Handle direct script ID in URL
  useEffect(() => {
    if (selectedIdParam) {
      fetchScriptDetails(selectedIdParam);
    }
  }, [selectedIdParam]);

  // Fetch Saved Scripts Library
  const fetchSavedScripts = async () => {
    if (!user) return;
    setLoadingSaved(true);
    try {
      const data = await api.get('/discovery/saved');
      setSavedScripts(data.savedScripts || []);
      setSavedCollections(data.collections || ['Favorites']);
    } catch (e) {
    } finally {
      setLoadingSaved(false);
    }
  };

  useEffect(() => {
    if (activeView === 'saved') {
      fetchSavedScripts();
    }
  }, [activeView]);

  // Fetch Script Details
  const fetchScriptDetails = async (id) => {
    setLoadingDetails(true);
    setSelectedScript({ _id: id });
    try {
      const data = await api.get(`/discovery/script/${id}`);
      setScriptDetails(data);
    } catch (e) {
      // If external or mock
      setScriptDetails(null);
    } finally {
      setLoadingDetails(false);
    }
  };

  // Open Save Modal
  const handleOpenSaveModal = (script) => {
    setSavingScript(script);
    setSaveCollectionName('Favorites');
    setSavePersonalNotes('');
    setSavedSuccessMsg('');
  };

  // Submit Save
  const handleConfirmSave = async (e) => {
    e.preventDefault();
    if (!savingScript) return;

    try {
      await api.post('/discovery/save', {
        scriptId: savingScript._id || savingScript.id,
        title: savingScript.title,
        author: savingScript.author,
        category: savingScript.category,
        subcategory: savingScript.subcategory,
        contentType: savingScript.contentType,
        genre: savingScript.genre,
        language: savingScript.language,
        year: savingScript.year,
        sourceWebsite: savingScript.sourceWebsite,
        sourceUrl: savingScript.sourceUrl,
        availability: savingScript.availability,
        isDownloadable: savingScript.isDownloadable,
        canImport: savingScript.canImport,
        description: savingScript.description,
        excerpt: savingScript.excerpt,
        collectionName: saveCollectionName || 'Favorites',
        personalNotes: savePersonalNotes
      });

      setSavedSuccessMsg('Script reference saved to your library!');
      setTimeout(() => {
        setSavingScript(null);
        setSavedSuccessMsg('');
        if (activeView === 'saved') fetchSavedScripts();
      }, 1200);
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving script reference.');
    }
  };

  // Remove Saved Script
  const handleRemoveSaved = async (id) => {
    if (!window.confirm('Remove this saved script from your personal library?')) return;
    try {
      await api.delete(`/discovery/saved/${id}`);
      setSavedScripts((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {}
  };

  // Open Import Modal
  const handleOpenImportModal = async (script) => {
    setImportingScript(script);
    setTargetProjectId('');
    setImportSuccessMsg('');
    try {
      const res = await api.get('/projects');
      setUserProjects(res.projects || []);
    } catch (e) {
      setUserProjects([]);
    }
  };

  // Submit Import
  const handleConfirmImport = async (e) => {
    e.preventDefault();
    if (!importingScript) return;
    setImportLoading(true);

    try {
      const res = await api.post(`/discovery/import/${importingScript._id || importingScript.id}`, {
        targetProjectId: targetProjectId || undefined,
        projectTitle: `[Study] ${importingScript.title}`
      });

      setImportSuccessMsg(res.message || 'Script imported successfully!');
      setTimeout(() => {
        setImportingScript(null);
        setImportSuccessMsg('');
        if (res.projectId) {
          navigate(`/projects/${res.projectId}/editor`);
        }
      }, 1400);
    } catch (err) {
      alert(err.response?.data?.message || 'Import permission error.');
    } finally {
      setImportLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ q: searchQuery, category: activeCategory });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchParams({});
    setResults([]);
  };

  // Check if active search filter is applied
  const isFiltered = activeCategory !== 'All' || contentType !== 'All' || genre !== 'All' || language !== 'All' || availability !== 'All';

  const resetFilters = () => {
    setActiveCategory('All');
    setContentType('All');
    setGenre('All');
    setLanguage('All');
    setAvailability('All');
    setSortBy('relevance');
  };

  return (
    <div className="studio-app-root">
      <Navbar />

      <div className="studio-workspace-container">
        <Sidebar />

        <main className="discovery-main-workspace">
          {/* Top Hero Section */}
          <div className="discovery-hero-card">
            <div className="discovery-hero-header">
              <div className="hero-badge">
                <Sparkles size={14} />
                <span>GLOBAL SCRIPT DISCOVERY ENGINE</span>
              </div>
              <h1 className="discovery-title">Discover Screenplays, Plays & Speeches</h1>
              <p className="discovery-subtitle">
                Search thousands of publicly accessible feature screenplays, regional Indian cinema, stage plays, historical speeches, news bulletins and writer resources.
              </p>
            </div>

            {/* Main Discovery Search Input */}
            <form onSubmit={handleSearchSubmit} className="discovery-search-form">
              <div className="discovery-input-box">
                <Search size={18} className="search-icon" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by screenplay title, writer, play, speech, dialogue or topic..."
                  className="discovery-input"
                  aria-label="Search script repository"
                />
                {searchQuery && (
                  <button type="button" onClick={handleClearSearch} className="clear-btn">
                    <X size={16} />
                  </button>
                )}
              </div>
              <button type="submit" className="discovery-search-btn">
                <span>Discover</span>
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Category Navigation Pills */}
            <div className="discovery-category-pill-bar" role="tablist">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setSearchParams({ q: searchQuery, category: cat.id });
                    }}
                    className={`discovery-cat-tab ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={14} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* View Switcher Bar & Filters Row */}
          <div className="discovery-toolbar">
            <div className="view-mode-tabs">
              <button
                type="button"
                onClick={() => setActiveView('discovery')}
                className={`view-mode-btn ${activeView === 'discovery' ? 'active' : ''}`}
              >
                <Compass size={16} />
                <span>Discovery & Search</span>
                {totalResults > 0 && <span className="count-badge">{totalResults}</span>}
              </button>

              <button
                type="button"
                onClick={() => setActiveView('saved')}
                className={`view-mode-btn ${activeView === 'saved' ? 'active' : ''}`}
              >
                <Bookmark size={16} />
                <span>My Script Library</span>
                {savedScripts.length > 0 && <span className="count-badge">{savedScripts.length}</span>}
              </button>
            </div>

            {activeView === 'discovery' && (
              <div className="filter-controls-row">
                {/* Content Type Filter */}
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="discovery-select-filter"
                  aria-label="Filter Content Type"
                >
                  <option value="All">All Content Types</option>
                  {CONTENT_TYPES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {/* Genre Filter */}
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="discovery-select-filter"
                  aria-label="Filter Genre"
                >
                  <option value="All">All Genres</option>
                  {GENRES.filter((g) => g !== 'All').map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>

                {/* Language Filter */}
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="discovery-select-filter"
                  aria-label="Filter Language"
                >
                  <option value="All">All Languages</option>
                  {LANGUAGES.filter((l) => l !== 'All').map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>

                {/* Availability / License Filter */}
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="discovery-select-filter"
                  aria-label="Filter Availability"
                >
                  <option value="All">All Licenses</option>
                  {SOURCES.filter((s) => s !== 'All').map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>

                {/* Sort Option */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="discovery-select-filter sort-select"
                  aria-label="Sort by"
                >
                  <option value="relevance">Sort: Relevance</option>
                  <option value="recent">Sort: Recently Published</option>
                  <option value="title_asc">Sort: Title A–Z</option>
                </select>

                {isFiltered && (
                  <button type="button" onClick={resetFilters} className="reset-filters-btn">
                    Reset
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ========================================================
              ACTIVE VIEW 1: DISCOVERY & SEARCH RESULTS
              ======================================================== */}
          {activeView === 'discovery' && (
            <>
              {/* If search query or filters are active: SHOW RESULTS */}
              {(searchQuery || isFiltered) ? (
                <div className="discovery-results-section">
                  <div className="results-status-bar">
                    <span className="results-count-text">
                      Showing <strong>{results.length}</strong> of <strong>{totalResults}</strong> discovered writing resources
                    </span>
                    {searchQuery && (
                      <span className="results-query-indicator">
                        Keyword: "{searchQuery}"
                      </span>
                    )}
                  </div>

                  {loading ? (
                    <div className="discovery-loading-grid">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="discovery-skeleton-card" />
                      ))}
                    </div>
                  ) : results.length > 0 ? (
                    <div className="discovery-results-grid">
                      {results.map((item) => (
                        <div key={item._id || item.id} className="script-result-card">
                          <div className="card-top-row script-card__metadata">
                            <span className="category-tag">{item.category}</span>
                            <span className={`availability-badge license-badge ${item.availability?.toLowerCase().replace(/\s+/g, '-')}`}>
                              {item.availability}
                            </span>
                          </div>

                          <h3 className="script-card-title">{item.title}</h3>

                          <div className="script-metadata-row">
                            <span className="author-text">by <strong>{item.author}</strong></span>
                            {item.year && <span className="year-text">({item.year})</span>}
                          </div>

                          <div className="script-tags-row">
                            <span className="sub-tag">{item.contentType}</span>
                            <span className="sub-tag">{item.genre}</span>
                            <span className="sub-tag language-tag">{item.language}</span>
                            <span className="source-link-tag">{item.sourceWebsite}</span>
                          </div>

                          <p className="script-card-description">
                            {item.description}
                          </p>

                          {item.excerpt && (
                            <div className="script-card-excerpt">
                              <span className="excerpt-label">PREVIEW EXCERPT:</span>
                              <p className="excerpt-text">{item.excerpt}</p>
                            </div>
                          )}

                          <div className="card-actions-bar">
                            <button
                              type="button"
                              onClick={() => fetchScriptDetails(item._id || item.id)}
                              className="action-pill-btn primary"
                            >
                              <BookOpen size={14} />
                              <span>Details</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenSaveModal(item)}
                              className="action-pill-btn secondary"
                              title="Save to Library"
                            >
                              <Bookmark size={14} />
                              <span>Save</span>
                            </button>

                            {item.canImport && (
                              <button
                                type="button"
                                onClick={() => handleOpenImportModal(item)}
                                className="action-pill-btn import-btn"
                                title="Import into Script Engine Project"
                              >
                                <Download size={14} />
                                <span>Import</span>
                              </button>
                            )}

                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="action-pill-btn external"
                              title={`Open on ${item.sourceWebsite}`}
                            >
                              <ExternalLink size={14} />
                              <span>Source</span>
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="discovery-empty-state">
                      <BookOpen size={44} className="empty-icon" />
                      <h3>No scripts matched your criteria</h3>
                      <p>Try clearing filters or searching for famous screenplays, playwrights, speeches, or reporting scripts.</p>
                      <button type="button" onClick={resetFilters} className="empty-reset-btn">
                        Reset All Filters
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* DISCOVERY HOMEPAGE (When no search query is active) */
                <div className="discovery-homepage-sections">
                  {/* Trending Scripts Carousel */}
                  {discoveryHome?.trending && discoveryHome.trending.length > 0 && (
                    <div className="discovery-home-block">
                      <div className="block-header">
                        <div className="block-title-row">
                          <TrendingUp size={18} className="block-icon" />
                          <h2>Trending Screenplays & Scripts</h2>
                        </div>
                        <span className="block-caption">Most referenced scripts across global writing networks</span>
                      </div>

                      <div className="curated-grid">
                        {discoveryHome.trending.map((script) => (
                          <div key={script._id} className="curated-script-card">
                            <div className="card-badge-row script-card__metadata">
                              <span className="category-tag">{script.subcategory || script.category}</span>
                              <span className={`availability-badge license-badge ${script.availability?.toLowerCase().replace(/\s+/g, '-')}`}>
                                {script.availability}
                              </span>
                            </div>
                            <h4 className="curated-title">{script.title}</h4>
                            <div className="curated-author">by {script.author} ({script.year})</div>
                            <p className="curated-desc">{script.description}</p>
                            <div className="curated-footer">
                              <span className="curated-source">{script.sourceWebsite}</span>
                              <button
                                type="button"
                                onClick={() => fetchScriptDetails(script._id)}
                                className="curated-view-btn"
                              >
                                <span>Explore</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Indian Cinema Screenplays Spotlight */}
                  {discoveryHome?.popularScreenplays && (
                    <div className="discovery-home-block" style={{ marginTop: 32 }}>
                      <div className="block-header">
                        <div className="block-title-row">
                          <Film size={18} className="block-icon" />
                          <h2>Indian Cinema & Regional Screenplays</h2>
                        </div>
                        <span className="block-caption">Tamil, Telugu, Malayalam, Kannada & Hindi cinema benchmarks</span>
                      </div>

                      <div className="curated-grid">
                        {discoveryHome.popularScreenplays.map((script) => (
                          <div key={script._id} className="curated-script-card">
                            <div className="card-badge-row script-card__metadata">
                              <span className="category-tag">{script.language} • {script.subcategory}</span>
                            </div>
                            <h4 className="curated-title">{script.title}</h4>
                            <div className="curated-author">by {script.author} ({script.year})</div>
                            <p className="curated-desc">{script.description}</p>
                            <div className="curated-footer">
                              <span className="curated-source">{script.sourceWebsite}</span>
                              <button
                                type="button"
                                onClick={() => fetchScriptDetails(script._id)}
                                className="curated-view-btn"
                              >
                                <span>Explore</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Public Domain & Theatre Plays */}
                  {discoveryHome?.theatrePlays && (
                    <div className="discovery-home-block" style={{ marginTop: 32 }}>
                      <div className="block-header">
                        <div className="block-title-row">
                          <Theater size={18} className="block-icon" />
                          <h2>Theatre, Stage Plays & Public Domain Classics</h2>
                        </div>
                        <span className="block-caption">Authorized public domain drama archives and historical classics</span>
                      </div>

                      <div className="curated-grid">
                        {discoveryHome.theatrePlays.map((script) => (
                          <div key={script._id} className="curated-script-card">
                            <div className="card-badge-row script-card__metadata">
                              <span className="category-tag">Stage Play</span>
                              <span className="availability-badge license-badge public-domain">Public Domain</span>
                            </div>
                            <h4 className="curated-title">{script.title}</h4>
                            <div className="curated-author">by {script.author}</div>
                            <p className="curated-desc">{script.description}</p>
                            <div className="curated-footer">
                              <span className="curated-source">{script.sourceWebsite}</span>
                              <button
                                type="button"
                                onClick={() => fetchScriptDetails(script._id)}
                                className="curated-view-btn"
                              >
                                <span>Read & Import</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Historical Speeches & News Scripts */}
                  {discoveryHome?.speeches && (
                    <div className="discovery-home-block" style={{ marginTop: 32 }}>
                      <div className="block-header">
                        <div className="block-title-row">
                          <Mic size={18} className="block-icon" />
                          <h2>Keynote Speeches & Broadcast Journalism Scripts</h2>
                        </div>
                        <span className="block-caption">Historic public addresses, keynote pitch decks & teleprompter scripts</span>
                      </div>

                      <div className="curated-grid">
                        {discoveryHome.speeches.map((script) => (
                          <div key={script._id} className="curated-script-card">
                            <div className="card-badge-row script-card__metadata">
                              <span className="category-tag">{script.contentType}</span>
                              <span className={`availability-badge license-badge ${script.availability?.toLowerCase().replace(/\s+/g, '-')}`}>
                                {script.availability}
                              </span>
                            </div>
                            <h4 className="curated-title">{script.title}</h4>
                            <div className="curated-author">by {script.author}</div>
                            <p className="curated-desc">{script.description}</p>
                            <div className="curated-footer">
                              <span className="curated-source">{script.sourceWebsite}</span>
                              <button
                                type="button"
                                onClick={() => fetchScriptDetails(script._id)}
                                className="curated-view-btn"
                              >
                                <span>Explore</span>
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* ========================================================
              ACTIVE VIEW 2: MY SAVED SCRIPT LIBRARY
              ======================================================== */}
          {activeView === 'saved' && (
            <div className="saved-library-section">
              <div className="library-header-row">
                <div>
                  <h2 className="library-title">My Saved Script References</h2>
                  <p className="library-subtitle">
                    Organize your personal reading lists, external research bookmarks, and screenplay study notes.
                  </p>
                </div>

                {/* Collection Filter Pills */}
                <div className="collection-filter-pills">
                  <button
                    type="button"
                    onClick={() => setActiveCollection('All')}
                    className={`collection-pill ${activeCollection === 'All' ? 'active' : ''}`}
                  >
                    All Collections ({savedScripts.length})
                  </button>
                  {savedCollections.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setActiveCollection(col)}
                      className={`collection-pill ${activeCollection === col ? 'active' : ''}`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>

              {loadingSaved ? (
                <div className="discovery-loading-grid">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="discovery-skeleton-card" />
                  ))}
                </div>
              ) : savedScripts.length > 0 ? (
                <div className="saved-scripts-grid">
                  {savedScripts
                    .filter((s) => activeCollection === 'All' || s.collectionName === activeCollection)
                    .map((item) => (
                      <div key={item._id} className="saved-script-card">
                        <div className="saved-card-header">
                          <span className="collection-badge">{item.collectionName || 'Favorites'}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSaved(item._id)}
                            className="remove-saved-btn"
                            title="Remove from library"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <h3 className="saved-card-title">{item.title}</h3>
                        <div className="saved-author-text">by {item.author} ({item.year || 'Script'})</div>

                        <div className="script-tags-row" style={{ marginTop: 8 }}>
                          <span className="sub-tag">{item.category}</span>
                          <span className="sub-tag">{item.language}</span>
                          <span className="source-link-tag">{item.sourceWebsite}</span>
                        </div>

                        {item.personalNotes && (
                          <div className="saved-personal-notes">
                            <span className="notes-label">MY STUDY NOTES:</span>
                            <p className="notes-text">{item.personalNotes}</p>
                          </div>
                        )}

                        <div className="saved-card-footer">
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="source-btn"
                          >
                            <ExternalLink size={13} />
                            <span>Open Source Link</span>
                          </a>

                          {item.canImport && (
                            <button
                              type="button"
                              onClick={() => handleOpenImportModal(item)}
                              className="import-saved-btn"
                            >
                              <Download size={13} />
                              <span>Import to Project</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="discovery-empty-state">
                  <Bookmark size={44} className="empty-icon" />
                  <h3>Your script library is empty</h3>
                  <p>Save scripts while browsing the Discovery Engine to build your personal reading and screenplay study collection.</p>
                  <button
                    type="button"
                    onClick={() => setActiveView('discovery')}
                    className="empty-action-btn"
                  >
                    Browse Global Discovery Engine
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              MODAL 1: SCRIPT DETAIL PREVIEW MODAL
              ======================================================== */}
          {selectedScript && (
            <div
              className="discovery-modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setSelectedScript(null);
                  setScriptDetails(null);
                }
              }}
            >
              <div className="discovery-detail-dialog" role="dialog" aria-modal="true">
                <div className="dialog-header">
                  <div>
                    <span className="dialog-category-badge">{scriptDetails?.script?.category || 'Script Resource'}</span>
                    <h2 className="dialog-title">{scriptDetails?.script?.title || 'Script Overview'}</h2>
                    <div className="dialog-author-row">
                      <span>by <strong>{scriptDetails?.script?.author}</strong></span>
                      {scriptDetails?.script?.year && <span>• ({scriptDetails.script.year})</span>}
                      <span>• {scriptDetails?.script?.genre}</span>
                      <span>• Language: <strong>{scriptDetails?.script?.language}</strong></span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedScript(null);
                      setScriptDetails(null);
                    }}
                    className="dialog-close-btn"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="dialog-body">
                  <div className="detail-meta-pills">
                    <span className={`availability-badge license-badge ${scriptDetails?.script?.availability?.toLowerCase().replace(/\s+/g, '-')}`}>
                      License: {scriptDetails?.script?.availability}
                    </span>
                    <span className="source-website-pill">
                      Source: <strong>{scriptDetails?.script?.sourceWebsite}</strong>
                    </span>
                    {scriptDetails?.script?.canImport && (
                      <span className="can-import-pill">✓ Workspace Import Authorized</span>
                    )}
                  </div>

                  <div className="dialog-synopsis-section">
                    <h3>Overview & Synopsis</h3>
                    <p>{scriptDetails?.script?.description || 'No description provided.'}</p>
                  </div>

                  {scriptDetails?.script?.excerpt && (
                    <div className="dialog-excerpt-section">
                      <h3>Permitted Excerpt Preview</h3>
                      <pre className="script-excerpt-box">{scriptDetails.script.excerpt}</pre>
                    </div>
                  )}

                  {/* Copyright Notice */}
                  <div className="copyright-notice-box">
                    <Info size={16} className="notice-icon" />
                    <div>
                      <strong>Usage & Fair Use Attribution:</strong> Script Engine respects copyright. Full screenplays remain property of their respective creators and copyright owners. Content is referenced via official repositories and public domain archives under educational fair use guidelines.
                    </div>
                  </div>

                  {/* Related Scripts */}
                  {scriptDetails?.related && scriptDetails.related.length > 0 && (
                    <div className="dialog-related-section">
                      <h3>Related Discovered Scripts</h3>
                      <div className="related-scripts-row">
                        {scriptDetails.related.map((rel) => (
                          <div
                            key={rel._id}
                            onClick={() => fetchScriptDetails(rel._id)}
                            className="related-script-chip"
                          >
                            <span className="chip-title">{rel.title}</span>
                            <span className="chip-author">by {rel.author}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="dialog-footer">
                  <div className="dialog-footer-left">
                    <button
                      type="button"
                      onClick={() => handleOpenSaveModal(scriptDetails?.script)}
                      className="dialog-btn secondary"
                    >
                      <Bookmark size={15} />
                      <span>Save to Library</span>
                    </button>

                    {scriptDetails?.script?.canImport && (
                      <button
                        type="button"
                        onClick={() => handleOpenImportModal(scriptDetails.script)}
                        className="dialog-btn import"
                      >
                        <Download size={15} />
                        <span>Import into Project</span>
                      </button>
                    )}
                  </div>

                  {scriptDetails?.script?.sourceUrl && (
                    <a
                      href={scriptDetails.script.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dialog-btn primary"
                    >
                      <ExternalLink size={15} />
                      <span>Open on {scriptDetails.script.sourceWebsite}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              MODAL 2: SAVE SCRIPT REFERENCE MODAL
              ======================================================== */}
          {savingScript && (
            <div
              className="discovery-modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setSavingScript(null);
              }}
            >
              <div className="discovery-save-dialog" role="dialog" aria-modal="true">
                <div className="dialog-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Bookmark size={18} style={{ color: 'var(--color-cyan)' }} />
                    <h3 className="dialog-title">Save to Script Library</h3>
                  </div>
                  <button type="button" onClick={() => setSavingScript(null)} className="dialog-close-btn">
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleConfirmSave} className="dialog-body">
                  <p className="save-dialog-subtitle">
                    Save reference to <strong>"{savingScript.title}"</strong> by {savingScript.author}.
                  </p>

                  <div className="form-group" style={{ marginBottom: 16 }}>
                    <label className="form-label">Collection Folder</label>
                    <input
                      type="text"
                      list="collection-options"
                      value={saveCollectionName}
                      onChange={(e) => setSaveCollectionName(e.target.value)}
                      placeholder="e.g. Favorites, Screenplay Study, Speech Prep..."
                      className="form-input"
                      required
                    />
                    <datalist id="collection-options">
                      <option value="Favorites" />
                      <option value="To Read" />
                      <option value="Screenplay Study" />
                      <option value="Speech Prep" />
                      <option value="Dialogue Inspiration" />
                    </datalist>
                  </div>

                  <div className="form-group" style={{ marginBottom: 20 }}>
                    <label className="form-label">Personal Study Notes (Optional)</label>
                    <textarea
                      rows={4}
                      value={savePersonalNotes}
                      onChange={(e) => setSavePersonalNotes(e.target.value)}
                      placeholder="Write notes about characters, structure, scenes or techniques to analyze..."
                      className="form-textarea"
                    />
                  </div>

                  {savedSuccessMsg && (
                    <div className="success-banner" style={{ marginBottom: 16 }}>
                      <Check size={16} />
                      <span>{savedSuccessMsg}</span>
                    </div>
                  )}

                  <div className="dialog-footer" style={{ border: 'none', padding: 0 }}>
                    <button type="button" onClick={() => setSavingScript(null)} className="dialog-btn secondary">
                      Cancel
                    </button>
                    <button type="submit" className="dialog-btn primary">
                      <Bookmark size={15} />
                      <span>Confirm Save</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ========================================================
              MODAL 3: IMPORT AUTHORIZED SCRIPT MODAL
              ======================================================== */}
          {importingScript && (
            <div
              className="discovery-modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setImportingScript(null);
              }}
            >
              <div className="discovery-save-dialog" role="dialog" aria-modal="true">
                <div className="dialog-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Download size={18} style={{ color: 'var(--color-cyan)' }} />
                    <h3 className="dialog-title">Import Script to Workspace</h3>
                  </div>
                  <button type="button" onClick={() => setImportingScript(null)} className="dialog-close-btn">
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleConfirmImport} className="dialog-body">
                  <p className="save-dialog-subtitle">
                    Import authorized public domain content from <strong>"{importingScript.title}"</strong> into your Script Engine workspace.
                  </p>

                  <div className="form-group" style={{ marginBottom: 16 }}>
                    <label className="form-label">Destination</label>
                    <select
                      value={targetProjectId}
                      onChange={(e) => setTargetProjectId(e.target.value)}
                      className="form-input"
                    >
                      <option value="">Create a New Project (`[Study] {importingScript.title}`)</option>
                      {userProjects.map((proj) => (
                        <option key={proj._id} value={proj._id}>
                          Append to Existing Project: "{proj.title}"
                        </option>
                      ))}
                    </select>
                  </div>

                  {importSuccessMsg && (
                    <div className="success-banner" style={{ marginBottom: 16 }}>
                      <Check size={16} />
                      <span>{importSuccessMsg}</span>
                    </div>
                  )}

                  <div className="dialog-footer" style={{ border: 'none', padding: 0 }}>
                    <button type="button" onClick={() => setImportingScript(null)} className="dialog-btn secondary">
                      Cancel
                    </button>
                    <button type="submit" disabled={importLoading} className="dialog-btn import">
                      <Download size={15} />
                      <span>{importLoading ? 'Importing...' : 'Proceed with Import'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

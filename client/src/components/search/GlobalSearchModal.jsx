import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Compass,
  Film,
  Theater,
  MessageSquare,
  Mic,
  Tv,
  PlaySquare,
  ExternalLink,
  BookOpen,
  ArrowRight,
  Clock,
  Sparkles,
  Bookmark
} from 'lucide-react';
import { useSearch } from '../../context/SearchContext';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../services/api';

const CATEGORY_TABS = [
  { id: 'All', label: 'All Resources', icon: Compass },
  { id: 'Cinema & Screenplay', label: 'Cinema & Screenplays', icon: Film },
  { id: 'Theatre & Stage Plays', label: 'Theatre & Plays', icon: Theater },
  { id: 'Story & Dialogue Writing', label: 'Dialogues & Stories', icon: MessageSquare },
  { id: 'Presentation & Speech', label: 'Speeches & Keynotes', icon: Mic },
  { id: 'News & Journalism', label: 'News & Broadcast', icon: Tv },
  { id: 'Digital Media & Entertainment', label: 'Digital Media', icon: PlaySquare }
];

export const GlobalSearchModal = () => {
  const { isGlobalSearchOpen, closeGlobalSearch, recentSearches, addRecentSearch, clearRecentSearches } = useSearch();
  const { isLight } = useTheme();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef(null);
  const modalRef = useRef(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isGlobalSearchOpen) {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 50);
    } else {
      setQuery('');
      setResults([]);
      setSuggestions([]);
      setSelectedIndex(0);
    }
  }, [isGlobalSearchOpen]);

  // Debounced search
  useEffect(() => {
    if (!isGlobalSearchOpen) return;

    if (!query || query.trim().length === 0) {
      setResults([]);
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const catParam = selectedCategory !== 'All' ? `&category=${encodeURIComponent(selectedCategory)}` : '';
        const [searchRes, suggRes] = await Promise.all([
          api.get(`/discovery/search?q=${encodeURIComponent(query.trim())}${catParam}&limit=6`),
          api.get(`/discovery/suggestions?q=${encodeURIComponent(query.trim())}`)
        ]);

        setResults(searchRes.results || []);
        setSuggestions(suggRes.suggestions || []);
        setSelectedIndex(0);
      } catch (err) {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, selectedCategory, isGlobalSearchOpen]);

  // Handle keyboard navigation (Arrow Up/Down, Enter, Escape)
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeGlobalSearch();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results.length > 0 && results[selectedIndex]) {
        handleSelectScript(results[selectedIndex]);
      } else if (query.trim()) {
        handleViewAllResults();
      }
    }
  };

  const handleSelectScript = (item) => {
    addRecentSearch(query || item.title);
    closeGlobalSearch();
    navigate(`/search?id=${item._id || item.id}&q=${encodeURIComponent(item.title)}`);
  };

  const handleViewAllResults = () => {
    if (query.trim()) {
      addRecentSearch(query.trim());
    }
    closeGlobalSearch();
    const catParam = selectedCategory !== 'All' ? `&category=${encodeURIComponent(selectedCategory)}` : '';
    navigate(`/search?q=${encodeURIComponent(query.trim())}${catParam}`);
  };

  const handleRecentClick = (text) => {
    setQuery(text);
  };

  if (!isGlobalSearchOpen) return null;

  const modalContent = (
    <div
      className="global-search-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeGlobalSearch();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Global Script Discovery Engine"
        className={`global-search-palette ${isLight ? 'theme-light' : 'theme-dark'}`}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="palette-input-row">
          <Search size={20} className="palette-search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search thousands of screenplays, plays, speeches, news scripts..."
            className="palette-input"
            aria-label="Search scripts"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="palette-clear-btn"
              title="Clear search"
            >
              <X size={15} />
            </button>
          )}

          <div className="palette-shortcut-badge">
            <span>ESC</span>
          </div>
        </div>

        {/* Category Navigation Pills */}
        <div className="palette-categories-bar" role="tablist">
          {CATEGORY_TABS.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat.id)}
                className={`palette-cat-pill ${isActive ? 'active' : ''}`}
              >
                <Icon size={13} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Body */}
        <div className="palette-content-body">
          {/* Recent Searches (when query is empty) */}
          {!query && (
            <div className="palette-section">
              <div className="palette-section-header">
                <span className="section-title">
                  <Clock size={13} style={{ marginRight: 6 }} />
                  RECENT SEARCHES
                </span>
                {recentSearches.length > 0 && (
                  <button type="button" onClick={clearRecentSearches} className="clear-recent-btn">
                    Clear all
                  </button>
                )}
              </div>
              <div className="recent-pills-wrap">
                {recentSearches.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleRecentClick(item)}
                    className="recent-query-pill"
                  >
                    <Search size={12} />
                    <span>{item}</span>
                  </button>
                ))}
              </div>

              {/* Quick Discovery Shortcuts */}
              <div className="palette-section-header" style={{ marginTop: 22 }}>
                <span className="section-title">
                  <Sparkles size={13} style={{ marginRight: 6 }} />
                  EXPLORE SCRIPT REPOSITORIES
                </span>
              </div>
              <div className="quick-explore-grid">
                <div
                  className="quick-explore-card"
                  onClick={() => {
                    setSelectedCategory('Cinema & Screenplay');
                    setQuery('Tamil Cinema');
                  }}
                >
                  <Film size={16} className="card-icon" />
                  <div>
                    <div className="card-title">Tamil Cinema Screenplays</div>
                    <div className="card-desc">Vikram Vedha, Nayakan, Thalapathi, Super Deluxe</div>
                  </div>
                </div>

                <div
                  className="quick-explore-card"
                  onClick={() => {
                    setSelectedCategory('Cinema & Screenplay');
                    setQuery('Hollywood Screenplays');
                  }}
                >
                  <Film size={16} className="card-icon" />
                  <div>
                    <div className="card-title">Hollywood Screenplays</div>
                    <div className="card-desc">Inception, The Dark Knight, Pulp Fiction, Social Network</div>
                  </div>
                </div>

                <div
                  className="quick-explore-card"
                  onClick={() => {
                    setSelectedCategory('Theatre & Stage Plays');
                    setQuery('Shakespeare');
                  }}
                >
                  <Theater size={16} className="card-icon" />
                  <div>
                    <div className="card-title">Public Domain Stage Plays</div>
                    <div className="card-desc">Hamlet, Importance of Being Earnest, Kalidasa</div>
                  </div>
                </div>

                <div
                  className="quick-explore-card"
                  onClick={() => {
                    setSelectedCategory('Presentation & Speech');
                    setQuery('Keynote Speech');
                  }}
                >
                  <Mic size={16} className="card-icon" />
                  <div>
                    <div className="card-title">Speeches & Keynotes</div>
                    <div className="card-desc">Steve Jobs Stanford Address, MLK Dream, Pitch Decks</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && (
            <div className="palette-loading-state">
              <div className="palette-spinner" />
              <span>Searching public screenplay archives and verified libraries...</span>
            </div>
          )}

          {/* Search Results List */}
          {!loading && query && results.length > 0 && (
            <div className="palette-results-list">
              <div className="palette-section-header">
                <span className="section-title">DISCOVERED SCRIPTS ({results.length})</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Use ↑ ↓ to navigate</span>
              </div>

              {results.map((item, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <div
                    key={item._id || item.id || idx}
                    onClick={() => handleSelectScript(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`palette-result-item ${isSelected ? 'selected' : ''}`}
                  >
                    <div className="result-item-left">
                      <div className="result-title-row">
                        <span className="result-title">{item.title}</span>
                        {item.year && <span className="result-year">({item.year})</span>}
                        <span className={`availability-tag ${item.availability?.toLowerCase().replace(/\s+/g, '-')}`}>
                          {item.availability}
                        </span>
                      </div>

                      <div className="result-author-row">
                        <span>by <strong>{item.author}</strong></span>
                        <span className="bullet-sep">•</span>
                        <span>{item.category}</span>
                        <span className="bullet-sep">•</span>
                        <span>{item.genre}</span>
                        <span className="bullet-sep">•</span>
                        <span className="source-site">{item.sourceWebsite}</span>
                      </div>

                      {item.excerpt && (
                        <p className="result-excerpt">
                          {item.excerpt.length > 130 ? item.excerpt.substring(0, 130) + '...' : item.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="result-item-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectScript(item);
                        }}
                        className="quick-view-btn"
                        title="View details & preview"
                      >
                        <BookOpen size={14} />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty State */}
          {!loading && query && results.length === 0 && (
            <div className="palette-empty-state">
              <BookOpen size={36} className="empty-icon" />
              <h4>No public scripts found for "{query}"</h4>
              <p>Try searching by movie title (e.g. "Inception", "Vikram Vedha"), playwright ("Shakespeare"), or topic.</p>
              <button
                type="button"
                onClick={handleViewAllResults}
                className="empty-action-btn"
              >
                Search entire online repository
              </button>
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="palette-footer">
          <div className="footer-keyboard-hints">
            <span className="hint-pill"><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
            <span className="hint-pill"><kbd>↵</kbd> select</span>
            <span className="hint-pill"><kbd>ESC</kbd> close</span>
          </div>

          <button
            type="button"
            onClick={handleViewAllResults}
            className="footer-view-all-link"
          >
            <span>Open Full Discovery Platform</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

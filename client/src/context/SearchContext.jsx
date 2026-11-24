import React, { createContext, useContext, useState, useEffect } from 'react';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem('se_recent_searches');
      return saved ? JSON.parse(saved) : ['Tamil Cinema Scripts', 'Inception', 'Steve Jobs Speech', 'Hamlet', 'Breaking News Script'];
    } catch (e) {
      return ['Tamil Cinema Scripts', 'Inception', 'Steve Jobs Speech', 'Hamlet', 'Breaking News Script'];
    }
  });

  const openGlobalSearch = () => setIsGlobalSearchOpen(true);
  const closeGlobalSearch = () => setIsGlobalSearchOpen(false);
  const toggleGlobalSearch = () => setIsGlobalSearchOpen((prev) => !prev);

  const addRecentSearch = (query) => {
    if (!query || !query.trim()) return;
    const clean = query.trim();
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      try {
        localStorage.setItem('se_recent_searches', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('se_recent_searches');
    } catch (e) {}
  };

  // Global Ctrl + K / Cmd + K listener across all application pages
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        // Prevent default browser search behavior
        e.preventDefault();
        toggleGlobalSearch();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <SearchContext.Provider
      value={{
        isGlobalSearchOpen,
        openGlobalSearch,
        closeGlobalSearch,
        toggleGlobalSearch,
        recentSearches,
        addRecentSearch,
        clearRecentSearches
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => useContext(SearchContext);

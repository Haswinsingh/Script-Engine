import React, { createContext, useContext, useState, useEffect } from 'react';

const SidebarContext = createContext();

export const SidebarProvider = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('scriptEngine.sidebarCollapsed') === 'true';
  });

  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const [isEditorSidebarOpen, setIsEditorSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => {
        const next = !prev;
        localStorage.setItem('scriptEngine.sidebarCollapsed', String(next));
        return next;
      });
    }
  };

  const toggleEditorSidebar = () => {
    setIsEditorSidebarOpen((prev) => !prev);
  };

  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  return (
    <SidebarContext.Provider
      value={{
        isCollapsed,
        setIsCollapsed,
        isMobileOpen,
        setIsMobileOpen,
        toggleSidebar,
        closeMobileSidebar,
        isEditorSidebarOpen,
        setIsEditorSidebarOpen,
        toggleEditorSidebar
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => useContext(SidebarContext);

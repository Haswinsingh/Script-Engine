import React, { createContext, useContext, useState, useEffect } from 'react';

const SidebarContext = createContext();

export const SidebarProvider = ({ children }) => {
  // Main Application Sidebar: collapsed state (persisted)
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('scriptEngine.sidebarCollapsed') === 'true';
  });

  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const [isEditorSidebarOpen, setIsEditorSidebarOpen] = useState(false);

  // Floating Settings Popup Menu: independent state
  const [isSettingsPopupOpen, setIsSettingsPopupOpen] = useState(false);

  // Active Settings Tab / Category (persisted)
  const [activeSettingsTab, setActiveSettingsTabState] = useState(() => {
    return localStorage.getItem('scriptEngine.activeSettingsTab') || 'appearance';
  });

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

  const toggleSettingsPopup = () => {
    setIsSettingsPopupOpen((prev) => !prev);
  };

  const openSettingsPopup = () => {
    setIsSettingsPopupOpen(true);
  };

  const closeSettingsPopup = () => {
    setIsSettingsPopupOpen(false);
  };

  const setActiveSettingsTab = (tab) => {
    setActiveSettingsTabState(tab);
    localStorage.setItem('scriptEngine.activeSettingsTab', tab);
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
        // Main Sidebar (Primary)
        isCollapsed,
        setIsCollapsed,
        isMainSidebarExpanded: !isCollapsed,
        isMobileOpen,
        setIsMobileOpen,
        toggleSidebar,
        closeMobileSidebar,

        // Editor Sidebar
        isEditorSidebarOpen,
        setIsEditorSidebarOpen,
        toggleEditorSidebar,

        // Floating Settings Popup Menu (ChatGPT-style)
        isSettingsPopupOpen,
        setIsSettingsPopupOpen,
        toggleSettingsPopup,
        openSettingsPopup,
        closeSettingsPopup,

        // Backwards compatibility aliases
        isSettingsPanelOpen: isSettingsPopupOpen,
        setIsSettingsPanelOpen: setIsSettingsPopupOpen,
        toggleSettingsPanel: toggleSettingsPopup,
        openSettingsPanel: openSettingsPopup,
        closeSettingsPanel: closeSettingsPopup,

        // Settings Active Category Tab
        activeSettingsTab,
        setActiveSettingsTab
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => useContext(SidebarContext);

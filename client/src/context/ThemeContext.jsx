import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const THEME_STORAGE_KEY = 'scriptengine_theme_preference';
const ACCENT_STORAGE_KEY = 'scriptengine_accent_color';
const BG_STYLE_STORAGE_KEY = 'scriptengine_bg_style';
const CUSTOM_BG_STORAGE_KEY = 'scriptengine_custom_bg_image';
const ROUNDED_STORAGE_KEY = 'scriptengine_rounded_corners';
const ANIMATIONS_STORAGE_KEY = 'scriptengine_animations';
const COMPACT_SIDEBAR_STORAGE_KEY = 'scriptengine_compact_sidebar';
const DENSITY_STORAGE_KEY = 'scriptengine_density';
const FONT_SCALE_STORAGE_KEY = 'scriptengine_font_scale';

export const ACCENT_COLORS = [
  { id: 'cyan', name: 'Cyan', hex: '#00E5FF', glow: 'rgba(0, 229, 255, 0.4)', lightHex: '#0284C7', lightGlow: 'rgba(2, 132, 199, 0.25)' },
  { id: 'purple', name: 'Purple', hex: '#A855F7', glow: 'rgba(168, 85, 247, 0.4)', lightHex: '#9333EA', lightGlow: 'rgba(147, 51, 234, 0.25)' },
  { id: 'pink', name: 'Pink', hex: '#EC4899', glow: 'rgba(236, 72, 153, 0.4)', lightHex: '#DB2777', lightGlow: 'rgba(219, 39, 119, 0.25)' },
  { id: 'red', name: 'Red', hex: '#EF4444', glow: 'rgba(239, 68, 68, 0.4)', lightHex: '#DC2626', lightGlow: 'rgba(220, 38, 38, 0.25)' },
  { id: 'orange', name: 'Orange', hex: '#F97316', glow: 'rgba(249, 115, 22, 0.4)', lightHex: '#EA580C', lightGlow: 'rgba(234, 88, 12, 0.25)' },
  { id: 'yellow', name: 'Yellow', hex: '#F59E0B', glow: 'rgba(245, 158, 11, 0.4)', lightHex: '#D97706', lightGlow: 'rgba(217, 119, 6, 0.25)' },
  { id: 'green', name: 'Green', hex: '#10B981', glow: 'rgba(16, 185, 129, 0.4)', lightHex: '#059669', lightGlow: 'rgba(5, 150, 105, 0.25)' },
  { id: 'blue', name: 'Blue', hex: '#3B82F6', glow: 'rgba(59, 130, 246, 0.4)', lightHex: '#2563EB', lightGlow: 'rgba(37, 99, 235, 0.25)' },
  { id: 'multicolor', name: 'Multicolor', hex: 'linear-gradient(135deg, #00E5FF 0%, #A855F7 50%, #EC4899 100%)', glow: 'rgba(0, 229, 255, 0.35)', lightHex: 'linear-gradient(135deg, #0284C7 0%, #7C3AED 50%, #DB2777 100%)', lightGlow: 'rgba(2, 132, 199, 0.25)', isMulticolor: true }
];

const ThemeContext = createContext();

const safeGetStorage = (key, fallback) => {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch (e) {
    return fallback;
  }
};

const getSystemTheme = () => {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

export const ThemeProvider = ({ children }) => {
  // Theme mode ('light' | 'dark' | 'system')
  const [theme, setThemeState] = useState(() => {
    const saved = safeGetStorage(THEME_STORAGE_KEY, 'dark');
    return ['light', 'dark', 'system'].includes(saved) ? saved : 'dark';
  });

  const [resolvedTheme, setResolvedTheme] = useState(() => {
    const pref = safeGetStorage(THEME_STORAGE_KEY, 'dark');
    return pref === 'system' ? getSystemTheme() : pref;
  });

  // Accent Color
  const [accentColor, setAccentColorState] = useState(() => {
    const saved = safeGetStorage(ACCENT_STORAGE_KEY, 'cyan');
    return ACCENT_COLORS.some(a => a.id === saved) ? saved : 'cyan';
  });

  // Background Style ('default' | 'gradient' | 'image')
  const [bgStyle, setBgStyleState] = useState(() => {
    const saved = safeGetStorage(BG_STYLE_STORAGE_KEY, 'default');
    return ['default', 'gradient', 'image'].includes(saved) ? saved : 'default';
  });

  const [customBgImage, setCustomBgImageState] = useState(() => {
    return safeGetStorage(CUSTOM_BG_STORAGE_KEY, '');
  });

  // Interface Options
  const [roundedCorners, setRoundedCornersState] = useState(() => {
    return safeGetStorage(ROUNDED_STORAGE_KEY, 'true') !== 'false';
  });

  const [animationsEnabled, setAnimationsEnabledState] = useState(() => {
    return safeGetStorage(ANIMATIONS_STORAGE_KEY, 'true') !== 'false';
  });

  const [compactSidebar, setCompactSidebarState] = useState(() => {
    return safeGetStorage(COMPACT_SIDEBAR_STORAGE_KEY, 'false') === 'true';
  });

  // Interface Density ('compact' | 'default' | 'comfortable')
  const [interfaceDensity, setInterfaceDensityState] = useState(() => {
    const saved = safeGetStorage(DENSITY_STORAGE_KEY, 'default');
    return ['compact', 'default', 'comfortable'].includes(saved) ? saved : 'default';
  });

  // Font Scale (80 to 120)
  const [fontScale, setFontScaleState] = useState(() => {
    const saved = Number(safeGetStorage(FONT_SCALE_STORAGE_KEY, 100));
    return !isNaN(saved) && saved >= 80 && saved <= 120 ? saved : 100;
  });

  // Apply all preferences to DOM
  const applyPreferencesToDOM = useCallback((activeResolved, currentAccent, currentBgStyle, currentCustomBg, currentRounded, currentAnimations, currentDensity, currentFontScale, currentCompactSidebar) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const body = document.body;

    // 1. Theme
    root.setAttribute('data-theme', activeResolved);
    if (activeResolved === 'light') {
      root.classList.add('theme-light');
      root.classList.remove('theme-dark');
      root.style.colorScheme = 'light';
      body.style.backgroundColor = '#F1F5F9';
      body.style.color = '#0F172A';
    } else {
      root.classList.add('theme-dark');
      root.classList.remove('theme-light');
      root.style.colorScheme = 'dark';
      body.style.backgroundColor = '#05060A';
      body.style.color = '#F8FAFC';
    }

    // 2. Accent Color
    const activeAccent = ACCENT_COLORS.find(a => a.id === currentAccent) || ACCENT_COLORS[0];
    const isLightMode = activeResolved === 'light';
    const accentHex = isLightMode ? activeAccent.lightHex : activeAccent.hex;
    const accentGlow = isLightMode ? activeAccent.lightGlow : activeAccent.glow;
    const solidColor = activeAccent.isMulticolor ? (isLightMode ? '#0284C7' : '#00E5FF') : accentHex;

    root.style.setProperty('--color-cyan', accentHex);
    root.style.setProperty('--color-cyan-glow', accentGlow);
    root.style.setProperty('--accent-color', accentHex);
    root.style.setProperty('--input-border-focus', solidColor);
    root.style.setProperty('--input-focus-ring', accentGlow);
    root.style.setProperty('--label-text-focus', solidColor);
    root.style.setProperty('--border-focus', solidColor);

    // 3. Rounded Corners
    if (currentRounded) {
      root.style.setProperty('--clay-radius-md', '14px');
      root.style.setProperty('--clay-radius-lg', '18px');
      root.style.setProperty('--clay-radius-xl', '22px');
      root.classList.remove('sharp-corners');
    } else {
      root.style.setProperty('--clay-radius-md', '4px');
      root.style.setProperty('--clay-radius-lg', '6px');
      root.style.setProperty('--clay-radius-xl', '8px');
      root.classList.add('sharp-corners');
    }

    // 4. Font Scale
    root.style.fontSize = `${(currentFontScale / 100) * 16}px`;
    root.style.setProperty('--font-scale', `${currentFontScale}%`);

    // 5. Interface Density
    if (currentDensity === 'compact') {
      root.style.setProperty('--density-gap', '8px');
      root.style.setProperty('--density-padding', '8px 12px');
      root.setAttribute('data-density', 'compact');
    } else if (currentDensity === 'comfortable') {
      root.style.setProperty('--density-gap', '18px');
      root.style.setProperty('--density-padding', '16px 24px');
      root.setAttribute('data-density', 'comfortable');
    } else {
      root.style.setProperty('--density-gap', '12px');
      root.style.setProperty('--density-padding', '12px 18px');
      root.setAttribute('data-density', 'default');
    }

    // 6. Animations
    if (currentAnimations) {
      root.classList.remove('reduced-motion');
    } else {
      root.classList.add('reduced-motion');
    }

    // 7. Compact Sidebar
    if (currentCompactSidebar) {
      root.classList.add('compact-sidebar-mode');
    } else {
      root.classList.remove('compact-sidebar-mode');
    }

    // 8. Background Style
    if (currentBgStyle === 'gradient') {
      if (isLightMode) {
        body.style.backgroundImage = 'radial-gradient(at 0% 0%, rgba(2, 132, 199, 0.08) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(124, 58, 237, 0.06) 0px, transparent 50%), radial-gradient(at 50% 50%, #FFFFFF 0%, #F1F5F9 100%)';
      } else {
        body.style.backgroundImage = 'radial-gradient(at 0% 0%, rgba(0, 229, 255, 0.09) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(124, 58, 237, 0.09) 0px, transparent 50%), radial-gradient(at 50% 50%, #07111F 0%, #05060A 100%)';
      }
      body.style.backgroundAttachment = 'fixed';
    } else if (currentBgStyle === 'image' && currentCustomBg) {
      body.style.backgroundImage = `linear-gradient(${isLightMode ? 'rgba(241, 245, 249, 0.88), rgba(241, 245, 249, 0.88)' : 'rgba(5, 6, 10, 0.88), rgba(5, 6, 10, 0.88)'}), url(${currentCustomBg})`;
      body.style.backgroundSize = 'cover';
      body.style.backgroundPosition = 'center';
      body.style.backgroundAttachment = 'fixed';
    } else {
      body.style.backgroundImage = 'none';
      body.style.backgroundAttachment = '';
      body.style.backgroundSize = '';
      body.style.backgroundPosition = '';
    }
  }, []);

  // Fast, smooth theme transition trigger (180ms window, 200ms timer safety cleanup)
  const triggerThemeTransition = useCallback(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.add('theme-transition');
    if (window._themeTransitionTimer) {
      clearTimeout(window._themeTransitionTimer);
    }
    window._themeTransitionTimer = setTimeout(() => {
      root.classList.remove('theme-transition');
    }, 200);
  }, []);

  // Update theme
  const setTheme = useCallback((newTheme) => {
    if (!['light', 'dark', 'system'].includes(newTheme)) return;

    triggerThemeTransition();

    setThemeState(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (e) {}

    const nextResolved = newTheme === 'system' ? getSystemTheme() : newTheme;
    setResolvedTheme(nextResolved);
    applyPreferencesToDOM(nextResolved, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar);
  }, [accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar, applyPreferencesToDOM, triggerThemeTransition]);

  // Toggle between dark and light theme
  const toggleTheme = useCallback(() => {
    const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  }, [resolvedTheme, setTheme]);

  // Update accent color
  const setAccentColor = useCallback((colorId) => {
    if (!ACCENT_COLORS.some(a => a.id === colorId)) return;
    setAccentColorState(colorId);
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, colorId);
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, colorId, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar);
  }, [resolvedTheme, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar, applyPreferencesToDOM]);

  // Update background style
  const setBgStyle = useCallback((styleId, customImg = customBgImage) => {
    if (!['default', 'gradient', 'image'].includes(styleId)) return;
    setBgStyleState(styleId);
    try {
      localStorage.setItem(BG_STYLE_STORAGE_KEY, styleId);
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, accentColor, styleId, customImg, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar);
  }, [resolvedTheme, accentColor, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar, applyPreferencesToDOM]);

  // Set custom background image
  const setCustomBgImage = useCallback((imgUrl) => {
    setCustomBgImageState(imgUrl);
    try {
      localStorage.setItem(CUSTOM_BG_STORAGE_KEY, imgUrl);
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, accentColor, bgStyle, imgUrl, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar);
  }, [resolvedTheme, accentColor, bgStyle, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar, applyPreferencesToDOM]);

  // Toggle rounded corners
  const setRoundedCorners = useCallback((val) => {
    setRoundedCornersState(val);
    try {
      localStorage.setItem(ROUNDED_STORAGE_KEY, String(val));
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, accentColor, bgStyle, customBgImage, val, animationsEnabled, interfaceDensity, fontScale, compactSidebar);
  }, [resolvedTheme, accentColor, bgStyle, customBgImage, animationsEnabled, interfaceDensity, fontScale, compactSidebar, applyPreferencesToDOM]);

  // Toggle animations
  const setAnimationsEnabled = useCallback((val) => {
    setAnimationsEnabledState(val);
    try {
      localStorage.setItem(ANIMATIONS_STORAGE_KEY, String(val));
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, val, interfaceDensity, fontScale, compactSidebar);
  }, [resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, interfaceDensity, fontScale, compactSidebar, applyPreferencesToDOM]);

  // Toggle compact sidebar
  const setCompactSidebar = useCallback((val) => {
    setCompactSidebarState(val);
    try {
      localStorage.setItem(COMPACT_SIDEBAR_STORAGE_KEY, String(val));
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, val);
  }, [resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, applyPreferencesToDOM]);

  // Set interface density
  const setInterfaceDensity = useCallback((val) => {
    if (!['compact', 'default', 'comfortable'].includes(val)) return;
    setInterfaceDensityState(val);
    try {
      localStorage.setItem(DENSITY_STORAGE_KEY, val);
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, val, fontScale, compactSidebar);
  }, [resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, fontScale, compactSidebar, applyPreferencesToDOM]);

  // Set font scale
  const setFontScale = useCallback((val) => {
    const num = Math.min(120, Math.max(80, Number(val)));
    setFontScaleState(num);
    try {
      localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(num));
    } catch (e) {}
    applyPreferencesToDOM(resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, num, compactSidebar);
  }, [resolvedTheme, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, compactSidebar, applyPreferencesToDOM]);

  // Reset to Defaults
  const resetToDefaults = useCallback(() => {
    triggerThemeTransition();
    const defaultTheme = 'dark';
    const defaultAccent = 'cyan';
    const defaultBgStyle = 'default';
    const defaultCustomBg = '';
    const defaultRounded = true;
    const defaultAnimations = true;
    const defaultCompactSidebar = false;
    const defaultDensity = 'default';
    const defaultFontScale = 100;

    setThemeState(defaultTheme);
    setResolvedTheme('dark');
    setAccentColorState(defaultAccent);
    setBgStyleState(defaultBgStyle);
    setCustomBgImageState(defaultCustomBg);
    setRoundedCornersState(defaultRounded);
    setAnimationsEnabledState(defaultAnimations);
    setCompactSidebarState(defaultCompactSidebar);
    setInterfaceDensityState(defaultDensity);
    setFontScaleState(defaultFontScale);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, defaultTheme);
      localStorage.setItem(ACCENT_STORAGE_KEY, defaultAccent);
      localStorage.setItem(BG_STYLE_STORAGE_KEY, defaultBgStyle);
      localStorage.setItem(CUSTOM_BG_STORAGE_KEY, defaultCustomBg);
      localStorage.setItem(ROUNDED_STORAGE_KEY, 'true');
      localStorage.setItem(ANIMATIONS_STORAGE_KEY, 'true');
      localStorage.setItem(COMPACT_SIDEBAR_STORAGE_KEY, 'false');
      localStorage.setItem(DENSITY_STORAGE_KEY, defaultDensity);
      localStorage.setItem(FONT_SCALE_STORAGE_KEY, '100');
    } catch (e) {}

    applyPreferencesToDOM('dark', defaultAccent, defaultBgStyle, defaultCustomBg, defaultRounded, defaultAnimations, defaultDensity, defaultFontScale, defaultCompactSidebar);
  }, [applyPreferencesToDOM, triggerThemeTransition]);

  // Initial apply on mount & cleanup on unmount
  useEffect(() => {
    const activeResolved = theme === 'system' ? getSystemTheme() : theme;
    applyPreferencesToDOM(activeResolved, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar);
    return () => {
      if (window._themeTransitionTimer) {
        clearTimeout(window._themeTransitionTimer);
      }
    };
  }, []);

  // Listen to OS theme changes when theme is 'system'
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (e) => {
      if (theme === 'system') {
        const nextResolved = e.matches ? 'dark' : 'light';
        triggerThemeTransition();
        setResolvedTheme(nextResolved);
        applyPreferencesToDOM(nextResolved, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar);
      }
    };

    if (mql.addEventListener) {
      mql.addEventListener('change', handleSystemChange);
      return () => mql.removeEventListener('change', handleSystemChange);
    } else if (mql.addListener) {
      mql.addListener(handleSystemChange);
      return () => mql.removeListener(handleSystemChange);
    }
  }, [theme, accentColor, bgStyle, customBgImage, roundedCorners, animationsEnabled, interfaceDensity, fontScale, compactSidebar, applyPreferencesToDOM, triggerThemeTransition]);

  const activeAccentObj = useMemo(() => {
    return ACCENT_COLORS.find(a => a.id === accentColor) || ACCENT_COLORS[0];
  }, [accentColor]);

  // Stabilize provider context value to prevent unneeded consumer re-renders
  const contextValue = useMemo(() => ({
    theme,
    setTheme,
    toggleTheme,
    resolvedTheme,
    isDark: resolvedTheme === 'dark',
    isLight: resolvedTheme === 'light',
    isSystem: theme === 'system',
    accentColor,
    setAccentColor,
    activeAccentObj,
    bgStyle,
    setBgStyle,
    customBgImage,
    setCustomBgImage,
    roundedCorners,
    setRoundedCorners,
    animationsEnabled,
    setAnimationsEnabled,
    compactSidebar,
    setCompactSidebar,
    interfaceDensity,
    setInterfaceDensity,
    fontScale,
    setFontScale,
    resetToDefaults
  }), [
    theme,
    setTheme,
    toggleTheme,
    resolvedTheme,
    accentColor,
    setAccentColor,
    activeAccentObj,
    bgStyle,
    setBgStyle,
    customBgImage,
    setCustomBgImage,
    roundedCorners,
    setRoundedCorners,
    animationsEnabled,
    setAnimationsEnabled,
    compactSidebar,
    setCompactSidebar,
    interfaceDensity,
    setInterfaceDensity,
    fontScale,
    setFontScale,
    resetToDefaults
  ]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

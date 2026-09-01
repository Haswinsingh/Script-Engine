// profileService.js — Service layer for Script Engine Creative Studio Dashboard
import { api } from './api';

// ─── Project Fetching ────────────────────────────────────────────────────────

export const fetchAllProjects = async () => {
  try {
    const data = await api.get('/projects?filter=active');
    return data.projects || [];
  } catch (err) {
    return [];
  }
};

export const fetchRecentProjects = async () => {
  try {
    const data = await api.get('/projects?filter=recents');
    return data.projects || [];
  } catch (err) {
    return [];
  }
};

export const fetchFavoriteProjects = async () => {
  try {
    const data = await api.get('/projects?filter=favorites');
    return data.projects || [];
  } catch (err) {
    return [];
  }
};

export const fetchArchivedProjects = async () => {
  try {
    const data = await api.get('/projects?filter=archived');
    return data.projects || [];
  } catch (err) {
    return [];
  }
};

export const toggleFavorite = async (projectId, current) => {
  return api.put(`/projects/${projectId}`, { isFavorite: !current });
};

export const archiveProject = async (projectId, current) => {
  return api.put(`/projects/${projectId}`, { isArchived: !current });
};

export const moveToTrash = async (projectId) => {
  return api.delete(`/projects/${projectId}`);
};

// ─── Stats Computation ───────────────────────────────────────────────────────

export const computeStats = (projects) => {
  const total = projects.length;
  const totalScenes = projects.reduce((acc, p) => acc + (p.sceneCount || 0), 0);
  const totalWords = projects.reduce((acc, p) => acc + (p.wordCount || 0), 0);
  const totalPages = projects.reduce((acc, p) => acc + (p.pageCount || Math.ceil((p.wordCount || 0) / 250)), 0);
  return { total, totalScenes, totalWords, totalPages };
};

// ─── Activity Log (localStorage-based) ──────────────────────────────────────

const ACTIVITY_KEY = 'se_activity_log';
const MAX_ACTIVITY = 30;

export const logActivity = (type, description, projectName = '') => {
  try {
    const log = getActivityLog();
    const entry = {
      id: Date.now().toString(),
      type,
      description,
      projectName,
      timestamp: new Date().toISOString(),
    };
    const updated = [entry, ...log].slice(0, MAX_ACTIVITY);
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
  } catch (_) {}
};

export const getActivityLog = () => {
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
  } catch (_) {
    return [];
  }
};

export const clearActivityLog = () => {
  localStorage.removeItem(ACTIVITY_KEY);
};

// ─── Relative Timestamp ──────────────────────────────────────────────────────

export const relativeTime = (isoString) => {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
  if (diffHour < 5) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
  if (diffDay === 0) return 'Today';
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ─── Profile Completion Calculation ─────────────────────────────────────────

export const computeProfileCompletion = (user) => {
  const checks = [
    !!user?.name,
    !!user?.email,
    !!user?.avatar,
    !!user?.bio,
    !!(user?.roles?.length),
    !!(user?.favoriteFilms?.length),
    !!(user?.favoriteGenres?.length),
    !!user?.displayName,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
};

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { useAuth } from '../context/AuthContext';
import {
  fetchAllProjects,
  fetchFavoriteProjects,
  fetchArchivedProjects,
  toggleFavorite,
  archiveProject,
  moveToTrash,
  computeStats,
  getActivityLog,
  clearActivityLog,
  relativeTime,
  computeProfileCompletion,
  logActivity,
} from '../services/profileService';
import {
  User, Save, CheckCircle, Camera, Film, Edit3, Trash2, Star, Archive,
  PlusCircle, Clock, FileText, Layers, Users, Hash, Activity, X, AlertTriangle,
  Search, ChevronDown, Play, Clapperboard, BookOpen, RefreshCw, Eye, Sparkles, LayoutDashboard
} from 'lucide-react';
import { PremiumSelect } from '../components/common/PremiumSelect';

// ─── Genre options ──────────────────────────────────────────────────────────
const ALL_GENRES = [
  'Sci-Fi', 'Drama', 'Thriller', 'Comedy', 'Action', 'Horror', 'Romance',
  'Documentary', 'Animation', 'Crime', 'Mystery', 'Fantasy', 'Historical',
  'Biographical', 'Sports', 'War', 'Musical', 'Western', 'Adventure'
];

const ALL_ROLES = [
  'Filmmaker', 'Screenwriter', 'Director', 'Producer', 'Cinematographer',
  'Script Editor', 'Story Developer', 'TV Writer', 'Co-Writer', 'Auteur'
];

const ACTIVITY_ICONS = {
  edit: Edit3,
  open: Eye,
  create: PlusCircle,
  scene: Film,
  export: FileText,
  storyboard: Layers,
  cast: Users,
  schedule: Clock,
  favorite: Star,
  default: Activity,
};

// ─── Helper: format date ────────────────────────────────────────────────────
const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// ─── Sub-components ─────────────────────────────────────────────────────────

const StatPill = ({ icon: Icon, value, label, color }) => (
  <div className="sd-stat-pill">
    <div className="sd-stat-icon" style={{ color }}>
      <Icon size={18} />
    </div>
    <div>
      <div className="sd-stat-value">{value}</div>
      <div className="sd-stat-label">{label}</div>
    </div>
  </div>
);

const ProjectCard = ({ project, onOpen, onFavorite, onArchive, onDelete, onDuplicate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const genreColor = {
    'Sci-Fi': '#2ED8FD', Drama: '#A855F7', Thriller: '#F59E0B', Comedy: '#10B981',
    Action: '#EF4444', Horror: '#6366F1', Romance: '#EC4899', Documentary: '#64748B',
  }[project.genre] || '#64748B';

  return (
    <div className="sd-project-card" onClick={() => onOpen(project._id)}>
      <div className="sd-project-card-top">
        <span className="sd-genre-tag" style={{ background: `${genreColor}22`, color: genreColor, border: `1px solid ${genreColor}44` }}>
          {project.genre || 'Drama'}
        </span>
        <div className="sd-project-card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className={`sd-icon-btn ${project.isFavorite ? 'active-fav' : ''}`}
            title={project.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            onClick={() => onFavorite(project._id, project.isFavorite)}
          >
            <Star size={14} fill={project.isFavorite ? '#F59E0B' : 'none'} color={project.isFavorite ? '#F59E0B' : '#64748B'} />
          </button>
          <div className="sd-kebab-wrapper" ref={menuRef}>
            <button className="sd-icon-btn" onClick={() => setMenuOpen(!menuOpen)} title="More options">
              <ChevronDown size={14} />
            </button>
            {menuOpen && (
              <div className="sd-context-menu">
                <button onClick={() => { setMenuOpen(false); onOpen(project._id); }}><Eye size={13} /> Open Project</button>
                <button onClick={() => { setMenuOpen(false); onArchive(project._id, project.isArchived); }}>
                  <Archive size={13} /> {project.isArchived ? 'Unarchive' : 'Archive'}
                </button>
                <div className="sd-context-divider" />
                <button className="danger" onClick={() => { setMenuOpen(false); onDelete(project); }}>
                  <Trash2 size={13} /> Move to Trash
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="sd-project-card-body">
        <h3 className="sd-project-title">{project.title}</h3>
        <p className="sd-project-logline">{project.logline || 'No logline yet.'}</p>
      </div>

      <div className="sd-project-card-footer">
        <span className="sd-format-badge">{project.format || 'Feature Film'}</span>
        <span className="sd-last-opened">
          <Clock size={11} style={{ marginRight: 4 }} />
          {fmtDate(project.lastOpenedAt || project.updatedAt)}
        </span>
      </div>
    </div>
  );
};

const ActivityFeed = ({ items, onClear }) => {
  if (!items.length) return (
    <div className="sd-empty-activity">
      <Activity size={28} color="#334155" />
      <p>No recent activity yet. Open or create a project to start tracking.</p>
    </div>
  );

  return (
    <div className="sd-activity-list">
      {items.map((item) => {
        const Icon = ACTIVITY_ICONS[item.type] || ACTIVITY_ICONS.default;
        return (
          <div key={item.id} className="sd-activity-item">
            <div className="sd-activity-dot">
              <Icon size={14} />
            </div>
            <div className="sd-activity-content">
              <span className="sd-activity-desc">{item.description}</span>
              {item.projectName && <span className="sd-activity-project"> — {item.projectName}</span>}
            </div>
            <div className="sd-activity-time">{relativeTime(item.timestamp)}</div>
          </div>
        );
      })}
      <button className="sd-clear-activity" onClick={onClear}>
        <RefreshCw size={12} /> Clear Activity
      </button>
    </div>
  );
};

const DeleteModal = ({ project, onConfirm, onCancel }) => (
  <div className="sd-modal-overlay" onClick={onCancel}>
    <div className="sd-modal" onClick={(e) => e.stopPropagation()}>
      <div className="sd-modal-icon"><AlertTriangle size={28} color="#F59E0B" /></div>
      <h3>Move to Trash?</h3>
      <p>
        <strong style={{ color: '#F8FAFC' }}>{project?.title}</strong> will be moved to trash.
        You can restore it later.
      </p>
      <div className="sd-modal-actions">
        <button className="cta-btn secondary" onClick={onCancel}>Cancel</button>
        <button className="cta-btn danger" onClick={onConfirm}><Trash2 size={15} /> Move to Trash</button>
      </div>
    </div>
  </div>
);

// ─── Main Dashboard ─────────────────────────────────────────────────────────

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, updateUserProfile } = useAuth();

  // ── Projects state ─────────────────────────────────────────────────────
  const [allProjects, setAllProjects] = useState([]);
  const [favProjects, setFavProjects] = useState([]);
  const [arcProjects, setArcProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // ── Stats ──────────────────────────────────────────────────────────────
  const [stats, setStats] = useState({ total: 0, totalScenes: 0, totalWords: 0, totalPages: 0 });

  // ── Filter / search ────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('all');    // all | favorites | archived
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('recent');     // recent | alpha | genre

  // ── Activity feed ──────────────────────────────────────────────────────
  const [activityItems, setActivityItems] = useState([]);

  // ── Delete modal ───────────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ── Profile form ───────────────────────────────────────────────────────
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    roles: user?.roles || ['Filmmaker'],
    favoriteFilms: user?.favoriteFilms || [],
    favoriteGenres: user?.favoriteGenres || [],
  });
  const [newFilm, setNewFilm] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const fileInputRef = useRef(null);

  // ── Completion ─────────────────────────────────────────────────────────
  const completion = computeProfileCompletion({ ...user, ...profileForm, avatar: avatarPreview });

  // ─── Load data ───────────────────────────────────────────────────────────
  const loadProjects = useCallback(async () => {
    setLoadingProjects(true);
    const [all, fav, arc] = await Promise.all([
      fetchAllProjects(),
      fetchFavoriteProjects(),
      fetchArchivedProjects(),
    ]);
    setAllProjects(all);
    setFavProjects(fav);
    setArcProjects(arc);
    setStats(computeStats(all));
    setLoadingProjects(false);
  }, []);

  useEffect(() => {
    if (user) {
      loadProjects();
      setActivityItems(getActivityLog());
      setProfileForm({
        name: user.name || '',
        displayName: user.displayName || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
        roles: user.roles?.length ? user.roles : ['Filmmaker'],
        favoriteFilms: user.favoriteFilms || [],
        favoriteGenres: user.favoriteGenres || [],
      });
      setAvatarPreview(user.avatar || '');
    }
  }, [user, loadProjects]);

  // ─── Project filtering & sorting ─────────────────────────────────────────
  const baseList = activeTab === 'favorites' ? favProjects : activeTab === 'archived' ? arcProjects : allProjects;
  const filtered = baseList
    .filter((p) => p.title?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortKey === 'alpha') return a.title.localeCompare(b.title);
      if (sortKey === 'genre') return (a.genre || '').localeCompare(b.genre || '');
      return new Date(b.lastOpenedAt || b.updatedAt) - new Date(a.lastOpenedAt || a.updatedAt);
    });

  // ─── Most recently opened project ────────────────────────────────────────
  const continueProject = allProjects
    .filter((p) => !p.isArchived)
    .sort((a, b) => new Date(b.lastOpenedAt || b.updatedAt) - new Date(a.lastOpenedAt || a.updatedAt))[0];

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleOpenProject = (id) => {
    const proj = allProjects.find((p) => p._id === id);
    if (proj) logActivity('open', `Opened "${proj.title}"`, proj.title);
    navigate(`/projects/${id}/editor`);
  };

  const handleFavorite = async (id, current) => {
    await toggleFavorite(id, current);
    const proj = allProjects.find((p) => p._id === id);
    if (proj) logActivity('favorite', `${current ? 'Removed from' : 'Added to'} favorites: "${proj.title}"`, proj.title);
    loadProjects();
  };

  const handleArchive = async (id, current) => {
    await archiveProject(id, current);
    const proj = allProjects.find((p) => p._id === id);
    if (proj) logActivity('edit', `${current ? 'Unarchived' : 'Archived'} project: "${proj.title}"`, proj.title);
    loadProjects();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await moveToTrash(deleteTarget._id);
    logActivity('edit', `Moved "${deleteTarget.title}" to trash`, deleteTarget.title);
    setDeleteTarget(null);
    loadProjects();
  };

  const handleClearActivity = () => {
    clearActivityLog();
    setActivityItems([]);
  };

  // ─── Avatar upload ────────────────────────────────────────────────────────
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarPreview(ev.target.result);
      setProfileForm((prev) => ({ ...prev, avatar: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  // ─── Profile save ─────────────────────────────────────────────────────────
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    await updateUserProfile({ ...profileForm, avatar: avatarPreview });
    logActivity('edit', 'Updated creative profile');
    setSavingProfile(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  // ─── Genre chip toggle ────────────────────────────────────────────────────
  const toggleGenre = (g) => {
    setProfileForm((prev) => ({
      ...prev,
      favoriteGenres: prev.favoriteGenres.includes(g)
        ? prev.favoriteGenres.filter((x) => x !== g)
        : [...prev.favoriteGenres, g],
    }));
  };

  const toggleRole = (r) => {
    setProfileForm((prev) => ({
      ...prev,
      roles: prev.roles.includes(r)
        ? prev.roles.filter((x) => x !== r)
        : [...prev.roles, r],
    }));
  };

  const addFavoriteFilm = () => {
    const trimmed = newFilm.trim();
    if (trimmed && !profileForm.favoriteFilms.includes(trimmed)) {
      setProfileForm((prev) => ({ ...prev, favoriteFilms: [...prev.favoriteFilms, trimmed] }));
      setNewFilm('');
    }
  };

  const removeFavoriteFilm = (film) => {
    setProfileForm((prev) => ({ ...prev, favoriteFilms: prev.favoriteFilms.filter((f) => f !== film) }));
  };

  // ─── Greeting ─────────────────────────────────────────────────────────────
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container">
        <Sidebar />

        <main className="sd-dashboard-main">
          {/* ── HERO HEADER ─────────────────────────────────────── */}
          <div className="sd-hero">
            <div className="sd-hero-left">
              <div className="sd-avatar-ring" onClick={() => fileInputRef.current?.click()} title="Click to upload avatar">
                {avatarPreview
                  ? <img src={avatarPreview} alt={user?.name} />
                  : <User size={32} color="#00E5FF" />}
                <div className="sd-avatar-camera"><Camera size={14} /></div>
                <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
              </div>
              <div>
                <p className="sd-greeting">{greeting},</p>
                <h1 className="sd-hero-name glow-text-gradient">{user?.name || 'Filmmaker'}</h1>
                <p className="sd-hero-role">
                  {profileForm.roles.slice(0, 2).join(' · ') || 'Filmmaker'}
                  {profileForm.bio && <span className="sd-hero-bio"> — {profileForm.bio.slice(0, 60)}{profileForm.bio.length > 60 ? '…' : ''}</span>}
                </p>

                {/* Completion progress */}
                <div className="sd-completion-bar-wrap">
                  <div className="sd-completion-track">
                    <div className="sd-completion-fill" style={{ width: `${completion}%` }} />
                  </div>
                  <span className="sd-completion-label">{completion}% complete</span>
                </div>
              </div>
            </div>

            <button className="cta-btn primary sd-new-project-btn" onClick={() => navigate('/projects/create')}>
              <PlusCircle size={18} /> New Project
            </button>
          </div>

          {/* ── STATS ROW ────────────────────────────────────────── */}
          <div className="sd-stats-row">
            <StatPill icon={FileText} value={stats.total} label="Projects" color="#00E5FF" />
            <StatPill icon={Film} value={stats.totalScenes} label="Scenes" color="#A855F7" />
            <StatPill icon={Hash} value={stats.totalWords.toLocaleString()} label="Words Written" color="#10B981" />
            <StatPill icon={BookOpen} value={stats.totalPages} label="Pages" color="#F59E0B" />
            <StatPill icon={Star} value={favProjects.length} label="Favorites" color="#F472B6" />
          </div>

          {/* ── CONTINUE WRITING ─────────────────────────────────── */}
          {continueProject && (
            <div className="sd-continue-card" onClick={() => handleOpenProject(continueProject._id)}>
              <div className="sd-continue-icon"><Play size={20} fill="#00E5FF" color="#00E5FF" /></div>
              <div className="sd-continue-body">
                <div className="sd-continue-label">Continue Writing</div>
                <div className="sd-continue-title">{continueProject.title}</div>
                <div className="sd-continue-meta">
                  <span>{continueProject.format || 'Feature Film'}</span>
                  <span>·</span>
                  <span>{continueProject.genre || 'Drama'}</span>
                  <span>·</span>
                  <span>Last opened {relativeTime(continueProject.lastOpenedAt || continueProject.updatedAt)}</span>
                </div>
              </div>
              <div className="sd-continue-arrow">Open Editor →</div>
            </div>
          )}

          {/* ── TWO-COLUMN LAYOUT ─────────────────────────────────── */}
          <div className="sd-two-col">

            {/* ── LEFT: PROJECTS ──────────────────────────────────── */}
            <div className="sd-col-main">
              <div className="sd-section-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LayoutDashboard size={18} color="#00E5FF" />
                  <h2 className="sd-section-title">My Projects</h2>
                </div>
                <button className="sd-text-btn" onClick={() => navigate('/dashboard')}>
                  View All <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
                </button>
              </div>

              {/* Tabs */}
              <div className="sd-tabs">
                {['all', 'favorites', 'archived'].map((tab) => (
                  <button
                    key={tab}
                    className={`sd-tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === 'all' && <FileText size={13} />}
                    {tab === 'favorites' && <Star size={13} />}
                    {tab === 'archived' && <Archive size={13} />}
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    {tab === 'all' && <span className="sd-tab-count">{allProjects.length}</span>}
                    {tab === 'favorites' && <span className="sd-tab-count">{favProjects.length}</span>}
                    {tab === 'archived' && <span className="sd-tab-count">{arcProjects.length}</span>}
                  </button>
                ))}
              </div>

              {/* Search & Sort */}
              <div className="sd-search-sort-bar">
                <div className="sd-search-wrap">
                  <Search size={14} color="#64748B" />
                  <input
                    className="sd-search-input"
                    placeholder="Search projects…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && <button className="sd-clear-search" onClick={() => setSearch('')}><X size={13} /></button>}
                </div>
                <div style={{ width: '140px' }}>
                  <PremiumSelect
                    value={sortKey}
                    onChange={(val) => setSortKey(typeof val === 'string' ? val : val.target.value)}
                    options={[
                      { value: 'recent', label: 'Recent' },
                      { value: 'alpha', label: 'A–Z' },
                      { value: 'genre', label: 'Genre' }
                    ]}
                    size="sm"
                  />
                </div>
              </div>

              {/* Project Grid */}
              {loadingProjects ? (
                <div className="sd-projects-grid">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="sd-project-card">
                      <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 12 }} />
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="sd-empty-projects">
                  <Clapperboard size={32} color="#334155" />
                  <p>{search ? 'No projects match your search.' : activeTab === 'favorites' ? 'No favorites yet.' : activeTab === 'archived' ? 'Nothing archived.' : 'No projects yet.'}</p>
                  {!search && activeTab === 'all' && (
                    <button className="cta-btn primary" style={{ marginTop: 12 }} onClick={() => navigate('/projects/create')}>
                      <PlusCircle size={16} /> Create First Project
                    </button>
                  )}
                </div>
              ) : (
                <div className="sd-projects-grid">
                  {filtered.map((proj) => (
                    <ProjectCard
                      key={proj._id}
                      project={proj}
                      onOpen={handleOpenProject}
                      onFavorite={handleFavorite}
                      onArchive={handleArchive}
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* ── RIGHT: ACTIVITY + PROFILE ────────────────────────── */}
            <div className="sd-col-side">

              {/* Activity Feed */}
              <div className="sd-card">
                <div className="sd-card-header">
                  <Activity size={16} color="#A855F7" />
                  <span>Recent Activity</span>
                </div>
                <ActivityFeed items={activityItems} onClear={handleClearActivity} />
              </div>

              {/* Creative Profile */}
              <div className="sd-card" style={{ marginTop: 20 }}>
                <div className="sd-card-header">
                  <User size={16} color="#00E5FF" />
                  <span>Creative Profile</span>
                </div>

                <form onSubmit={handleProfileSave} className="sd-profile-form">
                  {/* Avatar */}
                  <div className="sd-profile-avatar-row">
                    <div className="sd-avatar-ring-sm" onClick={() => fileInputRef.current?.click()}>
                      {avatarPreview
                        ? <img src={avatarPreview} alt="avatar" />
                        : <User size={24} color="#00E5FF" />}
                      <div className="sd-avatar-camera-sm"><Camera size={11} /></div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: '#F8FAFC', fontSize: '0.9rem' }}>{user?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{user?.email}</div>
                    </div>
                  </div>

                  {/* Name fields */}
                  <div className="sd-form-row">
                    <label>Full Name</label>
                    <input className="sd-input" value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} placeholder="Your full name" required />
                  </div>
                  <div className="sd-form-row">
                    <label>Display Name</label>
                    <input className="sd-input" value={profileForm.displayName} onChange={(e) => setProfileForm((p) => ({ ...p, displayName: e.target.value }))} placeholder="How your name appears on screen" />
                  </div>
                  <div className="sd-form-row">
                    <label>Bio</label>
                    <textarea className="sd-input sd-textarea" value={profileForm.bio} onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))} placeholder="A short bio about yourself and your craft…" rows={3} />
                  </div>

                  {/* Roles */}
                  <div className="sd-form-row">
                    <label>Your Roles</label>
                    <div className="sd-chip-grid">
                      {ALL_ROLES.map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`sd-chip ${profileForm.roles.includes(r) ? 'active' : ''}`}
                          onClick={() => toggleRole(r)}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Favorite Films */}
                  <div className="sd-form-row">
                    <label>Favorite Films</label>
                    <div className="sd-film-chips">
                      {profileForm.favoriteFilms.map((film) => (
                        <span key={film} className="sd-film-chip">
                          <Film size={11} />
                          {film}
                          <button type="button" onClick={() => removeFavoriteFilm(film)}><X size={10} /></button>
                        </span>
                      ))}
                    </div>
                    <div className="sd-film-add-row">
                      <input
                        className="sd-input"
                        placeholder="Add a film title…"
                        value={newFilm}
                        onChange={(e) => setNewFilm(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFavoriteFilm(); } }}
                      />
                      <button type="button" className="sd-add-btn" onClick={addFavoriteFilm}><PlusCircle size={16} /></button>
                    </div>
                  </div>

                  {/* Favorite Genres */}
                  <div className="sd-form-row">
                    <label>Favorite Genres</label>
                    <div className="sd-chip-grid">
                      {ALL_GENRES.map((g) => (
                        <button
                          key={g}
                          type="button"
                          className={`sd-chip genre ${profileForm.favoriteGenres.includes(g) ? 'active' : ''}`}
                          onClick={() => toggleGenre(g)}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button type="submit" className="cta-btn primary" style={{ width: '100%', marginTop: 4 }} disabled={savingProfile}>
                    {profileSaved ? <><CheckCircle size={16} /> Saved!</> : savingProfile ? <><Sparkles size={16} /> Saving…</> : <><Save size={16} /> Save Profile</>}
                  </button>
                </form>
              </div>

            </div>{/* end sd-col-side */}
          </div>{/* end sd-two-col */}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteModal
          project={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { CastCrewSidebar } from '../components/castcrew/CastCrewSidebar';
import { CastCrewTable } from '../components/castcrew/CastCrewTable';
import { PersonModal } from '../components/castcrew/PersonModal';
import { PersonDetailsDrawer } from '../components/castcrew/PersonDetailsDrawer';
import { CharacterLinkModal } from '../components/castcrew/CharacterLinkModal';
import { CallSheetModal } from '../components/castcrew/CallSheetModal';
import { CastCrewReportsModal } from '../components/castcrew/CastCrewReportsModal';
import { CastCrewImportModal } from '../components/castcrew/CastCrewImportModal';
import { api } from '../services/api';
import { useProject } from '../context/ProjectContext';
import {
  Users,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  LayoutGrid,
  List,
  FileSpreadsheet,
  Trash2,
  ChevronRight,
  FileText,
  Calendar,
  Sparkles,
  Link as LinkIcon
} from 'lucide-react';
import '../components/castcrew/castcrew.css';

export const CastCrewPage = () => {
  const { projectId } = useParams();
  const { activeProject, loadProjectData, scenes, characters } = useProject();

  // State
  const [people, setPeople] = useState([]);
  const [counts, setCounts] = useState({ total: 0, castTotal: 0, crewTotal: 0, vendorTotal: 0, byCategory: {}, byDepartment: {} });
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState({ type: 'all', subcategory: '' });
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [shootDayFilter, setShootDayFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  // Selection
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals & Drawer
  const [isPersonModalOpen, setIsPersonModalOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [activeDrawerPerson, setActiveDrawerPerson] = useState(null);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkingPerson, setLinkingPerson] = useState(null);
  const [isCallSheetOpen, setIsCallSheetOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Load project context
  useEffect(() => {
    if (projectId && (!activeProject || activeProject._id !== projectId)) {
      loadProjectData(projectId);
    }
  }, [projectId]);

  // Fetch directory records
  const fetchPeople = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (activeFilter.type === 'cast') {
        params.append('type', 'cast');
        if (activeFilter.subcategory && activeFilter.subcategory !== 'All Cast') {
          params.append('actingCategory', activeFilter.subcategory);
        }
      } else if (activeFilter.type === 'vendor') {
        params.append('type', 'vendor');
        if (activeFilter.subcategory && activeFilter.subcategory !== 'All Vendors') {
          params.append('businessCategory', activeFilter.subcategory);
        }
      } else if (activeFilter.type === 'crew') {
        params.append('type', 'crew');
        if (activeFilter.subcategory && activeFilter.subcategory !== 'All Crew') {
          params.append('department', activeFilter.subcategory);
        }
      }

      if (statusFilter && statusFilter !== 'All Status') {
        params.append('status', statusFilter);
      }
      if (shootDayFilter) {
        params.append('shootDay', shootDayFilter);
      }
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }
      params.append('sort', sortField);
      params.append('order', sortOrder);

      const res = await api.get(`/projects/${projectId}/people?${params.toString()}`);
      setPeople(res?.people || []);
      setCounts(res?.counts || { total: 0, castTotal: 0, crewTotal: 0, vendorTotal: 0, byCategory: {}, byDepartment: {} });
    } catch (err) {
      console.warn('Failed to fetch people directory:', err.message);
    } finally {
      setLoading(false);
    }
  }, [projectId, activeFilter, statusFilter, shootDayFilter, searchQuery, sortField, sortOrder]);

  useEffect(() => {
    fetchPeople();
  }, [fetchPeople]);

  // Handle Sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Selection Handlers
  const handleToggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSelectAll = () => {
    if (selectedIds.length === people.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(people.map((p) => p._id));
    }
  };

  // Save Person (Create or Update)
  const handleSavePerson = async (formData, isEdit) => {
    if (isEdit && editingPerson) {
      const updated = await api.put(`/projects/${projectId}/people/${editingPerson._id}`, formData);
      setPeople((prev) => prev.map((p) => (p._id === editingPerson._id ? (updated?.person || updated) : p)));
      if (activeDrawerPerson?._id === editingPerson._id) {
        setActiveDrawerPerson(updated?.person || updated);
      }
    } else {
      const created = await api.post(`/projects/${projectId}/people`, formData);
      setPeople((prev) => [created?.person || created, ...prev]);
    }
    fetchPeople();
  };

  // Delete Single Person
  const handleDeletePerson = async (person) => {
    if (!window.confirm(`Are you sure you want to delete "${person.name}" from the production directory?`)) {
      return;
    }
    try {
      await api.delete(`/projects/${projectId}/people/${person._id}`);
      setPeople((prev) => prev.filter((p) => p._id !== person._id));
      setSelectedIds((prev) => prev.filter((id) => id !== person._id));
      if (activeDrawerPerson?._id === person._id) {
        setActiveDrawerPerson(null);
      }
      fetchPeople();
    } catch (err) {
      alert(`Failed to delete: ${err.message}`);
    }
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} people from the directory?`)) {
      return;
    }
    try {
      await api.post(`/projects/${projectId}/people/bulk-delete`, { personIds: selectedIds });
      setPeople((prev) => prev.filter((p) => !selectedIds.includes(p._id)));
      setSelectedIds([]);
      if (activeDrawerPerson && selectedIds.includes(activeDrawerPerson._id)) {
        setActiveDrawerPerson(null);
      }
      fetchPeople();
    } catch (err) {
      alert(`Bulk delete failed: ${err.message}`);
    }
  };

  // Status Change from Drawer
  const handleStatusChange = async (person, newStatus) => {
    try {
      const res = await api.put(`/projects/${projectId}/people/${person._id}`, { status: newStatus });
      const updated = res?.person || res;
      setPeople((prev) => prev.map((p) => (p._id === person._id ? { ...p, status: newStatus } : p)));
      setActiveDrawerPerson((prev) => (prev ? { ...prev, status: newStatus } : null));
    } catch (err) {
      console.warn('Status update failed:', err.message);
    }
  };

  // Link Character Handler
  const handleLinkCharacterSave = async ({ personId, characterId, characterName, characterType, actingCategory }) => {
    try {
      const res = await api.post(`/projects/${projectId}/people/character-assignment`, {
        actorId: personId,
        characterId,
        characterName,
        characterType,
        actingCategory
      });
      const updatedActor = res?.actor || res;
      setPeople((prev) => prev.map((p) => (p._id === personId ? { ...p, characterId, characterName, characterType, actingCategory } : p)));
      if (activeDrawerPerson?._id === personId) {
        setActiveDrawerPerson((prev) => ({ ...prev, characterId, characterName, characterType, actingCategory }));
      }
    } catch (err) {
      throw err;
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Type', 'Role / Character', 'Department', 'Status', 'Phone', 'Email', 'Daily Rate', 'Total Amount', 'Shoot Days', 'Assigned Scenes'];
    const rows = people.map((p) => [
      `"${p.name || ''}"`,
      `"${p.type || ''}"`,
      `"${p.characterName || p.jobTitle || p.businessCategory || ''}"`,
      `"${p.department || ''}"`,
      `"${p.status || ''}"`,
      `"${p.phone || ''}"`,
      `"${p.email || ''}"`,
      p.dailyRate || 0,
      p.contractAmount || p.totalCost || p.agreedAmount || 0,
      `"${(p.shootDays || []).join(';')}"`,
      `"${(p.assignedScenes || []).join(';')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject?.title || 'Production'}_Cast_Crew_Directory.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="castcrew-root-layout">
      <Navbar />

      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Project Navigation Panel for Context */}
          <ProjectNavPanel currentProjectId={projectId} />

          {/* Cast & Crew Top Header */}
          <div className="castcrew-top-header">
            <div>
              <div className="castcrew-breadcrumbs">
                <Link to="/dashboard">Dashboard</Link>
                <ChevronRight size={14} />
                <Link to={`/projects/${projectId}/screenplay`}>{activeProject?.title || 'Project'}</Link>
                <ChevronRight size={14} />
                <span className="active">Cast & Crew Management</span>
              </div>
              <div className="castcrew-title-row" style={{ marginTop: 4 }}>
                <Users size={24} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Production Cast & Crew
                </h1>
                <span className="castcrew-badge" style={{ fontSize: '0.8rem' }}>
                  {counts.total || people.length} People
                </span>
              </div>
            </div>

            {/* Header Actions */}
            <div className="castcrew-header-actions">
              {/* Search */}
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search talent, crew, vendors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="catalog-input"
                  style={{ paddingLeft: 32, width: 230, height: 36, fontSize: '0.84rem' }}
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="catalog-select"
                style={{ height: 36, fontSize: '0.84rem', width: 130 }}
              >
                <option value="All Status">All Status</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="On Hold">On Hold</option>
                <option value="Active">Active</option>
                <option value="Wrapped">Wrapped</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              {/* View Toggle */}
              <div className="catalog-view-toggle">
                <button
                  type="button"
                  className={viewMode === 'table' ? 'active' : ''}
                  onClick={() => setViewMode('table')}
                  title="Table View"
                >
                  <List size={16} />
                </button>
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                  title="Card Grid View"
                >
                  <LayoutGrid size={16} />
                </button>
              </div>

              {/* Call Sheet Button */}
              <button
                type="button"
                className="catalog-btn secondary"
                onClick={() => setIsCallSheetOpen(true)}
                title="Generate Daily Call Sheet"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Calendar size={16} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                <span>Call Sheet</span>
              </button>

              {/* Reports Button */}
              <button
                type="button"
                className="catalog-btn secondary"
                onClick={() => setIsReportsOpen(true)}
                title="Production Cast & Crew Reports"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <FileSpreadsheet size={16} />
                <span>Reports</span>
              </button>

              {/* Import CSV */}
              <button
                type="button"
                className="catalog-btn secondary"
                onClick={() => setIsImportOpen(true)}
                title="Import from CSV spreadsheet"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Upload size={16} />
                <span>Import</span>
              </button>

              {/* Export CSV */}
              <button
                type="button"
                className="catalog-btn secondary"
                onClick={handleExportCSV}
                title="Export current list to CSV"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Download size={16} />
                <span>Export</span>
              </button>

              {/* Bulk Delete button when items selected */}
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  className="catalog-btn danger"
                  onClick={handleBulkDelete}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Trash2 size={16} />
                  <span>Delete ({selectedIds.length})</span>
                </button>
              )}

              {/* + Add Person Button */}
              <button
                type="button"
                className="catalog-btn primary"
                onClick={() => {
                  setEditingPerson(null);
                  setIsPersonModalOpen(true);
                }}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Plus size={16} />
                <span>Add Person</span>
              </button>
            </div>
          </div>

          {/* 3-Panel Main Layout */}
          <div className="castcrew-main-content">
            {/* Left Sidebar: Categories & Departments */}
            <CastCrewSidebar
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
              counts={counts}
              people={people}
            />

            {/* Center Area: Directory Table / Grid */}
            <div className="castcrew-center-pane">
              <CastCrewTable
                people={people}
                loading={loading}
                selectedIds={selectedIds}
                onToggleSelect={handleToggleSelect}
                onSelectAll={handleSelectAll}
                onPersonClick={(person) => setActiveDrawerPerson(person)}
                onEditPerson={(person) => {
                  setEditingPerson(person);
                  setIsPersonModalOpen(true);
                }}
                onDeletePerson={handleDeletePerson}
                onLinkCharacter={(person) => {
                  setLinkingPerson(person);
                  setIsLinkModalOpen(true);
                }}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                viewMode={viewMode}
              />
            </div>

            {/* Right Drawer: Person Details */}
            <PersonDetailsDrawer
              person={activeDrawerPerson}
              isOpen={Boolean(activeDrawerPerson)}
              onClose={() => setActiveDrawerPerson(null)}
              onEdit={(person) => {
                setEditingPerson(person);
                setIsPersonModalOpen(true);
              }}
              onDelete={handleDeletePerson}
              onLinkCharacter={(person) => {
                setLinkingPerson(person);
                setIsLinkModalOpen(true);
              }}
              onStatusChange={handleStatusChange}
              characters={characters}
              scenes={scenes}
            />
          </div>
        </div>
      </div>

      {/* Add / Edit Person Modal */}
      <PersonModal
        isOpen={isPersonModalOpen}
        onClose={() => {
          setIsPersonModalOpen(false);
          setEditingPerson(null);
        }}
        onSave={handleSavePerson}
        initialData={editingPerson}
        characters={characters}
        scenes={scenes}
      />

      {/* Screenplay Character Link Modal */}
      <CharacterLinkModal
        isOpen={isLinkModalOpen}
        onClose={() => {
          setIsLinkModalOpen(false);
          setLinkingPerson(null);
        }}
        onSave={handleLinkCharacterSave}
        person={linkingPerson}
        characters={characters}
      />

      {/* Daily Call Sheet Modal */}
      <CallSheetModal
        isOpen={isCallSheetOpen}
        onClose={() => setIsCallSheetOpen(false)}
        projectId={projectId}
        projectTitle={activeProject?.title || 'Production'}
      />

      {/* Production Reports Modal */}
      <CastCrewReportsModal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
        projectId={projectId}
        projectTitle={activeProject?.title || 'Production'}
        people={people}
        characters={characters}
      />

      {/* CSV Import Modal */}
      <CastCrewImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        projectId={projectId}
        onImportSuccess={() => fetchPeople()}
      />
    </div>
  );
};

export default CastCrewPage;


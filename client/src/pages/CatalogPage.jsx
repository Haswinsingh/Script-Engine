import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { CatalogSidebar } from '../components/catalog/CatalogSidebar';
import { CatalogTable } from '../components/catalog/CatalogTable';
import { CatalogItemModal } from '../components/catalog/CatalogItemModal';
import { CatalogDetailsDrawer } from '../components/catalog/CatalogDetailsDrawer';
import { CatalogImportModal } from '../components/catalog/CatalogImportModal';
import { CatalogReportsModal } from '../components/catalog/CatalogReportsModal';
import { api } from '../services/api';
import { useProject } from '../context/ProjectContext';
import {
  Package,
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
  Database,
  ArrowUpDown
} from 'lucide-react';
import '../components/catalog/catalog.css';

export const CatalogPage = () => {
  const { projectId } = useParams();
  const { activeProject, loadProjectData, scenes, characters } = useProject();

  // State
  const [items, setItems] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All Items');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [sceneFilter, setSceneFilter] = useState('');
  const [shootDayFilter, setShootDayFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  // Selection
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals & Drawer
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [activeDrawerItem, setActiveDrawerItem] = useState(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isReportsModalOpen, setIsReportsModalOpen] = useState(false);

  // Financial totals
  const totalEstimated = useMemo(() => items.reduce((acc, i) => acc + (i.estimatedCost || 0), 0), [items]);
  const totalActual = useMemo(() => items.reduce((acc, i) => acc + (i.actualCost || 0), 0), [items]);

  // Load project context
  useEffect(() => {
    if (projectId && (!activeProject || activeProject._id !== projectId)) {
      loadProjectData(projectId);
    }
  }, [projectId]);

  // Fetch catalog records from backend
  const fetchCatalogItems = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All Items') params.append('category', selectedCategory);
      if (statusFilter && statusFilter !== 'All Status') params.append('status', statusFilter);
      if (sceneFilter) params.append('scene', sceneFilter);
      if (shootDayFilter) params.append('shootDay', shootDayFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      params.append('sort', sortField);
      params.append('order', sortOrder);

      const res = await api.get(`/projects/${projectId}/catalog?${params.toString()}`);
      setItems(res?.items || []);
      setCategoryCounts(res?.categoryCounts || {});
    } catch (err) {
      console.warn('Failed to fetch catalog items:', err.message);
    } finally {
      setLoading(false);
    }
  }, [projectId, selectedCategory, statusFilter, sceneFilter, shootDayFilter, searchQuery, sortField, sortOrder]);

  useEffect(() => {
    fetchCatalogItems();
  }, [fetchCatalogItems]);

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
    if (selectedIds.length === items.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i._id));
    }
  };

  // Save Item (Create or Update)
  const handleSaveItem = async (formData, isEdit) => {
    if (isEdit && editingItem) {
      const res = await api.put(`/projects/${projectId}/catalog/${editingItem._id}`, formData);
      setItems((prev) => prev.map((i) => (i._id === editingItem._id ? res.item : i)));
      if (activeDrawerItem?._id === editingItem._id) {
        setActiveDrawerItem(res.item);
      }
    } else {
      const res = await api.post(`/projects/${projectId}/catalog`, formData);
      setItems((prev) => [res.item, ...prev]);
    }
    fetchCatalogItems();
  };

  // Delete Item
  const handleDeleteItem = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name}" from the production catalog?`)) return;
    try {
      await api.delete(`/projects/${projectId}/catalog/${item._id}`);
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      if (activeDrawerItem?._id === item._id) setActiveDrawerItem(null);
      setSelectedIds((prev) => prev.filter((id) => id !== item._id));
    } catch (err) {
      alert('Failed to delete item: ' + err.message);
    }
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected assets permanently?`)) return;
    try {
      await api.post(`/projects/${projectId}/catalog/bulk-delete`, { itemIds: selectedIds });
      setItems((prev) => prev.filter((i) => !selectedIds.includes(i._id)));
      setSelectedIds([]);
      if (activeDrawerItem && selectedIds.includes(activeDrawerItem._id)) {
        setActiveDrawerItem(null);
      }
    } catch (err) {
      alert('Bulk deletion failed: ' + err.message);
    }
  };

  // Duplicate Item
  const handleDuplicateItem = async (item) => {
    try {
      const duplicateData = {
        ...item,
        name: `${item.name} (Copy)`,
        itemCode: `ITEM-${Math.floor(1000 + Math.random() * 9000)}`
      };
      delete duplicateData._id;
      const res = await api.post(`/projects/${projectId}/catalog`, duplicateData);
      setItems((prev) => [res.item, ...prev]);
      setActiveDrawerItem(res.item);
    } catch (err) {
      alert('Failed to duplicate item: ' + err.message);
    }
  };

  // Status Change from Drawer or Table
  const handleStatusChange = async (item, newStatus) => {
    try {
      const res = await api.put(`/projects/${projectId}/catalog/${item._id}`, { status: newStatus });
      setItems((prev) => prev.map((i) => (i._id === item._id ? res.item : i)));
      setActiveDrawerItem(res.item);
    } catch (err) {
      console.warn('Status change failed:', err.message);
    }
  };

  // Quick Tag Scene from Drawer
  const handleAddSceneTag = async (item, sceneLabel) => {
    try {
      const currentScenes = item.associatedScenes || [];
      if (currentScenes.includes(sceneLabel)) return;
      const updatedScenes = [...currentScenes, sceneLabel];
      const res = await api.put(`/projects/${projectId}/catalog/${item._id}`, { associatedScenes: updatedScenes });
      setItems((prev) => prev.map((i) => (i._id === item._id ? res.item : i)));
      setActiveDrawerItem(res.item);
    } catch (err) {
      console.warn('Scene tag failed:', err.message);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['Item Name', 'Category', 'Description', 'Item Code', 'Status', 'Priority', 'Associated Scenes', 'Shoot Days', 'Estimated Cost', 'Actual Cost', 'Department', 'Vendor', 'Notes'];
    const rows = items.map((i) => [
      `"${i.name || ''}"`,
      `"${i.category || ''}"`,
      `"${(i.description || '').replace(/"/g, '""')}"`,
      `"${i.itemCode || ''}"`,
      `"${i.status || ''}"`,
      `"${i.priority || ''}"`,
      `"${(i.associatedScenes || []).join('; ')}"`,
      `"${(i.shootDays || []).join('; ')}"`,
      i.estimatedCost || 0,
      i.actualCost || 0,
      `"${i.responsibleDepartment || ''}"`,
      `"${i.vendor || ''}"`,
      `"${(i.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject?.title || 'Project'}_Catalog_Export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const projectTitle = activeProject?.title || 'CHRONO: THE QUANTUM INITIATIVE';

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container">
        <Sidebar />
        <ProjectNavPanel />

        <main className="dashboard-main-pane" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
          <div className="catalog-root-layout">
            {/* Top Navigation Header */}
            <header className="catalog-top-header">
              <div>
                <div className="catalog-breadcrumbs">
                  <Link to="/dashboard">Dashboard</Link>
                  <ChevronRight size={14} />
                  <Link to={`/projects/${projectId}/editor`}>{projectTitle}</Link>
                  <ChevronRight size={14} />
                  <span className="active">Production Catalog</span>
                </div>
                <div className="catalog-title-row" style={{ marginTop: 4 }}>
                  <Database size={22} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
                  <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    Production Catalog & Asset Breakdown
                  </h1>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="catalog-header-actions">
                <div className="catalog-search-wrap">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Search assets, codes, vendors..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="catalog-search-input"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(true)}
                  className="catalog-btn secondary"
                  title="Import from CSV"
                >
                  <Upload size={14} /> Import CSV
                </button>

                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="catalog-btn secondary"
                  title="Export current view to CSV"
                >
                  <Download size={14} /> Export CSV
                </button>

                <button
                  type="button"
                  onClick={() => setIsReportsModalOpen(true)}
                  className="catalog-btn secondary"
                  title="Open Catalog Reports"
                >
                  <FileSpreadsheet size={14} /> Reports
                </button>

                {/* View Mode Toggle */}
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
                    title="Grid Card View"
                  >
                    <LayoutGrid size={16} />
                  </button>
                </div>

                {/* Add New Item */}
                <button
                  type="button"
                  onClick={() => { setEditingItem(null); setIsCreateModalOpen(true); }}
                  className="catalog-btn primary"
                >
                  <Plus size={16} /> + New Item
                </button>
              </div>
            </header>

            {/* 3-Panel Content Area */}
            <div className="catalog-main-content">
              {/* Left Sidebar - Categories */}
              <CatalogSidebar
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                categoryCounts={categoryCounts}
                totalEstimated={totalEstimated}
                totalActual={totalActual}
              />

              {/* Center Panel - Table / Inventory */}
              <section className="catalog-center-pane">
                {/* Secondary Filters Bar */}
                <div className="catalog-filter-bar">
                  <div className="catalog-filter-left">
                    {/* Status Filter */}
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="catalog-select"
                    >
                      <option value="All Status">All Statuses</option>
                      <option value="Required">Required</option>
                      <option value="Available">Available</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="In Use">In Use</option>
                      <option value="Purchased">Purchased</option>
                      <option value="Rented">Rented</option>
                      <option value="Returned">Returned</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>

                    {/* Scene Filter */}
                    <select
                      value={sceneFilter}
                      onChange={(e) => setSceneFilter(e.target.value)}
                      className="catalog-select"
                    >
                      <option value="">All Scenes</option>
                      {scenes.map((sc, i) => (
                        <option key={i} value={`Scene ${sc.sceneNumber || i + 1}`}>
                          Scene {sc.sceneNumber || i + 1}
                        </option>
                      ))}
                      <option value="Scene 1">Scene 1</option>
                      <option value="Scene 2">Scene 2</option>
                      <option value="Scene 8">Scene 8</option>
                      <option value="Scene 12">Scene 12</option>
                    </select>

                    {/* Shoot Day Filter */}
                    <select
                      value={shootDayFilter}
                      onChange={(e) => setShootDayFilter(e.target.value)}
                      className="catalog-select"
                    >
                      <option value="">All Shoot Days</option>
                      <option value="Day 1">Day 1</option>
                      <option value="Day 2">Day 2</option>
                      <option value="Day 3">Day 3</option>
                      <option value="Day 4">Day 4</option>
                    </select>

                    {/* Active Filters Clear Button */}
                    {(selectedCategory !== 'All Items' || statusFilter !== 'All Status' || sceneFilter || shootDayFilter || searchQuery) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('All Items');
                          setStatusFilter('All Status');
                          setSceneFilter('');
                          setShootDayFilter('');
                          setSearchQuery('');
                        }}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--color-cyan, #00E5FF)',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          textDecoration: 'underline'
                        }}
                      >
                        Reset filters
                      </button>
                    )}
                  </div>

                  {/* Bulk Actions */}
                  {selectedIds.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {selectedIds.length} assets selected
                      </span>
                      <button
                        type="button"
                        onClick={handleBulkDelete}
                        className="catalog-btn danger"
                        style={{ height: 32, fontSize: '0.8rem' }}
                      >
                        <Trash2 size={13} /> Delete Selected
                      </button>
                    </div>
                  )}
                </div>

                {/* Main Table / Grid Component */}
                <CatalogTable
                  items={items}
                  loading={loading}
                  selectedIds={selectedIds}
                  onToggleSelect={handleToggleSelect}
                  onSelectAll={handleSelectAll}
                  onItemClick={(item) => setActiveDrawerItem(item)}
                  onEditItem={(item) => { setEditingItem(item); setIsCreateModalOpen(true); }}
                  onDeleteItem={handleDeleteItem}
                  onDuplicateItem={handleDuplicateItem}
                  sortField={sortField}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                  viewMode={viewMode}
                />
              </section>
            </div>
          </div>

          {/* Create / Edit Item Modal */}
          <CatalogItemModal
            isOpen={isCreateModalOpen}
            onClose={() => { setIsCreateModalOpen(false); setEditingItem(null); }}
            onSave={handleSaveItem}
            initialData={editingItem}
            scenes={scenes}
            characters={characters}
          />

          {/* Right-Side Details Drawer */}
          <CatalogDetailsDrawer
            item={activeDrawerItem}
            isOpen={Boolean(activeDrawerItem)}
            onClose={() => setActiveDrawerItem(null)}
            onEdit={(item) => { setEditingItem(item); setIsCreateModalOpen(true); }}
            onDelete={handleDeleteItem}
            onDuplicate={handleDuplicateItem}
            onStatusChange={handleStatusChange}
            onAddSceneTag={handleAddSceneTag}
            scenes={scenes}
          />

          {/* CSV Import Modal */}
          <CatalogImportModal
            isOpen={isImportModalOpen}
            onClose={() => setIsImportModalOpen(false)}
            onImportSuccess={async (importedRows) => {
              const res = await api.post(`/projects/${projectId}/catalog/import`, { items: importedRows });
              fetchCatalogItems();
              return res;
            }}
            projectId={projectId}
          />

          {/* Reports Modal */}
          <CatalogReportsModal
            isOpen={isReportsModalOpen}
            onClose={() => setIsReportsModalOpen(false)}
            projectId={projectId}
            projectTitle={projectTitle}
          />
        </main>
      </div>
    </div>
  );
};


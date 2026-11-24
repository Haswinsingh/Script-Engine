import React, { useState, useMemo } from 'react';
import {
  Users,
  UserCheck,
  Clapperboard,
  Truck,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  Search
} from 'lucide-react';

const CAST_CATEGORIES = [
  'All Cast',
  'Lead Actor',
  'Supporting Actor',
  'Character Actor',
  'Stunt Performer',
  'Background Artist',
  'Extra',
  'Voice Artist'
];

const CREW_DEPARTMENTS = [
  'All Crew',
  'Direction',
  'Production',
  'Assistant Direction',
  'Cinematography',
  'Camera',
  'Lighting',
  'Sound',
  'Art Department',
  'Costume & Wardrobe',
  'Makeup & Hair',
  'Editing',
  'VFX',
  'Post Production',
  'Transportation',
  'Security'
];

const VENDOR_CATEGORIES = [
  'All Vendors',
  'Equipment Rentals',
  'Location Services',
  'Catering',
  'Transportation',
  'Accommodation',
  'Production Suppliers',
  'Other Vendors'
];

export const CastCrewSidebar = ({
  activeFilter = { type: 'all', subcategory: '' },
  onSelectFilter,
  selectedCategory,
  onSelectCategory,
  counts = {},
  budgetSummary = {},
  people = []
}) => {
  const [castOpen, setCastOpen] = useState(true);
  const [crewOpen, setCrewOpen] = useState(true);
  const [vendorOpen, setVendorOpen] = useState(true);
  const [filterQuery, setFilterQuery] = useState('');

  // Normalize filter whether passed as activeFilter object or selectedCategory string
  const currentFilter = useMemo(() => {
    if (activeFilter && typeof activeFilter === 'object' && activeFilter.type) {
      return activeFilter;
    }
    if (typeof selectedCategory === 'object' && selectedCategory !== null && selectedCategory.type) {
      return selectedCategory;
    }
    if (typeof selectedCategory === 'string') {
      if (selectedCategory === 'all' || !selectedCategory) return { type: 'all', subcategory: '' };
      if (selectedCategory === 'cast') return { type: 'cast', subcategory: '' };
      if (selectedCategory === 'vendor') return { type: 'vendor', subcategory: '' };
      return { type: 'crew', subcategory: selectedCategory };
    }
    return { type: 'all', subcategory: '' };
  }, [activeFilter, selectedCategory]);

  const handleSelect = (filter) => {
    if (onSelectFilter) {
      onSelectFilter(filter);
    } else if (onSelectCategory) {
      if (filter.type === 'all') onSelectCategory('all');
      else if (filter.type === 'cast') onSelectCategory(filter.subcategory && filter.subcategory !== 'All Cast' ? filter.subcategory : 'cast');
      else if (filter.type === 'vendor') onSelectCategory(filter.subcategory && filter.subcategory !== 'All Vendors' ? filter.subcategory : 'vendor');
      else onSelectCategory(filter.subcategory && filter.subcategory !== 'All Crew' ? filter.subcategory : 'crew');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
  };

  // Compute live budget summary from people if not provided directly
  const computedBudget = useMemo(() => {
    if (budgetSummary && (budgetSummary.castCost || budgetSummary.crewCost || budgetSummary.vendorCost)) {
      return budgetSummary;
    }
    const cast = (people || []).filter((p) => p.type === 'cast');
    const crew = (people || []).filter((p) => p.type === 'crew');
    const vendor = (people || []).filter((p) => p.type === 'vendor');
    return {
      castCost: cast.reduce((s, p) => s + (p.contractAmount || (p.dailyRate * (p.shootDays?.length || 1))), 0),
      crewCost: crew.reduce((s, p) => s + (p.totalCost || (p.dailyRate * (p.shootDays?.length || 1))), 0),
      vendorCost: vendor.reduce((s, p) => s + (p.agreedAmount || p.quotationAmount || 0), 0)
    };
  }, [people, budgetSummary]);

  const isAllSelected = currentFilter.type === 'all' && !currentFilter.subcategory;

  return (
    <aside className="castcrew-people-sidebar">
      {/* Search Input */}
      <div style={{ padding: '14px 14px 6px 14px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search departments..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            style={{
              width: '100%',
              height: '32px',
              paddingLeft: '30px',
              paddingRight: '10px',
              fontSize: '0.8rem',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
              color: 'var(--text-main)',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* All People master button */}
      <div
        className={`castcrew-nav-item ${isAllSelected ? 'active' : ''}`}
        style={{ marginTop: 6, marginBottom: 8 }}
        onClick={() => handleSelect({ type: 'all', subcategory: '' })}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Users size={16} />
          <span>All Production Team</span>
        </div>
        <span className="castcrew-badge">{counts.total || people.length || 0}</span>
      </div>

      {/* 1. CAST SECTION */}
      <div>
        <div className="castcrew-section-header" onClick={() => setCastOpen(!castOpen)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {castOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>Cast ({counts.castTotal || people.filter((p) => p.type === 'cast').length || 0})</span>
          </div>
        </div>

        {castOpen && (
          <div>
            {CAST_CATEGORIES.filter((c) => c.toLowerCase().includes(filterQuery.toLowerCase())).map((cat) => {
              const isActive = currentFilter.type === 'cast' && (currentFilter.subcategory === cat || (cat === 'All Cast' && !currentFilter.subcategory));
              const count = cat === 'All Cast'
                ? (counts.castTotal || people.filter((p) => p.type === 'cast').length || 0)
                : (counts.byCategory?.[cat] || people.filter((p) => p.actingCategory === cat).length || 0);

              return (
                <div
                  key={cat}
                  className={`castcrew-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelect({ type: 'cast', subcategory: cat === 'All Cast' ? '' : cat })}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <UserCheck size={14} />
                    <span>{cat}</span>
                  </div>
                  <span className="castcrew-badge">{count}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. CREW SECTION */}
      <div style={{ marginTop: 8 }}>
        <div className="castcrew-section-header" onClick={() => setCrewOpen(!crewOpen)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {crewOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>Crew ({counts.crewTotal || people.filter((p) => p.type === 'crew').length || 0})</span>
          </div>
        </div>

        {crewOpen && (
          <div>
            {CREW_DEPARTMENTS.filter((d) => d.toLowerCase().includes(filterQuery.toLowerCase())).map((dept) => {
              const isActive = currentFilter.type === 'crew' && (currentFilter.subcategory === dept || (dept === 'All Crew' && !currentFilter.subcategory));
              const count = dept === 'All Crew'
                ? (counts.crewTotal || people.filter((p) => p.type === 'crew').length || 0)
                : (counts.byDepartment?.[dept] || people.filter((p) => p.department === dept).length || 0);

              return (
                <div
                  key={dept}
                  className={`castcrew-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelect({ type: 'crew', subcategory: dept === 'All Crew' ? '' : dept })}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Clapperboard size={14} />
                    <span>{dept}</span>
                  </div>
                  <span className="castcrew-badge">{count}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. VENDORS SECTION */}
      <div style={{ marginTop: 8 }}>
        <div className="castcrew-section-header" onClick={() => setVendorOpen(!vendorOpen)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {vendorOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>Vendors ({counts.vendorTotal || people.filter((p) => p.type === 'vendor').length || 0})</span>
          </div>
        </div>

        {vendorOpen && (
          <div>
            {VENDOR_CATEGORIES.filter((v) => v.toLowerCase().includes(filterQuery.toLowerCase())).map((vcat) => {
              const isActive = currentFilter.type === 'vendor' && (currentFilter.subcategory === vcat || (vcat === 'All Vendors' && !currentFilter.subcategory));
              const count = vcat === 'All Vendors'
                ? (counts.vendorTotal || people.filter((p) => p.type === 'vendor').length || 0)
                : (counts.byCategory?.[vcat] || people.filter((p) => p.businessCategory === vcat).length || 0);

              return (
                <div
                  key={vcat}
                  className={`castcrew-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelect({ type: 'vendor', subcategory: vcat === 'All Vendors' ? '' : vcat })}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Truck size={14} />
                    <span>{vcat}</span>
                  </div>
                  <span className="castcrew-badge">{count}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Remuneration & Payroll Summary Widget */}
      <div className="catalog-sidebar-budget-widget" style={{ marginTop: 'auto' }}>
        <div className="catalog-sidebar-budget-title">
          <TrendingUp size={14} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
          <span>Talent & Crew Budget</span>
        </div>
        <div className="catalog-sidebar-budget-row">
          <span>Cast Remuneration:</span>
          <span>{formatCurrency(computedBudget.castCost)}</span>
        </div>
        <div className="catalog-sidebar-budget-row">
          <span>Crew Remuneration:</span>
          <span>{formatCurrency(computedBudget.crewCost)}</span>
        </div>
        <div className="catalog-sidebar-budget-row">
          <span>Vendor Expenses:</span>
          <span>{formatCurrency(computedBudget.vendorCost)}</span>
        </div>
        <div className="catalog-sidebar-budget-row" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '6px', marginTop: '4px' }}>
          <span>Total Commitment:</span>
          <span style={{ color: 'var(--color-cyan, #00E5FF)' }}>
            {formatCurrency((computedBudget.castCost || 0) + (computedBudget.crewCost || 0) + (computedBudget.vendorCost || 0))}
          </span>
        </div>
      </div>
    </aside>
  );
};

export default CastCrewSidebar;

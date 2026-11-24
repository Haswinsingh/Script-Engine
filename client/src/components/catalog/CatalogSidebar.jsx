import React, { useState } from 'react';
import {
  Package,
  Layers,
  Shirt,
  MapPin,
  Car,
  Camera,
  PawPrint,
  Flame,
  Sparkles,
  Sofa,
  Smile,
  MoreHorizontal,
  DollarSign,
  Search,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

const CATEGORIES = [
  { id: 'All Items', label: 'All Items', icon: Layers },
  { id: 'Props', label: 'Props', icon: Package },
  { id: 'Wardrobe', label: 'Wardrobe / Costumes', icon: Shirt },
  { id: 'Locations', label: 'Locations', icon: MapPin },
  { id: 'Vehicles', label: 'Vehicles', icon: Car },
  { id: 'Equipment', label: 'Equipment', icon: Camera },
  { id: 'Animals', label: 'Animals', icon: PawPrint },
  { id: 'Special Effects (SFX)', label: 'Special Effects (SFX)', icon: Flame },
  { id: 'Visual Effects (VFX)', label: 'Visual Effects (VFX)', icon: Sparkles },
  { id: 'Set Dressing', label: 'Set Dressing', icon: Sofa },
  { id: 'Makeup & Hair', label: 'Makeup & Hair', icon: Smile },
  { id: 'Miscellaneous', label: 'Miscellaneous', icon: MoreHorizontal }
];

export const CatalogSidebar = ({
  selectedCategory,
  onSelectCategory,
  categoryCounts = {},
  totalEstimated = 0,
  totalActual = 0,
  isCollapsed = false
}) => {
  const [catSearch, setCatSearch] = useState('');

  const filteredCategories = CATEGORIES.filter((cat) =>
    cat.label.toLowerCase().includes(catSearch.toLowerCase())
  );

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);
  };

  return (
    <aside className="catalog-category-sidebar" style={isCollapsed ? { display: 'none' } : {}}>
      <div className="catalog-category-header">
        <span>Asset Categories</span>
        <span style={{ fontSize: '0.72rem', color: 'var(--color-cyan, #00E5FF)' }}>
          {categoryCounts['All Items'] || 0} Assets
        </span>
      </div>

      {/* Category Mini Search */}
      <div style={{ padding: '10px 12px 4px 12px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Filter categories..."
            value={catSearch}
            onChange={(e) => setCatSearch(e.target.value)}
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

      {/* Categories List */}
      <ul className="catalog-category-list">
        {filteredCategories.map((cat) => {
          const Icon = cat.icon;
          const count = cat.id === 'All Items' ? categoryCounts['All Items'] || 0 : categoryCounts[cat.id] || 0;
          const isActive = selectedCategory === cat.id;

          return (
            <li
              key={cat.id}
              className={`catalog-category-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
            >
              <div className="catalog-category-name">
                <Icon size={16} />
                <span>{cat.label}</span>
              </div>
              <span className="catalog-category-badge">{count}</span>
            </li>
          );
        })}
      </ul>

      {/* Financial & Budget Widget */}
      <div className="catalog-sidebar-budget-widget">
        <div className="catalog-sidebar-budget-title">
          <TrendingUp size={14} style={{ color: 'var(--color-cyan, #00E5FF)' }} />
          <span>Asset Financials</span>
        </div>
        <div className="catalog-sidebar-budget-row">
          <span>Estimated Budget:</span>
          <span>{formatCurrency(totalEstimated)}</span>
        </div>
        <div className="catalog-sidebar-budget-row">
          <span>Actual Spend:</span>
          <span style={{ color: totalActual > totalEstimated ? '#F87171' : '#4ADE80' }}>
            {formatCurrency(totalActual)}
          </span>
        </div>
        <div className="catalog-sidebar-budget-row" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '6px', marginTop: '4px' }}>
          <span>Variance:</span>
          <span>{formatCurrency(totalEstimated - totalActual)}</span>
        </div>
      </div>
    </aside>
  );
};


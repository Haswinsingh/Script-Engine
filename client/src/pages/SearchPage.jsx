import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import { Search, ArrowRight } from 'lucide-react';

export const SearchPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    try {
      const data = await api.get(`/search?q=${encodeURIComponent(query)}`);
      setResults(data.results || []);
    } catch (err) {} finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane" style={{ maxWidth: 800 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Global Search</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Search across projects, scene headings, character names, and notes.</p>
          </div>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keyword (e.g. Quantum, Aelia, INT...)"
              className="input-field"
              style={{ flex: 1 }}
              required
            />
            <button type="submit" className="cta-btn primary">
              <Search size={16} /> Search
            </button>
          </form>

          {loading ? (
            <div>Searching...</div>
          ) : results.length === 0 && query ? (
            <div className="empty-projects-state">No matching results found for "{query}".</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {results.map((res, idx) => (
                <div
                  key={idx}
                  onClick={() => navigate(res.url)}
                  className="glass-panel"
                  style={{ padding: 16, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <span style={{ fontSize: '0.7rem', color: '#00f2fe', fontWeight: 600 }}>{res.type}</span>
                    <h4 style={{ color: '#f8fafc', margin: '2px 0' }}>{res.title}</h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{res.subtitle}</p>
                  </div>
                  <ArrowRight size={16} color="#00f2fe" />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

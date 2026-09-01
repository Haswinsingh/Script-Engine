import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import { Bell, CheckCircle, Sparkles, Folder, Download, Info, AlertTriangle, Check } from 'lucide-react';

export const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('All');

  const fetchNotifs = async () => {
    try {
      const data = await api.get('/notifications');
      setNotifications(data.notifications || []);
    } catch (err) {}
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchNotifs();
    } catch (err) {}
  };

  const tabs = ['All', 'Projects', 'AI', 'System'];

  const getRelativeTime = (dateString) => {
    if (!dateString) return '';
    const diffMs = new Date() - new Date(dateString);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getIcon = (type, category, title = '') => {
    const t = (type || category || title).toLowerCase();
    if (t.includes('ai') || t.includes('synopsis') || t.includes('generate')) return <Sparkles size={18} />;
    if (t.includes('project') || t.includes('script') || t.includes('folder')) return <Folder size={18} />;
    if (t.includes('export') || t.includes('pdf') || t.includes('download')) return <Download size={18} />;
    if (t.includes('save') || t.includes('success')) return <CheckCircle size={18} />;
    if (t.includes('fail') || t.includes('error')) return <AlertTriangle size={18} />;
    return <Info size={18} />;
  };

  const getCategoryFromNotif = (n) => {
    if (n.category) return n.category;
    const t = (n.type || n.title || '').toLowerCase();
    if (t.includes('ai') || t.includes('synopsis') || t.includes('generate')) return 'AI';
    if (t.includes('project') || t.includes('script') || t.includes('save') || t.includes('export')) return 'Projects';
    return 'System';
  };

  const filteredNotifs = notifications.filter(n => {
    if (activeTab === 'All') return true;
    return getCategoryFromNotif(n) === activeTab;
  });

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <main className="dashboard-main-pane" style={{ display: 'flex', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' }}>
          <div style={{ width: '100%', maxWidth: 700, margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#F8FAFC', margin: '0 0 6px 0' }}>Notifications</h1>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>Updates on exports, AI generation, and projects.</p>
              </div>
              <button 
                onClick={handleMarkAllRead} 
                style={{
                  background: 'transparent', border: 'none', color: '#2ed8fd', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
                }}
              >
                <Check size={14} /> Mark all read
              </button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px' }}>
              {tabs.map(tab => (
                <div 
                  key={tab} 
                  className={`notif-category-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </div>
              ))}
            </div>

            {/* Notifications List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '40px' }}>
              {filteredNotifs.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', color: '#64748b' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <Check size={24} color="#94A3B8" />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', color: '#F8FAFC', fontWeight: 600, margin: '0 0 8px 0' }}>All caught up!</h3>
                  <p style={{ fontSize: '0.85rem', margin: 0 }}>There are no new notifications here.</p>
                </div>
              ) : (
                filteredNotifs.map((n) => (
                  <div key={n._id || n.id} className={`notif-card ${!n.isRead && !n.read ? 'unread' : ''}`}>
                    {/* Unread Dot */}
                    {(!n.isRead && !n.read) ? (
                      <div className="notif-unread-dot" />
                    ) : (
                      <div style={{ width: 8, height: 8, flexShrink: 0, marginTop: 6 }} />
                    )}

                    {/* Icon */}
                    <div className="notif-icon-wrapper">
                      {getIcon(n.type, n.category, n.title)}
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0, paddingRight: 16 }}>
                      <div style={{ color: (!n.isRead && !n.read) ? '#F8FAFC' : '#cbd5e1', fontSize: '0.9rem', fontWeight: 600, marginBottom: '4px' }}>
                        {n.title}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.4 }}>
                        {n.message}
                      </div>
                      {n.action && (
                        <button className="notif-action-btn">{n.action}</button>
                      )}
                    </div>

                    {/* Timestamp */}
                    <div style={{ color: '#64748b', fontSize: '0.75rem', whiteSpace: 'nowrap', marginTop: 2 }}>
                      {getRelativeTime(n.createdAt || n.timestamp)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

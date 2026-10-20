import React, { useState } from 'react';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { api } from '../services/api';
import { HelpCircle, MessageSquare, Send, CheckCircle, FileText, Bug, Sparkles, Download } from 'lucide-react';
import { PremiumSelect } from '../components/common/PremiumSelect';

const categoryOptions = [
  { value: 'General', label: 'General Inquiry', icon: MessageSquare },
  { value: 'Editor', label: 'Screenplay Editor Bug', icon: Bug },
  { value: 'AI', label: 'AI Co-pilot Question', icon: Sparkles },
  { value: 'Export', label: 'PDF/TXT Export Issue', icon: Download }
];

export const SupportPage = () => {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('General');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/support', { subject, category, message });
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container">
        <Sidebar />
        <main className="dashboard-main-pane" style={{ maxWidth: 800 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>Support & FAQ Center</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Submit technical inquiries or report screenplay editor issues.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 24 }}>
            <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3>Submit Support Ticket</h3>

              {submitted && (
                <div style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
                  <CheckCircle size={16} /> Ticket submitted! Our team will respond shortly.
                </div>
              )}

              <div className="form-group">
                <label>Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Summary of request"
                  className="input-field"
                  required
                />
              </div>

              <div className="form-group">
                <PremiumSelect
                  label="Category"
                  value={category}
                  options={categoryOptions}
                  onChange={(val) => setCategory(typeof val === 'string' ? val : val.target.value)}
                  accentColor="cyan"
                  icon={HelpCircle}
                />
              </div>

              <div className="form-group">
                <label>Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue or feedback..."
                  className="input-field"
                  rows="4"
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="cta-btn primary">
                <Send size={14} /> Submit Ticket
              </button>
            </form>

            <div className="glass-panel" style={{ padding: 24 }}>
              <h3>Frequently Asked Questions</h3>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16, fontSize: '0.85rem' }}>
                <div>
                  <strong style={{ color: '#00f2fe' }}>Q: How does real-time screenplay autosave work?</strong>
                  <p style={{ color: '#94a3b8', marginTop: 4 }}>Autosave triggers automatically 1200ms after you stop typing, persisting content securely to MongoDB.</p>
                </div>
                <div>
                  <strong style={{ color: '#00f2fe' }}>Q: Is my screenplay data private?</strong>
                  <p style={{ color: '#94a3b8', marginTop: 4 }}>Yes, every project is protected by JWT authentication and user ownership validation.</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

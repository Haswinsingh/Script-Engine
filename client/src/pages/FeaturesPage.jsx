import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Film,
  Cpu,
  Users,
  FileText,
  Layers,
  Share2,
  Wand2,
  BookOpen,
  CheckCircle2,
  Zap
} from 'lucide-react';

export const FeaturesPage = ({ onReplayIntro }) => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const featuresList = [
    {
      icon: Cpu,
      color: '#00E5FF',
      title: 'AI Screenplay Copilot',
      description: 'Generate loglines, scene extensions, dialogue polishing, and shot lists with context-aware AI trained on master screenplays.',
      highlights: ['Dialogue Enhancer', 'Scene Generator', 'Logline Generator']
    },
    {
      icon: FileText,
      color: '#3B82F6',
      title: 'Industry Screenplay Editor',
      description: 'Automated standard screenplay formatting for Scene Headings, Action, Characters, Dialogue, Parentheticals, and Transitions.',
      highlights: ['Real-time Pagination', 'Auto-formatting', 'Keyboard Shortcuts']
    },
    {
      icon: Users,
      color: '#A855F7',
      title: 'Character Development Studio',
      description: 'Build deep character archetypes, goals, internal conflicts, voice guidelines, and backstories with AI assistance.',
      highlights: ['Archetype Templates', 'Relationship Maps', 'AI Voice Tuner']
    },
    {
      icon: Film,
      color: '#7C3AED',
      title: 'Scene Manager & Beat Sheet',
      description: 'Organize, filter, and reorder scenes seamlessly with beat sheet tracking, location tagging, and scene breakdown cards.',
      highlights: ['Drag & Drop Index Cards', 'Location Tagging', 'Act Breakdown']
    },
    {
      icon: Layers,
      color: '#00E5FF',
      title: 'Act I-III Story Structure',
      description: 'Visual beat sheet planning supporting classic three-act structure, hero’s journey, save the cat, and sequence beat planning.',
      highlights: ['3-Act Outline', 'Save The Cat Framework', 'Pacing Heatmaps']
    },
    {
      icon: Share2,
      color: '#10B981',
      title: 'PDF Export & Sharing',
      description: 'Export industry-standard Final Draft compatible PDF screenplays and generate encrypted share links with custom read permissions.',
      highlights: ['Industry PDF Standard', 'Watermarking', 'Encrypted Share Links']
    },
    {
      icon: Wand2,
      color: '#EC4899',
      title: 'AI Studio Integration',
      description: 'Custom AI prompt studio for brainstorming plot twists, dialogue variations, scene rewrites, and cinematic scene mood descriptions.',
      highlights: ['Custom Prompts', 'Tone & Style Controls', 'Brainstorming Suite']
    },
    {
      icon: BookOpen,
      color: '#F59E0B',
      title: 'Pre-built Screenplay Templates',
      description: 'Jumpstart your script instantly with industry-crafted templates for Feature Film, TV Pilot, Stage Play, Short Film, and Commercials.',
      highlights: ['Feature Film Starter', 'TV Drama Pilot', 'Short Script Preset']
    }
  ];

  return (
    <div className="landing-root">
      <Navbar onReplayIntro={onReplayIntro} />

      {/* Features Page Hero Header */}
      <section className="features-hero-section" style={{ paddingTop: 130, paddingBottom: 60, textAlign: 'center', position: 'relative' }}>
        <div className="hero-vignette" style={{ pointerEvents: 'none' }} />
        
        <div style={{ position: 'relative', zIndex: 10, maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="hero-badge-pill"
            style={{ marginBottom: 20 }}
          >
            <Sparkles size={13} color="#00E5FF" />
            <span>POWERFUL STORYTELLING SUITE</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="hero-title"
            style={{ fontSize: '3.2rem', marginBottom: 20 }}
          >
            Everything You Need to Write &amp; Produce<br />
            <span className="hero-title-cyan">Blockbuster </span>
            <span className="hero-title-purple">Screenplays.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hero-subtitle"
            style={{ margin: '0 auto 36px auto', maxWidth: 720 }}
          >
            The next-generation AI studio designed specifically for screenwriters, directors, and production studios. Accelerate your creative process from initial logline to polished draft.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hero-cta-group"
            style={{ justifyContent: 'center' }}
          >
            <button
              onClick={() => navigate('/signup')}
              className="cta-btn primary-gradient"
            >
              <span>Get Started Free</span>
              <ArrowRight size={18} />
            </button>

            <button
              onClick={() => navigate('/')}
              className="cta-btn glass-secondary"
            >
              <ArrowLeft size={18} />
              <span>Back to Home</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* Feature Showcase Grid Section */}
      <section className="landing-features" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="section-header"
        >
          <div className="category-pill-purple">BUILT FOR CREATORS</div>
          <h2>Designed for Every Stage of Production</h2>
          <p>From story outline to final polish, SCRIPT ENGINE gives you complete control over your screenplay.</p>
        </motion.div>

        <div className="feature-grid" style={{ gap: 32 }}>
          {featuresList.map((feature, idx) => {
            const IconComp = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="feature-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div>
                  <div style={{
                    width: 52,
                    height: 52,
                    borderRadius: 12,
                    background: `rgba(255, 255, 255, 0.03)`,
                    border: `1px solid ${feature.color}44`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 20
                  }}>
                    <IconComp size={28} color={feature.color} />
                  </div>

                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 12 }}>{feature.title}</h3>
                  <p style={{ lineHeight: 1.6, color: '#94A3B8', fontSize: '0.92rem' }}>{feature.description}</p>
                </div>

                <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {feature.highlights.map((item) => (
                      <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#CBD5E1' }}>
                        <CheckCircle2 size={13} color={feature.color} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="landing-cta-banner">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 99, background: 'rgba(0, 229, 255, 0.12)', border: '1px solid rgba(0, 229, 255, 0.3)', color: '#00E5FF', fontSize: '0.8rem', fontWeight: 700, marginBottom: 16 }}>
            <Zap size={14} />
            <span>START WRITING TODAY</span>
          </div>

          <h2 className="glow-text-gradient" style={{ fontSize: '2.4rem', fontWeight: 800 }}>
            Power Your Next Feature Film With SCRIPT ENGINE
          </h2>
          <p style={{ color: '#94A3B8', fontSize: '1.05rem', marginTop: 12, maxWidth: 640, marginInLine: 'auto' }}>
            Join thousands of writers, directors, and production studios crafting tomorrow's cinema with next-generation AI workflows.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 32, flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/signup')}
              className="cta-btn primary-gradient"
              style={{ padding: '14px 32px', fontSize: '1rem' }}
            >
              <span>CREATE YOUR FIRST PROJECT</span>
              <ArrowRight size={20} />
            </button>

            <button
              onClick={() => navigate('/')}
              className="cta-btn glass-secondary"
              style={{ padding: '14px 28px', fontSize: '1rem' }}
            >
              <span>Back to Home</span>
            </button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

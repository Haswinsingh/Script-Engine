// Cinematic Beat Sheet Constants

export const BEAT_COLORS = [
  { id: 'cyan', label: 'Cyan / Technology', hex: '#00E5FF', glow: 'rgba(0, 229, 255, 0.4)' },
  { id: 'blue', label: 'Electric Blue / Logic', hex: '#3B82F6', glow: 'rgba(59, 130, 246, 0.4)' },
  { id: 'purple', label: 'Violet / Mystery', hex: '#8B5CF6', glow: 'rgba(139, 92, 246, 0.4)' },
  { id: 'magenta', label: 'Magenta / Emotion', hex: '#EC4899', glow: 'rgba(236, 72, 153, 0.4)' },
  { id: 'emerald', label: 'Emerald / Growth', hex: '#10B981', glow: 'rgba(16, 185, 129, 0.4)' },
  { id: 'amber', label: 'Amber / Tension', hex: '#F59E0B', glow: 'rgba(245, 158, 11, 0.4)' },
  { id: 'red', label: 'Crimson / Danger', hex: '#EF4444', glow: 'rgba(239, 68, 68, 0.4)' },
  { id: 'indigo', label: 'Deep Indigo', hex: '#6366F1', glow: 'rgba(99, 102, 241, 0.4)' },
  { id: 'slate', label: 'Neutral Slate', hex: '#94A3B8', glow: 'rgba(148, 163, 184, 0.4)' }
];

export const DEFAULT_ACTS = [
  {
    id: 'act-1',
    name: 'Act I',
    title: 'The Setup',
    summary: 'Introduce the world, protagonist routine, inciting incident, and decisive call to action.',
    startPage: 1,
    endPage: 30,
    order: 0,
    color: '#00E5FF'
  },
  {
    id: 'act-2',
    name: 'Act II',
    title: 'Confrontation & Trials',
    summary: 'Rising tension, crossing the threshold, midpoint stakes reversal, and darkest moment.',
    startPage: 31,
    endPage: 85,
    order: 1,
    color: '#8B5CF6'
  },
  {
    id: 'act-3',
    name: 'Act III',
    title: 'Resolution & Climax',
    summary: 'Final preparation, climax confrontation, synthesis of inner/outer goal, and the new world.',
    startPage: 86,
    endPage: 110,
    order: 2,
    color: '#EC4899'
  }
];

export const DEFAULT_STRUCTURE_POINTS = [
  { id: 'sp-1', name: 'Opening Image', page: 1, color: '#00E5FF', description: 'Visual snapshot of protagonist before change' },
  { id: 'sp-2', name: 'Inciting Incident', page: 12, color: '#F59E0B', description: 'The catalyst event that disrupts life' },
  { id: 'sp-3', name: 'Break into Act II', page: 27, color: '#3B82F6', description: 'Hero commits to entering the unfamiliar world' },
  { id: 'sp-4', name: 'Midpoint', page: 55, color: '#8B5CF6', description: 'Shift from reactive to proactive, false victory/defeat' },
  { id: 'sp-5', name: 'All Is Lost', page: 75, color: '#EF4444', description: 'Dark night of the soul, whif of death' },
  { id: 'sp-6', name: 'Break into Act III', page: 85, color: '#10B981', description: 'Renewed determination with new insight' },
  { id: 'sp-7', name: 'Climax', page: 100, color: '#EF4444', description: 'Ultimate test resolving the dramatic question' },
  { id: 'sp-8', name: 'Closing Image', page: 108, color: '#00E5FF', description: 'Mirror to opening image, demonstrating transformation' }
];

export const DEFAULT_STORYLINES = [
  'Main Plot',
  'Subplot A (B-Story / Romance)',
  'Character Arc',
  'Antagonist Journey',
  'Thematic Thread'
];

export const DEFAULT_TAGS = [
  '#setup',
  '#payoff',
  '#action',
  '#character',
  '#twist',
  '#mystery',
  '#dialogue',
  '#emotion',
  '#danger'
];

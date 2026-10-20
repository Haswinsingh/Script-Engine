// Cinematic Beat Sheet Constants

export const BEAT_COLORS = [
  { id: 'cyan', label: 'Cyan / Technology', hex: '#00D9FF', glow: 'rgba(0, 217, 255, 0.4)' },
  { id: 'blue', label: 'Electric Blue / Logic', hex: '#4285FF', glow: 'rgba(66, 133, 255, 0.4)' },
  { id: 'purple', label: 'Violet / Mystery', hex: '#8257FF', glow: 'rgba(130, 87, 255, 0.4)' },
  { id: 'pink', label: 'Pink / Emotion', hex: '#FF4DA6', glow: 'rgba(255, 77, 166, 0.4)' },
  { id: 'emerald', label: 'Emerald / Growth', hex: '#20D6A1', glow: 'rgba(32, 214, 161, 0.4)' },
  { id: 'amber', label: 'Amber / Tension', hex: '#F59E0B', glow: 'rgba(245, 158, 11, 0.4)' },
  { id: 'crimson', label: 'Crimson / Danger', hex: '#EF4444', glow: 'rgba(239, 68, 68, 0.4)' },
  { id: 'indigo', label: 'Deep Indigo', hex: '#6366F1', glow: 'rgba(99, 102, 241, 0.4)' },
  { id: 'slate', label: 'Muted Slate', hex: '#64748B', glow: 'rgba(100, 116, 139, 0.4)' }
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
    color: '#00D9FF'
  },
  {
    id: 'act-2',
    name: 'Act II',
    title: 'Confrontation & Trials',
    summary: 'Rising tension, crossing the threshold, midpoint stakes reversal, and darkest moment.',
    startPage: 31,
    endPage: 85,
    order: 1,
    color: '#8257FF'
  },
  {
    id: 'act-3',
    name: 'Act III',
    title: 'Resolution & Climax',
    summary: 'Final preparation, climax confrontation, synthesis of inner/outer goal, and the new world.',
    startPage: 86,
    endPage: 110,
    order: 2,
    color: '#FF4DA6'
  }
];

export const DEFAULT_STRUCTURE_POINTS = [
  { id: 'sp-1', name: 'Opening Image', page: 1, color: '#00D9FF', description: 'Visual snapshot of protagonist before change' },
  { id: 'sp-2', name: 'Inciting Incident', page: 12, color: '#F59E0B', description: 'The catalyst event that disrupts life' },
  { id: 'sp-3', name: 'Break into Act II', page: 27, color: '#4285FF', description: 'Hero commits to entering the unfamiliar world' },
  { id: 'sp-4', name: 'Midpoint', page: 55, color: '#8257FF', description: 'Shift from reactive to proactive, false victory/defeat' },
  { id: 'sp-5', name: 'All Is Lost', page: 75, color: '#EF4444', description: 'Dark night of the soul, whiff of death' },
  { id: 'sp-6', name: 'Break into Act III', page: 85, color: '#20D6A1', description: 'Renewed determination with new insight' },
  { id: 'sp-7', name: 'Climax', page: 100, color: '#FF4DA6', description: 'Ultimate test resolving the dramatic question' },
  { id: 'sp-8', name: 'Closing Image', page: 108, color: '#00D9FF', description: 'Mirror to opening image, demonstrating transformation' }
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

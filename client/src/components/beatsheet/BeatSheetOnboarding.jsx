import React, { useState } from 'react';
import { X, Sparkles, Lightbulb, Layers, Move, FileText, Check } from 'lucide-react';

export const BeatSheetOnboarding = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: 'Capture Ideas in Brainstorm',
      subtitle: 'Capture and nurture ideas before deciding where they belong.',
      icon: Lightbulb,
      color: '#00E5FF',
      description:
        'Use the left Brainstorm area for spontaneous thoughts, character quirks, or unexpected twists. No need to assign an act or page right away.'
    },
    {
      title: 'Organize into Acts & Pages',
      subtitle: 'Build a rock-solid cinematic timeline.',
      icon: Layers,
      color: '#3B82F6',
      description:
        'Drag ideas from Brainstorm straight into Acts and onto specific page columns. The timeline keeps your entire screenplay pacing aligned and visible.'
    },
    {
      title: 'Shape Your Story Pacing',
      subtitle: 'Multi-page scenes and set-pieces.',
      icon: Move,
      color: '#8B5CF6',
      description:
        'Hover over the right edge of any assigned beat card and drag to span multiple pages (e.g. Page 12 through 15 for an intense chase sequence).'
    },
    {
      title: 'Bridge to the Script Editor',
      subtitle: 'Turn outline beats into screenplay pages.',
      icon: FileText,
      color: '#10B981',
      description:
        'Click "Open in Script" on any beat to immediately jump to that exact page in the Script Editor. Your beat sheet and screenplay work in complete harmony.'
    }
  ];

  const current = steps[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      localStorage.setItem('scriptEngine.beatSheetOnboarded', 'true');
      onClose();
    }
  };

  const handleSkip = () => {
    localStorage.setItem('scriptEngine.beatSheetOnboarded', 'true');
    onClose();
  };

  return (
    <div className="beat-modal-backdrop" onClick={onClose}>
      <div className="beat-onboarding-modal" onClick={(e) => e.stopPropagation()}>
        <button className="beat-modal-close-btn" onClick={handleSkip} title="Skip tutorial">
          <X size={16} />
        </button>

        <div className="onboarding-icon-ring" style={{ borderColor: current.color }}>
          <Icon size={28} color={current.color} />
        </div>

        <h3 className="onboarding-step-title">{current.title}</h3>
        <p className="onboarding-step-sub">{current.subtitle}</p>
        <p className="onboarding-step-desc">{current.description}</p>

        {/* Step dots */}
        <div className="onboarding-dots-row">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`onboarding-dot ${i === step ? 'active' : ''}`}
              onClick={() => setStep(i)}
            />
          ))}
        </div>

        <div className="onboarding-actions-row">
          {step > 0 ? (
            <button className="control-btn" onClick={() => setStep(step - 1)}>
              Back
            </button>
          ) : (
            <button className="control-btn" onClick={handleSkip}>
              Skip
            </button>
          )}

          <button className="cta-btn primary" onClick={handleNext}>
            {step === steps.length - 1 ? (
              <>
                <Check size={14} /> Get Started
              </>
            ) : (
              'Next'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

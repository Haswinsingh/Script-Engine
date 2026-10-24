import React from 'react';
import { MapPin } from 'lucide-react';
import { PremiumSelect } from '../common/PremiumSelect';

export const JumpToActDropdown = ({
  acts = [],
  selectedAct = '',
  onSelectAct
}) => {
  const options = acts.map((act) => ({
    value: act.name,
    label: `${act.name}${act.title ? ` — ${act.title}` : ''}`,
    badge: `p. ${act.startPage}–${act.endPage}`
  }));

  return (
    <div style={{ minWidth: '170px' }}>
      <PremiumSelect
        value={selectedAct}
        onChange={(val) => onSelectAct(typeof val === 'string' ? val : val.target.value)}
        options={options}
        placeholder="Jump to Act..."
        icon={MapPin}
        size="sm"
        accentColor="cyan"
      />
    </div>
  );
};

export default JumpToActDropdown;

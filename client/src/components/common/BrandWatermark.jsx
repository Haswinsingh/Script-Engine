import React from 'react';

export const BrandWatermark = () => {
  return (
    <div className="script-engine-background-watermark" aria-hidden="true">
      <img
        src="/script-engine-logo.png"
        alt=""
        onError={(e) => {
          e.target.src = '/src/assets/branding/script-engine-logo.png';
        }}
      />
    </div>
  );
};

export default BrandWatermark;


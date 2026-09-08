import React from 'react';

export const TitlePage = ({ titlePage, onChange, isPageActive, id, pageNumber = 1 }) => {
  const data = {
    title: titlePage?.title ?? '',
    writtenBy: titlePage?.writtenBy ?? 'written by',
    author: titlePage?.author ?? '',
    address: titlePage?.address ?? '',
    phone: titlePage?.phone ?? '',
    email: titlePage?.email ?? ''
  };

  const handleFieldChange = (field, value) => {
    onChange({
      ...titlePage,
      enabled: true,
      [field]: value
    });
  };

  return (
    <div
      id={id || `screenplay-page-${pageNumber}`}
      data-page-number={pageNumber}
      className={`screenplay-paper-page title-page-paper ${isPageActive ? 'active-page' : ''}`}
    >
      {/* Page Header Watermark */}
      <div className="page-header-watermark">
        <span>PAGE {pageNumber}</span>
        <span>TITLE PAGE</span>
      </div>

      {/* Screenplay Title Page Canvas */}
      <div className="title-page-canvas">
        {/* Upper Whitespace / Center Section */}
        <div className="title-page-center-section">
          {/* 1. Project Title */}
          <div className="title-page-field title-field-wrapper">
            <textarea
              className="title-page-textarea title-input"
              value={data.title}
              onChange={(e) => handleFieldChange('title', e.target.value.toUpperCase())}
              placeholder="PROJECT TITLE"
              rows={Math.max(1, Math.ceil((data.title || '').length / 30))}
              spellCheck="false"
            />
          </div>

          {/* 2. Written By */}
          <div className="title-page-field written-by-wrapper">
            <input
              type="text"
              className="title-page-input written-by-input"
              value={data.writtenBy}
              onChange={(e) => handleFieldChange('writtenBy', e.target.value)}
              placeholder="written by"
              spellCheck="false"
            />
          </div>

          {/* 3. Author Name */}
          <div className="title-page-field author-wrapper">
            <input
              type="text"
              className="title-page-input author-input"
              value={data.author}
              onChange={(e) => handleFieldChange('author', e.target.value)}
              placeholder="Author"
              spellCheck="false"
            />
          </div>
        </div>

        {/* Lower Whitespace Push & Bottom-Left Contact Info */}
        <div className="title-page-bottom-section">
          {/* 4. Address */}
          <div className="title-page-field contact-wrapper">
            <textarea
              className="title-page-textarea contact-input"
              value={data.address}
              onChange={(e) => handleFieldChange('address', e.target.value)}
              placeholder="Address"
              rows={Math.max(1, data.address.split('\n').length)}
              spellCheck="false"
            />
          </div>

          {/* 5. Phone */}
          <div className="title-page-field contact-wrapper">
            <input
              type="text"
              className="title-page-input contact-input"
              value={data.phone}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
              placeholder="Phone"
              spellCheck="false"
            />
          </div>

          {/* 6. E-Mail */}
          <div className="title-page-field contact-wrapper">
            <input
              type="text"
              className="title-page-input contact-input"
              value={data.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder="E-Mail"
              spellCheck="false"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TitlePage;

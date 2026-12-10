import React, { useState } from 'react';

export const SkeletonBlock = ({ width = '100%', height = '16px', radius = '6px', style = {} }) => (
  <div
    className="skeleton-box"
    style={{ width, height, borderRadius: radius, ...style }}
    aria-hidden="true"
  />
);

export const DashboardSkeleton = ({ showStats = false }) => (
  <div className="main-wrapper" aria-busy="true" aria-label="Loading dashboard">
    <div className="header-flex" style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <SkeletonBlock width="210px" height="28px" radius="6px" />
        <SkeletonBlock width="140px" height="12px" radius="4px" />
      </div>
      <SkeletonBlock width="180px" height="40px" radius="6px" />
    </div>

    {showStats && (
      <div className="stats-grid">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="stat-card">
            <SkeletonBlock width="48px" height="48px" radius="8px" />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <SkeletonBlock width="95px" height="10px" radius="4px" />
              <SkeletonBlock width="46px" height="24px" radius="6px" />
            </div>
          </div>
        ))}
      </div>
    )}

    <div className="registry-pane" style={{ minHeight: '420px' }}>
      <div className="registry-header">
        <SkeletonBlock width="220px" height="34px" radius="6px" />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <SkeletonBlock width="110px" height="34px" radius="6px" />
          <SkeletonBlock width="110px" height="34px" radius="6px" />
        </div>
      </div>

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="skeleton-table-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 2 }}>
              <SkeletonBlock width="28px" height="28px" radius="4px" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                <SkeletonBlock width="150px" height="14px" radius="4px" />
                <SkeletonBlock width="200px" height="10px" radius="4px" />
              </div>
            </div>
            <SkeletonBlock width="160px" height="12px" radius="4px" style={{ flex: 1 }} />
            <SkeletonBlock width="80px" height="12px" radius="4px" />
            <SkeletonBlock width="84px" height="24px" radius="4px" />
            <SkeletonBlock width="88px" height="16px" radius="4px" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ProjectReviewSkeleton = () => (
  <div className="main-wrapper" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }} aria-busy="true" aria-label="Loading project review">
    <div className="header-flex header-border" style={{ marginBottom: '2rem', paddingBottom: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <SkeletonBlock width="40px" height="40px" radius="6px" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <SkeletonBlock width="190px" height="28px" radius="6px" />
          <SkeletonBlock width="120px" height="14px" radius="4px" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <SkeletonBlock width="130px" height="34px" radius="6px" />
        <SkeletonBlock width="150px" height="34px" radius="6px" />
      </div>
    </div>

    <div className="registry-grid">
      <div className="col-main">
        <div className="dossier-card" style={{ gap: '2rem' }}>
          <div className="dossier-header" style={{ marginBottom: '0.5rem' }}>
            <SkeletonBlock width="220px" height="22px" radius="6px" />
            <SkeletonBlock width="90px" height="22px" radius="99px" />
          </div>

          <div className="grid-2">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <SkeletonBlock width="130px" height="12px" radius="4px" />
              <SkeletonBlock width="200px" height="26px" radius="6px" />
              <SkeletonBlock width="180px" height="12px" radius="4px" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <SkeletonBlock width="110px" height="12px" radius="4px" />
              <SkeletonBlock width="100%" height="36px" radius="6px" />
              <SkeletonBlock width="100%" height="36px" radius="6px" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <SkeletonBlock width="140px" height="32px" radius="6px" />
            <SkeletonBlock width="140px" height="32px" radius="6px" />
            <SkeletonBlock width="140px" height="32px" radius="6px" />
          </div>

          <div className="artifact-grid">
            <SkeletonBlock width="100%" height="220px" radius="12px" />
            <SkeletonBlock width="100%" height="220px" radius="12px" />
          </div>
        </div>
      </div>

      <div className="col-side">
        <div className="dossier-card" style={{ gap: '1.5rem' }}>
          <SkeletonBlock width="140px" height="22px" radius="6px" />
          <SkeletonBlock width="100%" height="120px" radius="8px" />
          <SkeletonBlock width="100%" height="48px" radius="8px" />
          <SkeletonBlock width="100%" height="48px" radius="8px" />
          <SkeletonBlock width="100%" height="48px" radius="6px" />
        </div>
      </div>
    </div>
  </div>
);

export const ArtifactImage = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {!loaded && (
        <div
          className="skeleton-box"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: 0 }}
          aria-hidden="true"
        />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.25s ease' }}
      />
    </>
  );
};

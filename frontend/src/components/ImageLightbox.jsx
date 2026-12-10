import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;
const ZOOM_STEP = 0.5;

const ImageLightbox = ({ image, onClose }) => {
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });

  useBodyScrollLock(Boolean(image));

  useEffect(() => {
    setZoom(MIN_ZOOM);
    setIsDragging(false);
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
      stageRef.current.scrollLeft = 0;
    }
  }, [image?.src]);

  useEffect(() => {
    if (!image) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  const zoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  const resetZoom = () => setZoom(MIN_ZOOM);

  const handleWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey && zoom === MIN_ZOOM && e.deltaY > 0) return;
    e.preventDefault();
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  };

  const handlePointerDown = (e) => {
    if (zoom <= MIN_ZOOM || !stageRef.current) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: stageRef.current.scrollLeft,
      scrollTop: stageRef.current.scrollTop
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag.active || !stageRef.current) return;
    stageRef.current.scrollLeft = drag.scrollLeft - (e.clientX - drag.startX);
    stageRef.current.scrollTop = drag.scrollTop - (e.clientY - drag.startY);
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  const handleDoubleClick = () => {
    setZoom((z) => (z > MIN_ZOOM ? MIN_ZOOM : 2));
  };

  return (
    <div
      className="image-lightbox-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={image.title || 'Image Preview'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="image-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="image-lightbox-toolbar">
          <span className="image-lightbox-title">{image.title || 'Preview'}</span>
          <div className="image-lightbox-controls">
            <button
              type="button"
              className="image-lightbox-btn"
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              title="Zoom out"
            >
              <ZoomOut size={15} />
            </button>
            <button
              type="button"
              className="image-lightbox-zoom-badge"
              onClick={resetZoom}
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className="image-lightbox-btn"
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              title="Zoom in"
            >
              <ZoomIn size={15} />
            </button>
            {zoom > MIN_ZOOM && (
              <button
                type="button"
                className="image-lightbox-btn"
                onClick={resetZoom}
                aria-label="Reset zoom"
                title="Reset zoom"
              >
                <RotateCcw size={14} />
              </button>
            )}
            <button
              type="button"
              className="image-lightbox-close"
              onClick={onClose}
              aria-label="Close popup"
              title="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          className={`image-lightbox-stage ${zoom > MIN_ZOOM ? 'is-zoomed' : ''} ${isDragging ? 'is-dragging' : ''}`}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onDoubleClick={handleDoubleClick}
        >
          <img
            src={image.src}
            alt={image.title || 'Submitted output'}
            draggable={false}
            style={
              zoom > MIN_ZOOM
                ? { width: `${Math.round(zoom * 100)}%`, maxWidth: 'none', maxHeight: 'none', height: 'auto' }
                : { maxWidth: '100%', maxHeight: '72vh', width: 'auto', height: 'auto' }
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ImageLightbox;

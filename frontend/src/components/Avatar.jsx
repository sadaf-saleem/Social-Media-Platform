import React, { useState, useEffect } from 'react';

// Default avatar as data URI (SVG) - always works, no network needed
const DEFAULT_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%236366f1;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%238b5cf6;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='75' cy='75' r='75' fill='url(%23grad)'/%3E%3Ccircle cx='75' cy='60' r='25' fill='white'/%3E%3Cpath d='M30 120 Q30 90 75 90 T120 120' fill='white'/%3E%3C/svg%3E";

// Profile picture mapping for known users
const PROFILE_PIC_MAP = {
  'sadaf': 'https://media.craiyon.com/2023-05-24/99a5731a5fa6414e8316028aa14ccf23.webp',
  'wasif': 'https://images.steamusercontent.com/ugc/954094572048710952/F3150C56E08A33A090AD50536C1F0A31979B1C24/?imw=637&imh=358&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=true',
  'aqib': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGD6pEacEYyCneitxPI_wJlSfdYVWuSDX5lQ&s'
};

const Avatar = ({ 
  src, 
  alt = 'User', 
  size = 48, 
  className = '', 
  style = {},
  onClick,
  username
}) => {
  const getInitialSrc = () => {
    // Priority 1: Check username mapping first (most reliable)
    if (username && PROFILE_PIC_MAP[username]) {
      return PROFILE_PIC_MAP[username];
    }
    
    // Priority 2: Use provided src if valid
    if (src && 
        typeof src === 'string' &&
        src.trim() !== '' && 
        src !== 'https://via.placeholder.com/150' && 
        src !== 'https://via.placeholder.com/48' &&
        src !== 'https://via.placeholder.com/32' &&
        src !== 'null' &&
        src !== 'undefined') {
      return src;
    }
    
    // Priority 3: Default avatar (always works - SVG data URI)
    return DEFAULT_AVATAR;
  };

  const [imgSrc, setImgSrc] = useState(getInitialSrc);
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Update image source when props change
  useEffect(() => {
    const newSrc = getInitialSrc();
    if (newSrc !== imgSrc) {
      setImgSrc(newSrc);
      setImageError(false);
      setIsLoading(true);
    }
  }, [src, username]);

  const handleError = (e) => {
    console.log('Image failed to load:', imgSrc);
    if (!imageError && imgSrc !== DEFAULT_AVATAR) {
      setImageError(true);
      setImgSrc(DEFAULT_AVATAR);
      setIsLoading(false);
    }
  };

  const handleLoad = () => {
    setIsLoading(false);
    setImageError(false);
  };

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-block',
        width: size,
        height: size,
        ...style
      }}
      onClick={onClick}
    >
      <img
        src={imgSrc}
        alt={alt}
        className={`rounded-full ${className}`}
        width={size}
        height={size}
        style={{
          objectFit: 'cover',
          backgroundColor: '#e2e8f0',
          display: 'block',
          width: size,
          height: size,
          minWidth: size,
          minHeight: size,
          maxWidth: size,
          maxHeight: size,
          border: '2px solid #e2e8f0',
          boxSizing: 'border-box',
          flexShrink: 0
        }}
        onError={handleError}
        onLoad={handleLoad}
        loading="lazy"
      />
      {isLoading && imgSrc !== DEFAULT_AVATAR && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: size,
            height: size,
            backgroundColor: '#e2e8f0',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: size * 0.3,
            color: '#6366f1'
          }}
        >
          ⏳
        </div>
      )}
    </div>
  );
};

export default Avatar;


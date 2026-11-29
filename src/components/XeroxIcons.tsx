import React from 'react';

interface IconProps {
  className?: string;
  inverted?: boolean;
}

export const FolderIcon: React.FC<IconProps> = ({ className = 'w-12 h-10', inverted = false }) => (
  <svg
    viewBox="0 0 24 20"
    className={className}
    style={{ shapeRendering: 'crispEdges' }}
    aria-hidden="true"
  >
    {/* Tab + folder outline */}
    <path
      d="M1 2h8l2 2h12v14H1V2z"
      fill={inverted ? '#080808' : '#181818'}
      stroke={inverted ? '#080808' : '#f2f2f2'}
      strokeWidth="1"
    />
    {/* Front face */}
    <rect
      x="1"
      y="6"
      width="22"
      height="12"
      fill={inverted ? '#f2f2f2' : '#d8d8d8'}
      stroke={inverted ? '#080808' : '#f2f2f2'}
      strokeWidth="1"
    />
    {/* Top crisp highlight */}
    <rect x="2" y="7" width="20" height="1" fill={inverted ? '#080808' : '#ffffff'} />
    {/* Bottom inner shadow */}
    <rect x="2" y="16" width="20" height="1" fill={inverted ? '#555555' : '#666666'} />
  </svg>
);

export const DocIcon: React.FC<IconProps> = ({ className = 'w-10 h-12', inverted = false }) => (
  <svg
    viewBox="0 0 18 22"
    className={className}
    style={{ shapeRendering: 'crispEdges' }}
    aria-hidden="true"
  >
    <path
      d="M1 1h11l5 5v15H1V1z"
      fill={inverted ? '#080808' : '#ebebeb'}
      stroke={inverted ? '#080808' : '#f2f2f2'}
      strokeWidth="1"
    />
    <path d="M12 1v5h5" fill={inverted ? '#f2f2f2' : '#7a7a7a'} />
    <path d="M12 1l5 5h-5V1z" fill={inverted ? '#f2f2f2' : '#9a9a9a'} />
    <rect x="3" y="9" width="11" height="1" fill={inverted ? '#f2f2f2' : '#141414'} />
    <rect x="3" y="12" width="11" height="1" fill={inverted ? '#f2f2f2' : '#141414'} />
    <rect x="3" y="15" width="7" height="1" fill={inverted ? '#f2f2f2' : '#141414'} />
  </svg>
);

export const LinkDocIcon: React.FC<IconProps> = ({ className = 'w-10 h-12', inverted = false }) => (
  <svg
    viewBox="0 0 18 22"
    className={className}
    style={{ shapeRendering: 'crispEdges' }}
    aria-hidden="true"
  >
    <path
      d="M1 1h11l5 5v15H1V1z"
      fill={inverted ? '#080808' : '#141414'}
      stroke={inverted ? '#080808' : '#f2f2f2'}
      strokeWidth="1"
    />
    <path d="M12 1l5 5h-5V1z" fill="#f2f2f2" />
    {/* Outward arrow */}
    <path
      d="M5 15l7-7M8 8h4v4"
      fill="none"
      stroke="#f2f2f2"
      strokeWidth="1.5"
    />
  </svg>
);

export const TerminalIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 14"
    className={className}
    style={{ shapeRendering: 'crispEdges' }}
    aria-hidden="true"
  >
    <rect x="1" y="1" width="14" height="12" fill="#080808" stroke="currentColor" strokeWidth="1" />
    <path d="M4 5l2.5 2L4 9" fill="none" stroke="currentColor" strokeWidth="1.3" />
    <rect x="8" y="9" width="4" height="1" fill="currentColor" />
  </svg>
);

export const PixelAIcon: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg
    viewBox="0 0 16 16"
    className={className}
    style={{ shapeRendering: 'crispEdges' }}
    aria-hidden="true"
  >
    <rect width="16" height="16" fill="#080808" />
    <rect x="5" y="4" width="5" height="2" fill="#f2f2f2" />
    <rect x="10" y="5" width="2" height="7" fill="#f2f2f2" />
    <rect x="5" y="7" width="5" height="1" fill="#f2f2f2" />
    <rect x="4" y="8" width="2" height="3" fill="#f2f2f2" />
    <rect x="5" y="10" width="5" height="2" fill="#f2f2f2" />
    <rect x="11" y="11" width="1" height="1" fill="#f2f2f2" />
  </svg>
);

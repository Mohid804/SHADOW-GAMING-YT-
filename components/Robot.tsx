
import React from 'react';

const Robot: React.FC = () => {
  return (
    <div className="relative flex flex-col items-center">
      <div className="animate-float relative w-48 h-48 sm:w-64 sm:h-64">
        <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-[0_0_20px_rgba(0,242,255,0.4)]">
          {/* Head */}
          <ellipse cx="200" cy="180" rx="120" ry="100" fill="#0c0c1a" stroke="#00f2ff" strokeWidth="2" />
          {/* Visor */}
          <rect x="110" y="140" width="180" height="80" rx="40" fill="#030008" />
          {/* Eyes */}
          <rect x="145" y="160" width="15" height="40" rx="7.5" fill="#00f2ff" className="animate-pulse">
             <animate attributeName="fill" values="#00f2ff;#7000ff;#00f2ff" dur="3s" repeatCount="indefinite" />
          </rect>
          <rect x="240" y="160" width="15" height="40" rx="7.5" fill="#00f2ff" className="animate-pulse">
             <animate attributeName="fill" values="#00f2ff;#7000ff;#00f2ff" dur="3s" repeatCount="indefinite" />
          </rect>
          {/* Antenna */}
          <line x1="200" y1="80" x2="200" y2="40" stroke="#00f2ff" strokeWidth="6" />
          <circle cx="200" cy="35" r="8" fill="#7000ff">
            <animate attributeName="fill" values="#7000ff;#00f2ff;#7000ff" dur="2s" repeatCount="indefinite" />
          </circle>
          {/* Body */}
          <path d="M140,280 Q200,320 260,280 L240,360 Q200,380 160,360 Z" fill="#0c0c1a" stroke="#00f2ff" strokeWidth="1" />
          {/* Left Arm */}
          <path d="M120,240 Q90,280 110,320" fill="none" stroke="#00f2ff" strokeWidth="12" strokeLinecap="round" />
          {/* Right Arm */}
          <path d="M280,240 Q320,180 260,140" fill="none" stroke="#00f2ff" strokeWidth="12" strokeLinecap="round" />
        </svg>
      </div>
      {/* Shadow */}
      <div className="animate-shadow w-24 h-4 bg-cyan-900/20 rounded-[100%] absolute bottom-[-10px] blur-xl"></div>
    </div>
  );
};

export default Robot;

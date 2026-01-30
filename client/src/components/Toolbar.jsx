import React from 'react';
import { useApp } from '../context/AppContext';

const COLORS = [
  '#0071e3', // blue
  '#34c759', // green
  '#ff9500', // orange
  '#ff3b30', // red
  '#af52de', // purple
  '#ff2d55', // pink
  '#5ac8fa', // light blue
  '#ffcc00', // yellow
];

function Toolbar() {
  const { user, logout, mode, setMode, currentColor, setCurrentColor } = useApp();

  return (
    <div className="bg-white/80 backdrop-blur-xl border-b border-[#d2d2d7]/50 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <h1 className="text-[21px] font-semibold text-[#1d1d1f] tracking-tight">
          Backyard Planning
        </h1>

        <div className="flex items-center bg-[#f5f5f7] rounded-lg p-1">
          <button
            onClick={() => setMode('select')}
            className={`px-4 py-2 rounded-md text-[15px] font-medium transition-all ${
              mode === 'select'
                ? 'bg-white text-[#1d1d1f] shadow-sm'
                : 'text-[#86868b] hover:text-[#1d1d1f]'
            }`}
          >
            Select
          </button>
          <button
            onClick={() => setMode('draw')}
            className={`px-4 py-2 rounded-md text-[15px] font-medium transition-all ${
              mode === 'draw'
                ? 'bg-white text-[#1d1d1f] shadow-sm'
                : 'text-[#86868b] hover:text-[#1d1d1f]'
            }`}
          >
            Draw
          </button>
        </div>

        {mode === 'draw' && (
          <div className="flex items-center gap-3">
            <span className="text-[15px] text-[#86868b]">Color</span>
            <div className="flex gap-1.5">
              {COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => setCurrentColor(color)}
                  className={`w-7 h-7 rounded-full transition-all ${
                    currentColor === color
                      ? 'ring-2 ring-offset-2 ring-[#0071e3] scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <span className="text-[15px] text-[#86868b]">
          {user?.name}
        </span>
        <button
          onClick={logout}
          className="text-[15px] text-[#0071e3] hover:text-[#0077ed] transition-colors font-medium"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default Toolbar;

import React from 'react';
import { useApp } from '../context/AppContext';

function PolygonList() {
  const {
    polygons,
    selectedPolygonId,
    setSelectedPolygonId,
    deletePolygon,
    calculateArea
  } = useApp();

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Delete this area and all its notes?')) {
      await deletePolygon(id);
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-5 py-4 border-b border-[#d2d2d7]/50">
        <h2 className="text-[17px] font-semibold text-[#1d1d1f]">Areas</h2>
        <p className="text-[13px] text-[#86868b] mt-0.5">
          {polygons.length} {polygons.length === 1 ? 'area' : 'areas'} defined
        </p>
      </div>

      {polygons.length === 0 ? (
        <div className="px-5 py-8 text-center">
          <p className="text-[15px] text-[#86868b]">
            No areas yet
          </p>
          <p className="text-[13px] text-[#86868b] mt-1">
            Switch to Draw mode to create one
          </p>
        </div>
      ) : (
        <div>
          {polygons.map(polygon => {
            const area = calculateArea(polygon.points);
            const isSelected = polygon.id === selectedPolygonId;

            return (
              <div
                key={polygon.id}
                onClick={() => setSelectedPolygonId(isSelected ? null : polygon.id)}
                className={`px-5 py-4 cursor-pointer transition-all border-b border-[#d2d2d7]/30 ${
                  isSelected
                    ? 'bg-[#0071e3]/5'
                    : 'hover:bg-[#f5f5f7]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: polygon.color }}
                    />
                    <span className="text-[15px] font-medium text-[#1d1d1f] truncate">
                      {polygon.name || 'Unnamed area'}
                    </span>
                  </div>
                  <button
                    onClick={(e) => handleDelete(e, polygon.id)}
                    className="text-[#86868b] hover:text-[#ff3b30] transition-colors p-1 -m-1"
                    title="Delete area"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <div className="mt-1.5 ml-6 text-[13px] text-[#86868b]">
                  est. {area.toFixed(0).toLocaleString()} sq ft
                </div>
                {polygon.notes && polygon.notes.length > 0 && (
                  <div className="mt-1 ml-6 text-[12px] text-[#86868b]">
                    {polygon.notes.length} {polygon.notes.length === 1 ? 'note' : 'notes'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PolygonList;

import React, { useState, useEffect, useRef } from 'react';

function PolygonForm({ onSubmit, onCancel, color }) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      await onSubmit(name.trim() || 'Unnamed area');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm mx-4">
        <h2 className="text-[21px] font-semibold text-[#1d1d1f] tracking-tight mb-6">
          Name this area
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-8 h-8 rounded-full flex-shrink-0 shadow-sm"
              style={{ backgroundColor: color }}
            />
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Garden area, Patio"
              className="flex-1 px-4 py-3 bg-[#f5f5f7] border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-[#1d1d1f] placeholder-[#86868b] text-[17px]"
              disabled={submitting}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="flex-1 px-5 py-3 text-[#1d1d1f] bg-[#f5f5f7] rounded-xl text-[17px] font-medium hover:bg-[#e8e8ed] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-5 py-3 bg-[#0071e3] text-white rounded-xl text-[17px] font-medium hover:bg-[#0077ed] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PolygonForm;

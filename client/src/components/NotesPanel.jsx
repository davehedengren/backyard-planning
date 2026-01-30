import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

function NotesPanel() {
  const [newNote, setNewNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  const {
    selectedPolygon,
    setSelectedPolygonId,
    addNote,
    updateNote,
    deleteNote,
    calculateArea,
    user
  } = useApp();

  if (!selectedPolygon) return null;

  const area = calculateArea(selectedPolygon.points);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || submitting) return;

    setSubmitting(true);
    try {
      await addNote(selectedPolygon.id, newNote.trim());
      setNewNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (note) => {
    setEditingId(note.id);
    setEditContent(note.content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleSaveEdit = async (noteId) => {
    if (!editContent.trim() || submitting) return;

    setSubmitting(true);
    try {
      await updateNote(noteId, selectedPolygon.id, editContent.trim());
      setEditingId(null);
      setEditContent('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (window.confirm('Delete this note?')) {
      await deleteNote(noteId, selectedPolygon.id);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <div className="border-t border-[#d2d2d7]/50 flex flex-col max-h-[50%]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#d2d2d7]/30 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: selectedPolygon.color }}
            />
            <h3 className="text-[17px] font-semibold text-[#1d1d1f]">
              {selectedPolygon.name || 'Unnamed area'}
            </h3>
          </div>
          <p className="text-[13px] text-[#86868b] mt-1 ml-5.5">
            est. {area.toFixed(0).toLocaleString()} sq ft
          </p>
        </div>
        <button
          onClick={() => setSelectedPolygonId(null)}
          className="text-[#86868b] hover:text-[#1d1d1f] transition-colors p-1 -m-1"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Notes list */}
      <div className="flex-1 overflow-auto px-5 py-4 space-y-3">
        {selectedPolygon.notes && selectedPolygon.notes.length > 0 ? (
          selectedPolygon.notes.map(note => (
            <div key={note.id} className="bg-[#f5f5f7] rounded-xl p-4">
              {editingId === note.id ? (
                <div>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full px-3 py-2 text-[15px] bg-white border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-[#1d1d1f] resize-none"
                    rows={3}
                    autoFocus
                  />
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleSaveEdit(note.id)}
                      disabled={submitting || !editContent.trim()}
                      className="px-3 py-1.5 bg-[#0071e3] text-white text-[13px] font-medium rounded-lg hover:bg-[#0077ed] transition-colors disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="px-3 py-1.5 text-[#86868b] text-[13px] font-medium hover:text-[#1d1d1f] transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[15px] text-[#1d1d1f] whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                    {note.user_id === user?.id && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => handleStartEdit(note)}
                          className="text-[#86868b] hover:text-[#0071e3] transition-colors p-1"
                          title="Edit note"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="text-[#86868b] hover:text-[#ff3b30] transition-colors p-1"
                          title="Delete note"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="mt-2.5 text-[12px] text-[#86868b]">
                    {note.user_name || 'Unknown'} · {formatDate(note.created_at)}
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-6">
            <p className="text-[15px] text-[#86868b]">No notes yet</p>
          </div>
        )}
      </div>

      {/* Add note form */}
      <form onSubmit={handleSubmit} className="px-5 py-4 border-t border-[#d2d2d7]/30">
        <div className="flex gap-3">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Add a note..."
            className="flex-1 px-4 py-2.5 text-[15px] bg-[#f5f5f7] border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-[#1d1d1f] placeholder-[#86868b]"
            disabled={submitting}
          />
          <button
            type="submit"
            disabled={!newNote.trim() || submitting}
            className="px-5 py-2.5 bg-[#0071e3] text-white text-[15px] font-medium rounded-xl hover:bg-[#0077ed] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add
          </button>
        </div>
      </form>
    </div>
  );
}

export default NotesPanel;

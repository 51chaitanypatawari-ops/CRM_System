import React, { useState } from 'react';

export default function NoteList({ notes = [], onAddNote }) {
  const [newNote, setNewNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await onAddNote(newNote.trim());
      setNewNote('');
    } catch (err) {
      setError(err.message || 'Failed to add internal note');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Internal Team Notes</h3>
        
        {/* New Note Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <textarea
              id="new-note-textarea"
              rows="3"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add an internal note... (only staff can see this)"
              className="w-full text-sm p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              disabled={isSubmitting}
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end">
            <button
              id="submit-note-btn"
              type="submit"
              disabled={isSubmitting || !newNote.trim()}
              className="px-4 py-2 bg-gray-900 text-white text-xs font-semibold rounded-lg hover:bg-gray-800 focus:outline-none transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Adding...' : 'Add Note'}
            </button>
          </div>
        </form>
      </div>

      {/* Timeline of Notes */}
      <div className="flow-root">
        <ul className="-mb-8">
          {notes.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-400">
              No internal notes yet.
            </div>
          ) : (
            notes.map((note, noteIdx) => (
              <li key={note.id || noteIdx}>
                <div className="relative pb-8">
                  {noteIdx !== notes.length - 1 ? (
                    <span
                      className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-100"
                      aria-hidden="true"
                    />
                  ) : null}
                  <div className="relative flex space-x-3">
                    <div>
                      <span className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                        {/* Note Avatar Icon */}
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 pt-1.5">
                      <div className="text-xs text-gray-400 flex items-center justify-between">
                        <span className="font-semibold text-gray-700">Internal Staff</span>
                        <time dateTime={note.created_at}>{formatDate(note.created_at)}</time>
                      </div>
                      <p className="mt-1 text-sm text-gray-600 bg-gray-50/50 border border-gray-100 rounded-lg p-3 whitespace-pre-wrap leading-relaxed shadow-sm">
                        {note.note_text}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

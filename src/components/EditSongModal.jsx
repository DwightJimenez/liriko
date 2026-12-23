import { useState } from 'react';

export default function EditSongModal({ song, onClose, onSave }) {
  const [draft, setDraft] = useState(song);

  return (
    <div className="no-print fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4">
        <h3 className="text-base font-semibold text-white">Edit Song</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
          />
          <input
            type="text"
            value={draft.artist}
            onChange={(e) => setDraft({ ...draft, artist: e.target.value })}
            className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
          />
        </div>
        <textarea
          rows={12}
          value={draft.lyrics}
          onChange={(e) => setDraft({ ...draft, lyrics: e.target.value })}
          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white"
        />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-800 text-xs">
            Cancel
          </button>
          <button
            onClick={() => onSave(draft)}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-xs font-semibold text-white"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';

export default function AddSlideModal({ position, referenceSlide, onClose, onAdd }) {
  const [label, setLabel] = useState('Custom');
  const [songTitle, setSongTitle] = useState(referenceSlide?.songTitle || '');
  const [content, setContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAdd({
      label: label.trim() || 'Custom',
      songTitle: songTitle.trim(),
      content: content.trim(),
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-100 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white">
              Add Slide ({position === 'before' ? 'Before' : 'After'} #{referenceSlide?.index + 1})
            </h3>
            <p className="text-xs text-zinc-400">Manual slide insertion</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Footer Title</label>
            <input
              type="text"
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              placeholder="Optional"
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Slide Lyrics / Text</label>
          <textarea
            rows={5}
            autoFocus
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type lyrics for this slide..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!content.trim()}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white"
          >
            Insert Slide
          </button>
        </div>
      </form>
    </div>
  );
}

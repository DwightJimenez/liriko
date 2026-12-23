import { useState } from 'react';

export default function EditSlideModal({
  slide,
  originalSlide,
  onClose,
  onSave,
  onReset,
  onDelete,
}) {
  const [content, setContent] = useState(slide.content ?? '');
  const [label, setLabel] = useState(slide.label ?? '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(slide.id, {
      label: label.trim() || originalSlide.label,
      content,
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
        className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-100 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">Edit Slide</h3>
            <p className="text-xs text-zinc-400">
              {slide.songTitle}
              {slide.artist ? ` · ${slide.artist}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Section Tag</label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            {slide.isTitleCard ? 'Slide Title' : 'Slide Lyrics'}
          </label>
          <textarea
            rows={slide.isTitleCard ? 2 : 7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white leading-relaxed focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-3">
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(slide.id);
                  onClose();
                }}
                className="text-xs text-rose-400 hover:text-rose-300 underline"
              >
                Delete slide
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={() => {
                  onReset(slide.id);
                  onClose();
                }}
                className="text-xs text-zinc-400 hover:text-zinc-200 underline"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Save Slide
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

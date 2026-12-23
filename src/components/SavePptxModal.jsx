import { useState } from 'react';

export default function SavePptxModal({
  defaultTitle,
  slideCount,
  defaultSlideTheme = 'dark',
  exporting,
  onClose,
  onConfirm,
}) {
  const [deckTitle, setDeckTitle] = useState(defaultTitle);
  const [slideTheme, setSlideTheme] = useState(defaultSlideTheme);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      title: (deckTitle || 'Liriko Slides').trim(),
      slideTheme,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-100 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Save PowerPoint Deck</h3>
            <p className="text-xs text-zinc-400">{slideCount} slides</p>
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
          <label className="block text-xs text-zinc-400 mb-1.5">Presentation Title</label>
          <input
            type="text"
            autoFocus
            value={deckTitle}
            onChange={(e) => setDeckTitle(e.target.value)}
            placeholder="e.g., Acoustic Night Setlist"
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-700 bg-zinc-950 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Slide Background</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSlideTheme('dark')}
              className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition ${
                slideTheme === 'dark'
                  ? 'border-indigo-500 bg-indigo-500/15 text-white'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Dark Slides
            </button>
            <button
              type="button"
              onClick={() => setSlideTheme('white')}
              className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition ${
                slideTheme === 'white'
                  ? 'border-indigo-500 bg-white text-zinc-950 font-semibold'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              White Slides
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium border border-zinc-700 text-zinc-300 hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={exporting}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white"
          >
            {exporting ? 'Exporting...' : 'Download .pptx'}
          </button>
        </div>
      </form>
    </div>
  );
}

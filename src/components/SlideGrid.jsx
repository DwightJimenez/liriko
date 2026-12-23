export default function SlideGrid({
  slides,
  editedSlideIds,
  onEditSlide,
  onInsertSlide,
  onPresentAt,
}) {
  return (
    <section className="lg:col-span-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-white">
          Slide Deck Preview ({slides.length} slides)
        </h2>
        <p className="text-xs text-zinc-400">Click any slide to edit</p>
      </div>

      {slides.length === 0 ? (
        <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-12 text-center text-zinc-500 text-sm">
          Your slides will appear here once you add a song.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {slides.map((slide, idx) => {
            const isEdited = editedSlideIds?.has(slide.id);
            const hasArtist =
              Boolean(slide.artist) &&
              slide.artist.trim().toLowerCase() !== 'unknown artist';

            return (
              <div key={slide.id} className="relative group">
                {/* Left (+) Button */}
                <button
                  type="button"
                  title="Add slide before"
                  aria-label="Add slide before"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInsertSlide?.(idx, 'before');
                  }}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -left-2.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center text-base font-bold transition"
                >
                  +
                </button>

                {/* Right (+) Button */}
                <button
                  type="button"
                  title="Add slide after"
                  aria-label="Add slide after"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInsertSlide?.(idx, 'after');
                  }}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center text-base font-bold transition"
                >
                  +
                </button>

                <div
                  onClick={() => onEditSlide(slide)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onEditSlide(slide);
                    }
                  }}
                  className={`text-left rounded-2xl border p-5 aspect-video flex flex-col justify-between transition cursor-pointer ${
                    slide.isTitleCard
                      ? 'bg-gradient-to-br from-indigo-950/80 to-zinc-900 border-indigo-500/40'
                      : 'bg-zinc-900 border-zinc-800 hover:border-indigo-500/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <div className="flex items-center gap-2">
                      <span className="uppercase tracking-wider font-semibold text-indigo-300">
                        {slide.label}
                      </span>
                      {isEdited && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px]">
                          Edited
                        </span>
                      )}
                    </div>
                    <span>#{idx + 1}</span>
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
                    {slide.isTitleCard ? (
                      <>
                        <p className="text-xl font-bold text-white">{slide.songTitle}</p>
                        {hasArtist && (
                          <p className="text-xs text-indigo-300 mt-1">{slide.artist}</p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-zinc-100 whitespace-pre-line line-clamp-5">
                        {slide.content}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-zinc-500">
                    <span className="truncate max-w-[70%]">{slide.songTitle}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPresentAt?.(idx);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-indigo-400 hover:text-indigo-300 font-medium transition"
                    >
                      Present
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

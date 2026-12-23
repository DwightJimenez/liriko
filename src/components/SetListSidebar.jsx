import { parseLyricsToSlides } from '../utils/lyricsParser';

export default function SetlistSidebar({
  songs,
  deduplicate,
  onMoveSong,
  onDeleteSong,
  onClearAll,
}) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-white">Event Setlist ({songs.length})</h2>
        {songs.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-zinc-500 hover:text-rose-400 transition"
          >
            Clear all
          </button>
        )}
      </div>

      {songs.length === 0 ? (
        <p className="text-xs text-zinc-500 text-center py-6">
          No songs yet. Type a song title above to build your event slides.
        </p>
      ) : (
        <ul className="space-y-2">
          {songs.map((song, idx) => {
            const hasArtist =
              Boolean(song.artist) &&
              song.artist.trim().toLowerCase() !== 'unknown artist';
            const slideCount = parseLyricsToSlides(song, deduplicate).length;

            return (
              <li
                key={song.id}
                className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{song.title}</p>
                  <p className="text-xs text-zinc-400 truncate">
                    {hasArtist ? `${song.artist} · ` : ''}
                    {slideCount} slides
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onMoveSong(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move song up"
                    className="px-1.5 py-1 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-25"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSong(idx, 1)}
                    disabled={idx === songs.length - 1}
                    aria-label="Move song down"
                    className="px-1.5 py-1 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-25"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSong(song.id)}
                    aria-label="Remove song"
                    className="px-2 py-1 rounded text-xs hover:bg-zinc-800 text-rose-400"
                  >
                    ×
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

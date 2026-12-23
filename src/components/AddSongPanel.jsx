import { useEffect, useState } from 'react';
import { searchLyricsSuggestions, searchSongMatches } from '../services/lyricsApi';

export default function AddSongPanel({ onAddSong, statusMsg, setStatusMsg }) {
  const [titleInput, setTitleInput] = useState('');
  const [manualLyrics, setManualLyrics] = useState('');
  const [showManualBox, setShowManualBox] = useState(false);
  const [loading, setLoading] = useState(false);

  const [suggestions, setSuggestions] = useState([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (showManualBox) {
      setSuggestions([]);
      setIsSuggesting(false);
      return;
    }

    const trimmed = titleInput.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSuggesting(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSuggesting(true);
      try {
        const matches = await searchLyricsSuggestions(trimmed, controller.signal, 6);
        setSuggestions(matches);
      } catch (err) {
        if (err.name !== 'AbortError') setSuggestions([]);
      } finally {
        setIsSuggesting(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [titleInput, showManualBox]);

  const resetInputs = () => {
    setTitleInput('');
    setManualLyrics('');
    setShowManualBox(false);
    setSuggestions([]);
    setSearchResults([]);
  };

  const handleSelectMatch = (item) => {
    onAddSong(item.trackName, item.artistName || '', item.plainLyrics);
    resetInputs();
    setStatusMsg({
      type: 'ok',
      text: `Added "${item.trackName}"${item.artistName ? ` by ${item.artistName}` : ''}.`,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = titleInput.trim();
    if (!title) {
      setStatusMsg({ type: 'err', text: 'Please enter a song title.' });
      return;
    }

    if (manualLyrics.trim()) {
      onAddSong(title, '', manualLyrics.trim());
      resetInputs();
      setStatusMsg({ type: 'ok', text: `Added "${title}" to your setlist.` });
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    setSearchResults([]);

    const { matches } = await searchSongMatches(title, '');
    setLoading(false);

    if (matches.length === 1) {
      handleSelectMatch(matches[0]);
      return;
    }

    if (matches.length > 1) {
      setSearchResults(matches);
      setStatusMsg({ type: 'ok', text: `Found ${matches.length} matches. Pick one below:` });
      return;
    }

    setShowManualBox(true);
    setStatusMsg({
      type: 'err',
      text: `Couldn't find "${title}". Search Google for lyrics and paste below.`,
      googleUrl: `https://www.google.com/search?q=${encodeURIComponent(`${title} lyrics`)}`,
    });
  };

  const toggleManualMode = () => {
    setShowManualBox((prev) => {
      const next = !prev;
      if (next) {
        setSuggestions([]);
        setSearchResults([]);
        setIsSuggesting(false);
        setStatusMsg(null);
      }
      return next;
    });
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 text-zinc-100">
      <h2 className="text-sm font-semibold mb-3">Add Song</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <label className="block text-xs text-zinc-400 mb-1">Song Title</label>
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder={showManualBox ? 'Custom title...' : 'Start typing a song...'}
            autoComplete="off"
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm text-white focus:outline-none focus:border-emerald-500"
          />
          {!showManualBox && isSuggesting && (
            <span className="absolute right-3 top-8 text-[10px] text-zinc-400">Searching...</span>
          )}
          {!showManualBox && suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full mt-1 z-30 bg-zinc-950 border border-zinc-700 rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto">
              {suggestions.map((item) => (
                <li key={item.id} className="border-b border-zinc-800/80 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => handleSelectMatch(item)}
                    className="w-full text-left px-3 py-2.5 hover:bg-zinc-800/90 transition flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{item.trackName}</p>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {item.artistName || 'Unknown'}
                        {item.albumName ? ` · ${item.albumName}` : ''}
                      </p>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-semibold shrink-0">+ Add</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {showManualBox && (
          <textarea
            rows={5}
            value={manualLyrics}
            onChange={(e) => setManualLyrics(e.target.value)}
            placeholder={'[Verse 1]\nLine 1...'}
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
          />
        )}

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={toggleManualMode}
            className="text-xs text-zinc-400 hover:text-zinc-200 underline"
          >
            {showManualBox ? 'Hide manual' : 'Manual'}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold"
          >
            {loading ? 'Searching...' : manualLyrics.trim() ? 'Add Song' : 'Search & Add'}
          </button>
        </div>
      </form>

      {statusMsg && (
        <div
          className={`mt-3 p-3 rounded-xl text-xs border ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
          }`}
        >
          <p>{statusMsg.text}</p>
          {statusMsg.googleUrl && (
            <a
              href={statusMsg.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-1.5 font-semibold text-indigo-400 underline"
            >
              Search on Google -&gt;
            </a>
          )}
        </div>
      )}

      {searchResults.length > 0 && (
        <ul className="mt-3 space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {searchResults.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleSelectMatch(item)}
                className="w-full text-left p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 transition"
              >
                <p className="text-xs font-semibold text-white truncate">{item.trackName}</p>
                <p className="text-[11px] text-zinc-400 truncate">{item.artistName || 'Unknown'}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

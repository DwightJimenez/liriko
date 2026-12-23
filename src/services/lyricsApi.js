export async function searchLyricsSuggestions(query, signal, limit = 6) {
  const res = await fetch(`/api/lyrics?q=${encodeURIComponent(query)}`, { signal });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.matches) ? data.matches.slice(0, limit) : [];
}

export async function searchSongMatches(title, artist) {
  const params = new URLSearchParams({ track_name: title });
  if (artist) params.set('artist_name', artist);

  try {
    const res = await fetch(`/api/lyrics?${params.toString()}`);
    if (!res.ok) return { source: null, matches: [] };
    const data = await res.json();
    const matches = Array.isArray(data?.matches) ? data.matches.slice(0, 6) : [];
    return {
      source: matches[0]?.source || null,
      matches,
    };
  } catch {
    return { source: null, matches: [] };
  }
}


export default async function handler(req, res) {
  const q = (req.query.q || '').trim();
  const trackName = (req.query.track_name || '').trim();
  const artistName = (req.query.artist_name || '').trim();

  if (!q && !trackName) {
    return res.status(400).json({ matches: [] });
  }

  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (trackName) params.set('track_name', trackName);
  if (artistName) params.set('artist_name', artistName);

  try {
    const lrclibRes = await fetch(`https://lrclib.net/api/search?${params.toString()}`, {
      headers: {
        'User-Agent': 'Liriko/1.0 (Vercel Function)',
      },
    });

    if (lrclibRes.ok) {
      const data = await lrclibRes.json();
      const matches = Array.isArray(data)
        ? data
            .filter((item) => item?.plainLyrics && item.plainLyrics.trim())
            .slice(0, 8)
            .map((item) => ({
              id: item.id,
              trackName: item.trackName,
              artistName: item.artistName,
              albumName: item.albumName,
              plainLyrics: item.plainLyrics,
              source: 'lrclib',
            }))
        : [];

      if (matches.length > 0) {
        return res.status(200).json({ matches });
      }
    }
  } catch {
    // Fall through to secondary lookup
  }

  if (artistName && trackName) {
    try {
      const ovhRes = await fetch(
        `https://api.lyrics.ovh/v1/${encodeURIComponent(artistName)}/${encodeURIComponent(trackName)}`
      );
      if (ovhRes.ok) {
        const ovhData = await ovhRes.json();
        if (ovhData?.lyrics) {
          return res.status(200).json({
            matches: [
              {
                id: `ovh-${Date.now()}`,
                trackName,
                artistName,
                albumName: '',
                plainLyrics: ovhData.lyrics,
                source: 'lyrics.ovh',
              },
            ],
          });
        }
      }
    } catch {
      // Fall through to empty response
    }
  }

  return res.status(200).json({ matches: [] });
}

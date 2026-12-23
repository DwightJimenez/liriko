const MAX_LINES_PER_SLIDE = 4;

const CHORD_TOKEN_RE =
  /^(?:[A-G][#b♯♭]?)(?:maj|min|m|dim|aug|sus|add|M)?[0-9]*(?:\/[A-G][#b♯♭]?)?$/;

const CHORD_LINE_RE =
  /^\s*(?:\[[^\]]+\]|\([^\)]+\)|(?:[A-G][#b♯♭]?(?:maj|min|m|dim|aug|sus|add|M)?[0-9]*(?:\/[A-G][#b♯♭]?)?)(?:[\s|\-/–—]+(?:[A-G][#b♯♭]?(?:maj|min|m|dim|aug|sus|add|M)?[0-9]*(?:\/[A-G][#b♯♭]?)?))*)\s*$/;

export function isChordLine(line) {
  const trimmed = (line || '').trim();
  if (!trimmed) return false;
  if (CHORD_LINE_RE.test(trimmed)) return true;

  const tokens = trimmed.split(/[\s|]+/).filter(Boolean);
  if (tokens.length === 0) return false;

  const chordCount = tokens.filter((t) =>
    CHORD_TOKEN_RE.test(t.replace(/^[\[\(]|[\]\)]$/g, ''))
  ).length;
  return chordCount >= 2 && chordCount / tokens.length >= 0.7;
}

export function stripInlineChords(line) {
  return (line || '')
    .replace(
      /[\[\(]\s*(?:[A-G][#b♯♭]?(?:maj|min|m|dim|aug|sus|add|M)?[0-9]*(?:\/[A-G][#b♯♭]?)?)\s*[\]\)]/g,
      ''
    )
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function stripChordsFromLyrics(lyrics) {
  return (lyrics || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => !isChordLine(line))
    .map((line) => stripInlineChords(line))
    .join('\n');
}

export const normalizeBlock = (text) =>
  text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function splitLinesEvenly(lines, maxLines = MAX_LINES_PER_SLIDE) {
  const cleanLines = lines.map((l) => l.trim()).filter(Boolean);
  if (cleanLines.length <= maxLines) return [cleanLines.join('\n')];

  const chunkCount = Math.ceil(cleanLines.length / maxLines);
  const baseSize = Math.floor(cleanLines.length / chunkCount);
  const remainder = cleanLines.length % chunkCount;

  const chunks = [];
  let cursor = 0;

  for (let i = 0; i < chunkCount; i++) {
    const size = baseSize + (i < remainder ? 1 : 0);
    chunks.push(cleanLines.slice(cursor, cursor + size).join('\n'));
    cursor += size;
  }

  return chunks;
}

export const parseLyricsToSlides = (song, deduplicate) => {
  const raw = stripChordsFromLyrics(song.lyrics || '').trim();
  if (!raw) return [];

  const blocks = raw
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  const seen = new Set();
  const slides = [];

  blocks.forEach((block, index) => {
    const lines = block.split('\n');
    let label = `Slide ${index + 1}`;
    let contentLines = lines;

    if (
      /^(\[.*\]|\(.*\)|verse|chorus|bridge|pre-chorus|outro|intro)/i.test(lines[0].trim()) &&
      lines.length > 1
    ) {
      label = lines[0].replace(/[\[\]:]/g, '').trim();
      contentLines = lines.slice(1);
    }

    contentLines = contentLines.filter((line) => !isChordLine(line));
    const content = contentLines.join('\n').trim();
    if (!content) return;

    const key = normalizeBlock(content);
    if (deduplicate) {
      if (seen.has(key)) return;
      seen.add(key);
    }

    const parts = splitLinesEvenly(contentLines);
    parts.forEach((partText, partIdx) => {
      slides.push({
        id: `${song.id}-${slides.length}`,
        songId: song.id,
        songTitle: song.title,
        artist: song.artist,
        label: parts.length > 1 ? `${label} (${partIdx + 1}/${parts.length})` : label,
        content: partText,
      });
    });
  });

  return slides;
};

export const buildDeckSlides = (songs, deduplicate) => {
  const list = [];
  songs.forEach((song) => {
    list.push({
      id: `${song.id}-title`,
      songId: song.id,
      isTitleCard: true,
      songTitle: song.title,
      artist: song.artist,
      label: 'Title',
      content: song.title,
    });
    list.push(...parseLyricsToSlides(song, deduplicate));
  });
  return list;
};

export const countDeduplicatedSlides = (songs) => {
  let rawCount = 0;
  let dedupCount = 0;
  songs.forEach((song) => {
    rawCount += parseLyricsToSlides(song, false).length;
    dedupCount += parseLyricsToSlides(song, true).length;
  });
  return rawCount - dedupCount;
};

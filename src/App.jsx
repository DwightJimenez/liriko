import { useMemo, useState } from 'react';
import AddSlideModal from './components/AddSlideModal';
import AddSongPanel from './components/AddSongPanel';
import EditSlideModal from './components/EditSlideModal';
import PresenterModal from './components/PresenterModal';
import SavePptxModal from './components/SavePptxModal';
import SetlistSidebar from './components/SetListSidebar';
import SlideGrid from './components/SlideGrid';
import { exportSlidesToPptx } from './utils/exportPptx';
import { buildDeckSlides, countDeduplicatedSlides } from './utils/lyricsParser';

export default function App() {
  const [songs, setSongs] = useState([]);
  const [slideOverrides, setSlideOverrides] = useState({});
  const [deletedSlideIds, setDeletedSlideIds] = useState(() => new Set());
  const [customSlides, setCustomSlides] = useState({});
  const [deduplicate, setDeduplicate] = useState(true);
  const [statusMsg, setStatusMsg] = useState(null);
  const [editingSlideId, setEditingSlideId] = useState(null);
  const [insertTarget, setInsertTarget] = useState(null);
  const [presenterStartIndex, setPresenterStartIndex] = useState(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const baseSlides = useMemo(() => buildDeckSlides(songs, deduplicate), [songs, deduplicate]);

  const allSlides = useMemo(() => {
    const result = [];

    baseSlides.forEach((slide) => {
      const bucket = customSlides[slide.id];
      if (bucket?.before?.length) {
        bucket.before.forEach((custom) => {
          if (deletedSlideIds.has(custom.id)) return;
          const override = slideOverrides[custom.id];
          result.push(
            override
              ? {
                  ...custom,
                  label: override.label ?? custom.label,
                  content: override.content ?? custom.content,
                }
              : custom
          );
        });
      }

      if (!deletedSlideIds.has(slide.id)) {
        const override = slideOverrides[slide.id];
        result.push(
          override
            ? {
                ...slide,
                label: override.label ?? slide.label,
                content: override.content ?? slide.content,
                songTitle: slide.isTitleCard ? (override.content ?? slide.songTitle) : slide.songTitle,
              }
            : slide
        );
      }

      if (bucket?.after?.length) {
        bucket.after.forEach((custom) => {
          if (deletedSlideIds.has(custom.id)) return;
          const override = slideOverrides[custom.id];
          result.push(
            override
              ? {
                  ...custom,
                  label: override.label ?? custom.label,
                  content: override.content ?? custom.content,
                }
              : custom
          );
        });
      }
    });

    return result;
  }, [baseSlides, customSlides, deletedSlideIds, slideOverrides]);

  const editedSlideIds = useMemo(() => new Set(Object.keys(slideOverrides)), [slideOverrides]);
  const duplicateCount = useMemo(() => countDeduplicatedSlides(songs), [songs]);

  const addSong = (title, artist, lyrics) => {
    setSongs((prev) => [
      ...prev,
      {
        id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        artist,
        lyrics,
      },
    ]);
    setMobileDrawerOpen(false);
  };

  const moveSong = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= songs.length) return;
    const copy = [...songs];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setSongs(copy);
  };

  const deleteSong = (id) => {
    setSongs((prev) => prev.filter((s) => s.id !== id));

    setCustomSlides((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((anchorId) => {
        if (anchorId.startsWith(`${id}-`)) {
          delete next[anchorId];
        } else {
          next[anchorId] = {
            before: (next[anchorId].before || []).filter((s) => s.songId !== id),
            after: (next[anchorId].after || []).filter((s) => s.songId !== id),
          };
        }
      });
      return next;
    });

    setSlideOverrides((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((slideId) => {
        if (slideId.startsWith(`${id}-`) || slideId.startsWith('custom-')) {
          delete next[slideId];
        }
      });
      return next;
    });

    setDeletedSlideIds((prev) => {
      const next = new Set(prev);
      [...next].forEach((slideId) => {
        if (slideId.startsWith(`${id}-`)) next.delete(slideId);
      });
      return next;
    });
  };

  const clearAllSongs = () => {
    setSongs([]);
    setCustomSlides({});
    setSlideOverrides({});
    setDeletedSlideIds(new Set());
  };

  const saveSlideOverride = (slideId, patch) => {
    setSlideOverrides((prev) => ({
      ...prev,
      [slideId]: patch,
    }));
    setEditingSlideId(null);
  };

  const resetSlideOverride = (slideId) => {
    setSlideOverrides((prev) => {
      const next = { ...prev };
      delete next[slideId];
      return next;
    });
  };

  const deleteSlide = (slideId) => {
    setDeletedSlideIds((prev) => {
      const next = new Set(prev);
      next.add(slideId);
      return next;
    });
    setSlideOverrides((prev) => {
      const next = { ...prev };
      delete next[slideId];
      return next;
    });
  };

  const handleAddCustomSlide = ({ label, songTitle, content }) => {
    if (!insertTarget) return;
    const anchor = allSlides[insertTarget.index];
    if (!anchor) return;

    const anchorKey = anchor.id.startsWith('custom-')
      ? Object.keys(customSlides).find((k) =>
          [...(customSlides[k]?.before || []), ...(customSlides[k]?.after || [])].some(
            (s) => s.id === anchor.id
          )
        ) || anchor.id
      : anchor.id;

    const newSlide = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      songId: anchor.songId,
      songTitle: songTitle || anchor.songTitle,
      artist: '',
      label,
      content,
      isTitleCard: false,
    };

    setCustomSlides((prev) => {
      const current = prev[anchorKey] || { before: [], after: [] };
      return {
        ...prev,
        [anchorKey]: {
          before:
            insertTarget.position === 'before'
              ? [...current.before, newSlide]
              : current.before,
          after:
            insertTarget.position === 'after'
              ? [...current.after, newSlide]
              : current.after,
        },
      };
    });

    setInsertTarget(null);
  };

  const handleConfirmSavePptx = async ({ title, slideTheme }) => {
    if (!allSlides.length || exporting) return;
    setExporting(true);
    try {
      await exportSlidesToPptx(allSlides, title, { slideTheme });
      setSaveModalOpen(false);
      setStatusMsg({
        type: 'ok',
        text: `Saved "${title}.pptx" (${allSlides.length} slides · ${slideTheme}).`,
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Failed to generate PowerPoint file.' });
    } finally {
      setExporting(false);
    }
  };

  const editingSlide = editingSlideId
    ? allSlides.find((s) => s.id === editingSlideId)
    : null;
  const originalEditingSlide = editingSlideId
    ? baseSlides.find((s) => s.id === editingSlideId) || editingSlide
    : null;

  const sidebarContent = (
    <div className="space-y-4">
      <AddSongPanel
        onAddSong={addSong}
        statusMsg={statusMsg}
        setStatusMsg={setStatusMsg}
      />
      <SetlistSidebar
        songs={songs}
        deduplicate={deduplicate}
        onMoveSong={moveSong}
        onDeleteSong={deleteSong}
        onClearAll={clearAllSongs}
      />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      {/* Studio Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/85 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 text-zinc-950 flex items-center justify-center font-bold text-sm">
              L
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight leading-none text-white">Liriko</h1>
              <p className="text-[11px] text-zinc-400 hidden sm:block">Slide Studio</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Add Song Icon Button */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Add song"
              className="lg:hidden w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center text-lg font-bold shadow-xs"
            >
              +
            </button>

            <button
              type="button"
              onClick={() => setDeduplicate((d) => !d)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition flex items-center gap-1.5 ${
                deduplicate
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-zinc-800 border-zinc-700 text-zinc-400'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${deduplicate ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
              <span className="hidden sm:inline">Dedupe</span>
              {deduplicate && duplicateCount > 0 ? `(-${duplicateCount})` : ''}
            </button>

            <button
              type="button"
              onClick={() => allSlides.length && setSaveModalOpen(true)}
              disabled={!allSlides.length}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition"
            >
              Save PPTX ({allSlides.length})
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Desktop Sticky Left Column */}
        <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto pr-1">
          {sidebarContent}
        </aside>

        <SlideGrid
          slides={allSlides}
          editedSlideIds={editedSlideIds}
          onEditSlide={(slide) => {
            setMobileDrawerOpen(false);
            setEditingSlideId(slide.id);
          }}
          onInsertSlide={(index, position) => {
            setMobileDrawerOpen(false);
            setInsertTarget({ index, position });
          }}
          onPresentAt={(idx) => setPresenterStartIndex(idx)}
        />
      </main>

      {/* Mobile Floating Add Button */}
      <button
        type="button"
        onClick={() => setMobileDrawerOpen(true)}
        aria-label="Add song to setlist"
        className="lg:hidden fixed bottom-5 right-5 z-30 w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl flex items-center justify-center text-2xl font-semibold"
      >
        +
      </button>

      {/* Mobile Slide-Over Popup */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md h-full overflow-y-auto p-4 space-y-4 shadow-2xl bg-zinc-950 text-zinc-100 border-l border-zinc-800">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h2 className="text-sm font-semibold">Add Songs & Setlist</h2>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-200"
              >
                Close
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      {insertTarget && (
        <AddSlideModal
          position={insertTarget.position}
          referenceSlide={{
            index: insertTarget.index,
            songTitle: allSlides[insertTarget.index]?.songTitle || '',
          }}
          onClose={() => setInsertTarget(null)}
          onAdd={handleAddCustomSlide}
        />
      )}

      {saveModalOpen && (
        <SavePptxModal
          defaultTitle={songs[0]?.title ? `${songs[0].title} Setlist` : 'Liriko Slides'}
          slideCount={allSlides.length}
          defaultSlideTheme="dark"
          exporting={exporting}
          onClose={() => setSaveModalOpen(false)}
          onConfirm={handleConfirmSavePptx}
        />
      )}

      {editingSlide && (
        <EditSlideModal
          key={editingSlide.id}
          slide={editingSlide}
          originalSlide={originalEditingSlide}
          onClose={() => setEditingSlideId(null)}
          onSave={saveSlideOverride}
          onReset={editedSlideIds.has(editingSlide.id) ? resetSlideOverride : null}
          onDelete={deleteSlide}
        />
      )}

      {presenterStartIndex !== null && (
        <PresenterModal
          slides={allSlides}
          initialIndex={presenterStartIndex}
          onClose={() => setPresenterStartIndex(null)}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from "react";

export default function PresenterModal({ slides, initialIndex, onClose }) {
  const [slideIndex, setSlideIndex] = useState(initialIndex);
  const [blackout, setBlackout] = useState(false);
  const [whiteSlides, setWhiteSlides] = useState(false);

  useEffect(() => {
    setSlideIndex(initialIndex);
    setBlackout(false);
  }, [initialIndex]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setBlackout(false);
        setSlideIndex((prev) => Math.min(prev + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setBlackout(false);
        setSlideIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key.toLowerCase() === "b") {
        e.preventDefault();
        setBlackout((prev) => !prev);
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length, onClose]);

  const currentSlide = slides[slideIndex];
  if (!currentSlide) return null;

  return (
    <div
      onClick={() => {
        setBlackout(false);
        setSlideIndex((prev) => Math.min(prev + 1, slides.length - 1));
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-8 sm:p-16 select-none cursor-pointer transition-colors ${
        blackout
          ? "bg-black"
          : whiteSlides
            ? "bg-white text-zinc-950"
            : "bg-black text-white"
      }`}
    >
      {!blackout ? (
        <>
          <div className='max-w-5xl w-full text-center'>
            {currentSlide.isTitleCard && (
              <>
                <p className='text-5xl sm:text-7xl font-extrabold'>
                  {currentSlide.songTitle}
                </p>
                {currentSlide.artist &&
                  currentSlide.artist.trim().toLowerCase() !==
                    "unknown artist" && (
                    <p
                      className={`text-xl sm:text-3xl mt-4 ${whiteSlides ? "text-indigo-600" : "text-indigo-400"}`}
                    >
                      {currentSlide.artist}
                    </p>
                  )}
              </>
            )}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className='fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300'
          >
            <button onClick={() => setSlideIndex((p) => Math.max(p - 1, 0))}>
              ← Prev
            </button>
            <span>
              {slideIndex + 1} / {slides.length}
            </span>
            <button
              onClick={() =>
                setSlideIndex((p) => Math.min(p + 1, slides.length - 1))
              }
            >
              Next →
            </button>
            <span>|</span>
            <button
              onClick={() => setWhiteSlides((w) => !w)}
              className='text-white font-medium'
            >
              {whiteSlides ? "Dark Slide" : "White Slide"}
            </button>
            <button onClick={() => setBlackout(true)}>Blackout (B)</button>
            <button onClick={onClose} className='text-rose-400'>
              Exit (Esc)
            </button>
          </div>
        </>
      ) : (
        <div className='text-xs text-zinc-700'>Press B or click to resume</div>
      )}
    </div>
  );
}

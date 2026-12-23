export default function PrintSlides({ slides }) {
  return (
    <div className="hidden print:block">
      {slides.map((slide, idx) => (
        <div key={`print-${slide.id}-${idx}`} className="print-slide">
          {slide.isTitleCard ? (
            <>
              <h1 className="text-6xl font-extrabold text-white">{slide.songTitle}</h1>
              <p className="text-2xl text-indigo-400 mt-4">{slide.artist}</p>
            </>
          ) : (
            <p className="text-4xl font-bold whitespace-pre-line leading-relaxed text-white">
              {slide.content}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

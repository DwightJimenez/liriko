import PptxGenJS from "pptxgenjs";

function sanitizeFilename(name) {
  const cleaned = (name || "liriko-slides")
    .trim()
    .replace(/[<>:"/\\|?*]+/g, "")
    .replace(/\s+/g, "-")
    .toLowerCase();
  return `${cleaned || "liriko-slides"}.pptx`;
}

export async function exportSlidesToPptx(
  slides,
  title = "Liriko Live Event Slides",
  options = {},
) {
  if (!slides.length) return;

  const isWhite = options.slideTheme === "white";
  const bgColor = isWhite ? "FFFFFF" : "020617";
  const titleColor = isWhite ? "0F172A" : "FFFFFF";
  const artistColor = isWhite ? "4F46E5" : "818CF8";
  const bodyColor = isWhite ? "1E293B" : "F8FAFC";
  const footerColor = "64748B";

  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.title = title;

  slides.forEach((slideData) => {
    const slide = pptx.addSlide();
    slide.background = { color: bgColor };

    if (slideData.isTitleCard) {
      slide.addText(slideData.songTitle, {
        x: 0.6,
        y: 1.8,
        w: 8.8,
        h: 1.4,
        fontSize: 44,
        bold: true,
        color: titleColor,
        align: "center",
        valign: "middle",
      });

      if (slideData.artist) {
        slide.addText(slideData.artist, {
          x: 0.6,
          y: 3.2,
          w: 8.8,
          h: 0.6,
          fontSize: 20,
          color: artistColor,
          align: "center",
          valign: "middle",
        });
      }
    } else {
      slide.addText(slideData.content, {
        x: 0.7,
        y: 0.8,
        w: 8.6,
        h: 4.0,
        fontSize: 32,
        bold: true,
        color: bodyColor,
        align: "center",
        valign: "middle",
        breakLine: true,
      });

      slide.addText(slideData.songTitle, {
        x: 0.5,
        y: 5.1,
        w: 9.0,
        h: 0.35,
        fontSize: 10,
        color: footerColor,
        align: "center",
      });
    }
  });

  await pptx.writeFile({ fileName: sanitizeFilename(title) });
}

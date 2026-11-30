// Render the complete submitted idea at print resolution, including text beyond the preview.
export function savePoster(poster: HTMLElement, idea: string, credit: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const style = getComputedStyle(poster);
  const color = (name: string) => style.getPropertyValue('--color-' + name).trim();
  ctx.fillStyle = color('paper');
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const spark = new Path2D(poster.querySelector('path')!.getAttribute('d')!);
  ctx.save();
  ctx.translate(680, 64);
  ctx.scale(6, 6);
  ctx.fillStyle = color('pink');
  ctx.fill(spark);
  ctx.translate(0.6, 0.5);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = color('ink');
  ctx.fill(spark);
  ctx.restore();

  const measure = 772;
  const family = getComputedStyle(poster.querySelector('.plate')!).fontFamily;
  const words = new Intl.Segmenter(document.documentElement.lang, { granularity: 'word' });
  let size = 136;
  let lines: string[];
  do {
    ctx.font = '800 ' + size + 'px ' + family;
    lines = [];
    for (const paragraph of idea.split(/\r?\n/)) {
      let line = '';
      for (const { segment } of words.segment(paragraph)) {
        if (line && ctx.measureText(line + segment).width > measure) {
          lines.push(line.trimEnd());
          line = '';
        }
        for (const char of segment) {
          if (line && ctx.measureText(line + char).width > measure) {
            lines.push(line.trimEnd());
            line = '';
          }
          if (line || char.trim()) line += char;
        }
      }
      lines.push(line);
    }
    if (lines.length * size * 1.12 <= 802) break;
    size = Math.max(1, Math.floor(size * 0.9));
  } while (true);

  const draw = (ink: string, offset: number) => {
    ctx.fillStyle = color(ink);
    lines.forEach((line, index) => {
      ctx.fillText(line, 64 + offset, 1032 - (lines.length - index - 1) * size * 1.12 + offset);
    });
  };
  draw('pink', 4);
  ctx.globalCompositeOperation = 'multiply';
  draw('ink', 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.font = '28px ' + style.fontFamily;
  ctx.fillText(credit, 64, 1136, measure);

  const link = document.createElement('a');
  link.download = 'funkel-labs-print.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

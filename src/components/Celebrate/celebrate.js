const COLORS = ['#5b5ef0', '#8b5cf6', '#22c55e', '#f59e0b', '#ec4899', '#38bdf8'];

/** Small confetti burst from an element (or the middle of the screen). Skipped for reduced-motion users. */
export function celebrate(target) {
  if (typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const rect = target?.getBoundingClientRect?.();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 3;

  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:400;overflow:hidden';
  for (let i = 0; i < 26; i += 1) {
    const piece = document.createElement('i');
    const w = 5 + Math.random() * 5;
    piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w * 0.6}px;border-radius:2px;background:${COLORS[i % COLORS.length]}`;
    layer.appendChild(piece);
    const dx = (Math.random() - 0.5) * 280;
    const up = 60 + Math.random() * 130;
    piece.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.6}px,${-up}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px,${160 + Math.random() * 120}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1600);
}

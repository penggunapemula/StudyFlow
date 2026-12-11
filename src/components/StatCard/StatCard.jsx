import { useEffect, useRef, useState } from 'react';
import './StatCard.css';

/** Counts up to numeric values; leaves text values (like "6h 40m") alone. Skipped for reduced motion. */
function useCountUp(value) {
  const numeric = typeof value === 'number' && Number.isFinite(value);
  const [shown, setShown] = useState(numeric ? 0 : value);
  const previous = useRef(0);

  useEffect(() => {
    if (!numeric || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      previous.current = numeric ? value : 0;
      return undefined;
    }
    const from = previous.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 650);
      setShown(Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
      else previous.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, numeric]);

  return shown;
}

export default function StatCard({ icon: Icon, label, value, hint, tone = 'primary' }) {
  const shown = useCountUp(value);
  return (
    <div className="stat-card card">
      <span className={`stat-icon tone-${tone}`}>{Icon && <Icon size={18} />}</span>
      <div className="stat-text">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{shown}</strong>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
    </div>
  );
}

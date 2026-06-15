import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Scales fixed-size children down to fit the available width (never up), so a
 * wide keyboard shrinks to fit instead of triggering a horizontal scrollbar.
 */
export function ScaleToFit({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number | undefined>(undefined);

  const measure = useCallback(() => {
    if (!outer.current || !inner.current) return;
    const avail = outer.current.clientWidth;
    const natural = inner.current.offsetWidth;
    const s = natural > 0 ? Math.min(1, avail / natural) : 1;
    setScale(s);
    setHeight(inner.current.offsetHeight * s);
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (outer.current) ro.observe(outer.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  return (
    <div ref={outer} className="scale-fit" style={{ height }}>
      <div
        ref={inner}
        className="scale-fit-inner"
        style={{ transform: `translateX(-50%) scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}

"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Marks its box data-live="true" while on screen, so motion only runs when it can be seen. */
export function InView({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { el.dataset.live = String(e!.isIntersecting); }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}

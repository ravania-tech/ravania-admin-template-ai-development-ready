"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type ChartViewportProps = {
  children: (size: { width: number; height: number }) => ReactNode;
  className?: string;
  minHeight?: number;
};

export function ChartViewport({
  children,
  className,
  minHeight = 288,
}: ChartViewportProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: minHeight });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      setSize({
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(minHeight, Math.round(rect.height || minHeight)),
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => observer.disconnect();
  }, [minHeight]);

  return (
    <div className={cn("h-72 min-w-0", className)} ref={ref}>
      {size.width > 1 ? children(size) : null}
    </div>
  );
}

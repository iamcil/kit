import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "./IconButton";

interface HorizontalSliderProps {
  children: React.ReactNode;
  className?: string;
}

export function HorizontalSlider({
  children,
  className = "",
}: HorizontalSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const checkScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    checkScroll();
    const el = trackRef.current;
    if (!el) return;
    const obs = new ResizeObserver(checkScroll);
    obs.observe(el);
    window.addEventListener("resize", checkScroll);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", checkScroll);
    };
  }, [children]);

  const scrollByAmount = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.75), behavior: "smooth" });
  };

  return (
    <div className={`relative ${className}`}>
      {canLeft && (
        <div className="hidden md:flex absolute -left-11 top-1/2 -translate-y-1/2 z-10">
          <IconButton
            variant="surface"
            size="md"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
          </IconButton>
        </div>
      )}

      <div
        ref={trackRef}
        onScroll={checkScroll}
        className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
      >
        {children}
      </div>

      {canRight && (
        <div className="hidden md:flex absolute -right-11 top-1/2 -translate-y-1/2 z-10">
          <IconButton
            variant="surface"
            size="md"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
          </IconButton>
        </div>
      )}
    </div>
  );
}

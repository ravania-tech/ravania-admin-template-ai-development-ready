"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { IconButton } from "@/components/atoms/Button";
import { cn } from "@/lib/utils";

type CarouselProps = {
  items: ReactNode[];
  className?: string;
};

export function Carousel({ items, className }: CarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
  });

  return (
    <div className={cn("relative", className)}>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="-ml-4 flex">
          {items.map((item, index) => (
            <div
              className="min-w-0 flex-[0_0_85%] pl-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
              key={index}
            >
              {item}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <IconButton
          icon={<ChevronLeft aria-hidden className="h-4 w-4" />}
          label="Previous slide"
          onClick={() => emblaApi?.scrollPrev()}
          variant="secondary"
        />
        <IconButton
          icon={<ChevronRight aria-hidden className="h-4 w-4" />}
          label="Next slide"
          onClick={() => emblaApi?.scrollNext()}
          variant="secondary"
        />
      </div>
    </div>
  );
}

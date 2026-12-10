"use client";
import React, { ComponentPropsWithRef, useCallback, useEffect, useState } from "react";
import type { EmblaCarouselType } from "embla-carousel";
type UseCarouselIndicatorType = { selectedIndex: number; scrollSnaps: number[]; onDotButtonClick: (index: number) => void; };
export const useCarouselIndicator = (emblaApi: EmblaCarouselType | undefined): UseCarouselIndicatorType => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const onDotButtonClick = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);
  const onInit = useCallback((api: EmblaCarouselType) => setScrollSnaps(api.scrollSnapList()), []);
  const onSelect = useCallback((api: EmblaCarouselType) => setSelectedIndex(api.selectedScrollSnap()), []);
  useEffect(() => {
    if (!emblaApi) return;
    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on("reInit", onInit).on("reInit", onSelect).on("select", onSelect);
    return () => { emblaApi.off("reInit", onInit).off("reInit", onSelect).off("select", onSelect); };
  }, [emblaApi, onInit, onSelect]);
  return { selectedIndex, scrollSnaps, onDotButtonClick };
};
type IndicatorProps = ComponentPropsWithRef<"button">;
export const CarouselIndicator: React.FC<IndicatorProps> = ({ children, ...props }) => <button type="button" {...props}>{children}</button>;
"use client";

import Image from "next/image";
import { useEffect } from "react";

const slides = [
  { src: "/Coreusel.png", alt: "Contoh hasil cetak Order Print" },
  { src: "/Corousel2.png", alt: "Pilihan hasil cetak Order Print" },
];

export const HERO_SLIDE_COUNT = slides.length;

export function HeroCarousel({
  activeSlide,
  onSlideChange,
}: {
  activeSlide: number;
  onSlideChange: (slide: number) => void;
}) {

  useEffect(() => {
    const timer = window.setInterval(() => {
      onSlideChange((activeSlide + 1) % slides.length);
    }, 10000);

    return () => window.clearInterval(timer);
  }, [activeSlide, onSlideChange]);

  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[400px]">
      <div className="relative aspect-[1080/1000] w-full">
        {slides.map((slide, index) => (
          <Image
            key={slide.src}
            className={`object-contain transition-opacity duration-500 ${index === activeSlide ? "opacity-100" : "opacity-0"} ${index === 1 ? "scale-[1.18]" : "scale-100"}`}
            src={slide.src}
            alt={slide.alt}
            fill
            priority={index === 0}
          />
        ))}
      </div>

    </div>
  );
}

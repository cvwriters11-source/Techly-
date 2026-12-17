"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { solarSlides } from "@/lib/solar-slides";
import { contactServiceHref } from "@/lib/site";
import { cn } from "@/lib/utils";

const INTERVAL = 7000;

export function SolarWelcome() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = solarSlides[index];

  const goTo = useCallback((next: number) => {
    setIndex((next + solarSlides.length) % solarSlides.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % solarSlides.length);
    }, INTERVAL);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="relative flex flex-1 flex-col overflow-hidden pb-10 pt-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Solar system installation, from the roof to the inverter"
    >
      <Container className="flex flex-1 flex-col">
        <div className="grid flex-1 items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <div key={slide.title} className="animate-[reveal-in_0.45s_ease-out]">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
              {slide.kicker} · {slide.step} / {String(solarSlides.length).padStart(2, "0")}
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {slide.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              {slide.text}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button href={contactServiceHref("Solar System Installation")}>
                Request a solar quote
              </Button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-accent/70"
                  aria-label="Previous slide"
                  onClick={() => goTo(index - 1)}
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-accent/70"
                  aria-label="Next slide"
                  onClick={() => goTo(index + 1)}
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          </div>

          <div
            key={slide.image}
            className={cn(
              "relative mx-auto aspect-[4/3] w-full max-w-[680px] overflow-hidden rounded-[1.8rem] border border-white/12",
              "bg-black",
            )}
          >
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              fill
              priority={index === 0}
              className={slide.fit === "contain" ? "object-contain" : "object-cover"}
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
            {"credit" in slide && slide.credit ? (
              <p className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-[10px] text-white/80">
                {slide.credit}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2 lg:justify-start">
          {solarSlides.map((item, slideIndex) => (
            <button
              key={item.step}
              type="button"
              aria-label={`Show slide ${item.step}: ${item.title}`}
              aria-current={slideIndex === index}
              onClick={() => goTo(slideIndex)}
              className={cn(
                "h-2.5 rounded-full transition",
                slideIndex === index ? "w-8 bg-accent" : "w-2.5 bg-white/25 hover:bg-white/50",
              )}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

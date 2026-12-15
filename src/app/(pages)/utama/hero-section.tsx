"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { Button } from "@/components/ui/button";
import NavigationBar from "@/components/navigation-bar";
import { cn } from "@/lib/utils";
import { slides } from "@/lib/constant";

const AUTOPLAY_MS = 10000;
const SWIPE_THRESHOLD = 50;

const HeroSection = () => {
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [progress, setProgress] = useState(0);

  const reducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  const slide = slides[index];

  const shouldPause = isHovered || isTouching || reducedMotion;

  // Scroll animations
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  const textOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // Carousel navigation
  const resetProgress = useCallback(() => {
    elapsedRef.current = 0;
    setProgress(0);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      resetProgress();

      setIndex(((next % slides.length) + slides.length) % slides.length);
    },
    [resetProgress]
  );

  const goNext = useCallback(() => {
    resetProgress();
    setIndex((prev) => (prev + 1) % slides.length);
  }, [resetProgress]);

  const goPrev = useCallback(() => {
    resetProgress();

    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [resetProgress]);

  // Autoplay with progress tracking
  useEffect(() => {
    if (shouldPause || slides.length <= 1) return;

    let frameId: number;
    let previousTime: number | null = null;

    const animate = (time: number) => {
      if (previousTime !== null) {
        elapsedRef.current += time - previousTime;
      }

      previousTime = time;

      const nextProgress = Math.min((elapsedRef.current / AUTOPLAY_MS) * 100, 100);

      setProgress(nextProgress);

      if (nextProgress >= 100) {
        goNext();
        return;
      }

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [index, shouldPause, goNext]);

  // Touch swipe
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;

    setIsTouching(true);
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null && touchStartY.current !== null) {
      const deltaX = e.changedTouches[0].clientX - touchStartX.current;

      const deltaY = e.changedTouches[0].clientY - touchStartY.current;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX > SWIPE_THRESHOLD) goPrev();
        else if (deltaX < -SWIPE_THRESHOLD) goNext();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;

    setIsTouching(false);
  };

  const onTouchCancel = () => {
    touchStartX.current = null;
    touchStartY.current = null;
    setIsTouching(false);
  };

  // Keyboard navigation scoped to carousel
  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  };

  return (
    <section
      ref={containerRef}
      className={cn("relative isolate w-full overflow-hidden", "h-[100svh] min-h-[620px]", "md:h-[92svh] md:min-h-[680px]", "bg-[#16261C]")}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchCancel}
      onKeyDown={onKeyDown}
      aria-roledescription="carousel"
      aria-label="Kem Bumi Jati highlights">
      {/* Background Images */}
      <div className="absolute inset-0 -z-20">
        {slides.map((s, i) => {
          const isActive = i === index;

          const isNext = i === (index + 1) % slides.length;

          const isPrevious = i === (index - 1 + slides.length) % slides.length;

          if (!isActive && !isNext && !isPrevious) {
            return null;
          }

          const isFacilitySlide = s.cta?.label === "Lihat Kemudahan";

          return (
            <div
              key={i}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0 overflow-hidden",
                "transition-opacity ease-in-out",
                reducedMotion ? "duration-0" : "duration-1000",
                isActive ? "z-10 opacity-100" : "z-0 opacity-0"
              )}>
              <Image
                src={s.image}
                alt={s.heading || "Kem Bumi Jati"}
                fill
                priority={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
                sizes="100vw"
                quality={75}
                className={cn(
                  "object-cover",
                  "brightness-[0.95] saturate-[1.05] sepia-[0.05]",
                  "transition-transform ease-linear",
                  isFacilitySlide ? "object-[center_10%]" : "object-center",
                  isActive && !reducedMotion ? "scale-110 duration-[12000ms]" : "scale-100 duration-1000"
                )}
              />

              <div className="absolute inset-0 bg-[#30291C]/15" />
            </div>
          );
        })}
      </div>

      {/* Balanced ambient darkness */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-black/10" />

      {/* Left gradient for text readability */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 -z-10",
          "bg-gradient-to-r",
          "from-[#152019]/75",
          "via-[#152019]/35",
          "to-[#152019]/5"
        )}
      />

      {/* Bottom and top gradient */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 -z-10",
          "bg-gradient-to-t",
          "from-[#152019]/65",
          "via-transparent",
          "to-black/25"
        )}
      />

      {/* Navigation */}
      <div className="absolute inset-x-0 top-0 z-50">
        <NavigationBar variant="overlay" />
      </div>

      {/* Main Content */}
      <div className={cn("relative mx-auto flex h-full w-full", "max-w-7xl items-center", "px-6 pb-24 pt-24", "sm:px-10 lg:px-12")}>
        <motion.div
          style={
            reducedMotion
              ? undefined
              : {
                  y: textY,
                  opacity: textOpacity,
                }
          }
          className="w-full max-w-3xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -16 }}
              transition={{
                duration: reducedMotion ? 0 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              aria-live={shouldPause ? "polite" : "off"}>
              {/* Eyebrow */}
              <div
                className={cn(
                  "mb-6 inline-flex items-center gap-2.5",
                  "rounded-full border border-white/20",
                  "bg-white/10 px-4 py-2",
                  "backdrop-blur-md"
                )}>
                <span className="h-2 w-2 rounded-full bg-[#D4A24C]" />

                <span className={cn("text-[10px] font-medium uppercase", "tracking-[0.18em] text-[#F3EDE0]", "sm:text-xs")}>
                  {slide.eyebrow}
                </span>
              </div>

              {/* Heading */}
              <h1
                className={cn(
                  "max-w-3xl font-sans font-semibold",
                  "text-[clamp(2.5rem,5.5vw,5rem)]",
                  "leading-[1.08] tracking-[-0.045em]",
                  "text-[#F3EDE0] text-balance"
                )}>
                {slide.heading}
              </h1>

              {/* Description */}
              <p className={cn("mt-6 max-w-xl", "text-base leading-relaxed", "text-white/75", "sm:text-lg md:text-xl")}>
                {slide.description}
              </p>

              {/* CTA */}
              {slide.cta && (
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Button
                    asChild
                    className={cn(
                      "group h-14 rounded-full",
                      "bg-[#D4A24C] px-7",
                      "text-sm font-semibold text-[#16261C]",
                      "shadow-lg shadow-black/10",
                      "transition-all duration-300",
                      "hover:bg-[#E5B969]",
                      "hover:shadow-xl"
                    )}>
                    <Link href={slide.cta.href}>
                      {slide.cta.label}

                      <ArrowUpRight
                        className={cn(
                          "ml-2 h-4 w-4",
                          "transition-transform duration-300",
                          "group-hover:-translate-y-0.5",
                          "group-hover:translate-x-0.5"
                        )}
                      />
                    </Link>
                  </Button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Bottom Carousel Controls */}
      <div className="absolute inset-x-0 bottom-0 z-30">
        <div
          className={cn("mx-auto flex max-w-7xl", "items-center justify-between gap-4", "px-6 pb-8", "sm:px-10 lg:px-12 md:pb-12")}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}>
          {/* Slide Number and Progress */}
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-sm font-semibold tabular-nums text-white">{String(index + 1).padStart(2, "0")}</span>

            <div className="flex items-center gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    "group flex h-10 items-center",
                    "transition-all duration-500",
                    i === index ? "w-10 sm:w-16" : "w-4 sm:w-8"
                  )}>
                  <span
                    className={cn(
                      "relative block h-[3px] w-full",
                      "overflow-hidden rounded-full",
                      "bg-white/25",
                      "group-hover:bg-white/50"
                    )}>
                    {i === index && (
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-[#D4A24C]"
                        style={{
                          width: reducedMotion ? "100%" : `${Math.max(progress, 5)}%`,
                        }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>

            <span className="text-sm tabular-nums text-white/50">{String(slides.length).padStart(2, "0")}</span>
          </div>

          {/* Arrow and Pause Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className={cn(
                "group flex h-10 w-10 items-center",
                "justify-center rounded-full",
                "border border-white/25 bg-white/5",
                "text-white backdrop-blur-md",
                "transition-all duration-300",
                "hover:border-[#D4A24C]",
                "hover:bg-[#D4A24C]",
                "hover:text-[#16261C]",
                "sm:h-12 sm:w-12"
              )}>
              <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className={cn(
                "group flex h-10 w-10 items-center",
                "justify-center rounded-full",
                "border border-white/25 bg-white/5",
                "text-white backdrop-blur-md",
                "transition-all duration-300",
                "hover:border-[#D4A24C]",
                "hover:bg-[#D4A24C]",
                "hover:text-[#16261C]",
                "sm:h-12 sm:w-12"
              )}>
              <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Decorative Bottom Border */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#D4A24C]/50 to-transparent" />
    </section>
  );
};

export default HeroSection;

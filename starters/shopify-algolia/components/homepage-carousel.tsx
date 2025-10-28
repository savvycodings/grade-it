"use client"

import useEmblaCarousel from "embla-carousel-react"
import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { cn } from "utils/cn"
import { CompactProductCard } from "./compact-product-card"
import type { CommerceProduct } from "types"

export interface HeroSlide {
  id: string
  imageUrl: string
  imageAlt: string
  title: string
  subtitle: string
  ctaText: string
  ctaHref: string
  product?: CommerceProduct & { selectedVariant?: any }
  variantOptions?: Record<string, string>
}

interface HomepageCarouselProps {
  slides: HeroSlide[]
  className?: string
}

export function HomepageCarousel({ slides = [], className }: HomepageCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    skipSnaps: false,
    inViewThreshold: 0.7,
    watchDrag: true,
    watchResize: true,
    watchSlides: false,
  })

  const [selectedIndex, setSelectedIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index)
    },
    [emblaApi]
  )

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext()
  }, [emblaApi])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return

    onSelect()
    emblaApi.on("select", onSelect)
    emblaApi.on("reInit", onSelect)

    return () => {
      emblaApi.off("select", onSelect)
      emblaApi.off("reInit", onSelect)
    }
  }, [emblaApi, onSelect])

  if (!slides || slides.length === 0) {
    return null
  }

  return (
    <div
      ref={containerRef}
      className={cn("relative bg-background", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured products carousel"
    >
      <div
        ref={emblaRef}
        className="overflow-hidden"
      >
        <div className="flex">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className="relative min-w-full flex-[0_0_100%] @container bg-background"
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${index + 1} of ${slides.length}`}
            >
              <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
                {/* All slides - Traditional hero with text left, Ash & Pikachu right, product card top right */}
                <div className="relative min-h-[600px] overflow-visible py-8 sm:py-12 lg:grid lg:min-h-[700px] lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-8 lg:py-6 xl:grid-cols-[1fr_2.5fr] bg-background">
                  <div className="relative z-10 space-y-8 text-center lg:pr-4 lg:text-left">
                    {/* Small label */}
                    <div className="flex items-center gap-3 justify-center lg:justify-start">
                      <div className="h-px w-12 bg-black" />
                      <span className="text-xs tracking-[0.3em] uppercase text-gray-400">Featured</span>
                    </div>
                    
                    {/* Variable font title - mix of light and Pokemon font */}
                    <h2 className="text-5xl md:text-6xl lg:text-7xl tracking-tight text-black leading-[0.95]">
                      <span className="font-light">{slide.title.split(' ').slice(0, -1).join(' ')}</span>
                      <br />
                      <span className="font-pokemon text-[#ffde00] [-webkit-text-stroke:3px_#3b4cca] [paint-order:stroke_fill]">
                        {slide.title.split(' ').slice(-1)[0]}
                      </span>
                    </h2>
                    
                    <p className="mx-auto max-w-2xl text-balance text-lg md:text-xl text-gray-600 leading-relaxed lg:mx-0">
                      {slide.subtitle}
                    </p>
                    
                    <div className="flex flex-col gap-4 sm:flex-row sm:gap-6 sm:justify-center lg:justify-start">
                      <Link 
                        href={slide.ctaHref}
                        className="group inline-flex items-center justify-center bg-black text-white px-8 py-4 text-sm font-medium uppercase tracking-wider transition-all hover:bg-black/90"
                      >
                        {slide.ctaText}
                        <svg className="ml-2 size-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                      <Link
                        href="/search"
                        className="inline-flex items-center justify-center border border-black text-black px-8 py-4 text-sm font-medium uppercase tracking-wider transition-all hover:bg-black hover:text-white"
                      >
                        Browse All
                      </Link>
                    </div>
                  </div>

                  {/* Hero image on right, anchored to bottom, extends above container */}
                  <div className="pointer-events-none relative mt-8 flex items-center justify-center lg:absolute lg:bottom-0 lg:right-0 lg:mt-0 lg:w-[65%] lg:items-end">
                    <Image
                      src={slide.imageUrl}
                      alt={slide.imageAlt}
                      width={1200}
                      height={700}
                      className="max-h-[300px] w-auto object-contain object-center sm:max-h-[400px] lg:max-h-[750px] lg:object-bottom"
                      priority={index === 0}
                      quality={90}
                    />
                  </div>

                  {/* Product card in top right corner */}
                  {slide.product && (
                    <div className="pointer-events-auto absolute right-4 top-4 hidden w-[200px] lg:block lg:right-8 lg:top-8 lg:w-[240px]">
                      <CompactProductCard
                        {...slide.product}
                        selectedVariant={slide.product.selectedVariant}
                        variantOptions={slide.variantOptions}
                        priority={index === 0}
                        className="bg-background/95 shadow-xl backdrop-blur-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-8 hidden lg:block">
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between">
                <div className="flex gap-2" role="tablist">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      className={cn(
                        "h-0.5 transition-all",
                        selectedIndex === index
                          ? "w-8 bg-foreground"
                          : "w-0.5 bg-foreground/30 hover:bg-foreground/60"
                      )}
                      onClick={() => scrollTo(index)}
                      role="tab"
                      aria-selected={selectedIndex === index}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    className={cn(
                      "flex size-10 items-center justify-center bg-card/80 border border-border transition-all hover:border-foreground hover:bg-card",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    )}
                    onClick={scrollPrev}
                    aria-label="Previous slide"
                  >
                    <svg className="size-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    className={cn(
                      "flex size-10 items-center justify-center bg-card/80 border border-border transition-all hover:border-foreground hover:bg-card",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    )}
                    onClick={scrollNext}
                    aria-label="Next slide"
                  >
                    <svg className="size-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2 lg:hidden">
            {slides.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "relative h-0.5 transition-all",
                  "before:pointer-events-none before:absolute before:inset-[-8px] before:content-['']",
                  selectedIndex === index
                    ? "w-8 bg-foreground"
                    : "w-0.5 bg-foreground/30"
                )}
                onClick={() => scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
"use client"

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "components/ui/carousel"
import { ProductCard } from "components/product-card"
import { Skeleton } from "components/ui/skeleton"
import type { CommerceProduct } from "types"
import { cn } from "utils/cn"
import { useEffect, useRef, useState } from "react"

interface CarouselSectionProps {
  title: string
  items: CommerceProduct[]
  className?: string
}

export function CarouselSection({ items, title, className }: CarouselSectionProps) {
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set())
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observers: IntersectionObserver[] = []

    const initialVisible = new Set<number>()
    for (let i = 0; i < Math.min(4, items.length); i++) {
      initialVisible.add(i)
    }
    setVisibleItems(initialVisible)

    itemRefs.current.forEach((ref, index) => {
      if (ref && index >= 4) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setVisibleItems((prev) => new Set(prev).add(index))
                observer.disconnect()
              }
            })
          },
          {
            rootMargin: "100px",
            threshold: 0.01,
          }
        )

        observer.observe(ref)
        observers.push(observer)
      }
    })

    return () => {
      observers.forEach((observer) => observer.disconnect())
    }
  }, [items.length])

  return (
    <Carousel opts={{ skipSnaps: true }}>
      <div className={cn("mx-auto flex max-w-container-md flex-col gap-4 border-y-2 border-border bg-background py-8", className)}>
        <div className="flex justify-between sm:min-w-[280px]">
          <h2 className="text-pokemon-logo rounded-lg border-4 border-[#3b4cca] bg-white px-6 py-3 text-left text-4xl uppercase tracking-tight shadow-[4px_4px_0px_0px_#3b4cca]">
            ⚡ {title}
          </h2>
          <div className="hidden gap-4 md:flex">
            <CarouselPrevious className="relative" />
            <CarouselNext className="relative" />
          </div>
        </div>
        <CarouselContent>
          {items.map((product, idx) => (
            <CarouselItem
              key={"relevant_" + product.id + idx}
              className="basis-1/2 md:basis-1/4"
              ref={(el) => {
                itemRefs.current[idx] = el
              }}
            >
              {visibleItems.has(idx) ? (
                <div className="rounded-lg border-4 border-[#3b4cca] bg-card shadow-[4px_4px_0px_0px_#3b4cca] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#3b4cca]">
                  <ProductCard prefetch={false} priority={idx === 0} {...product} />
                </div>
              ) : (
                <div className="aspect-square animate-pulse rounded-none border-2 border-border bg-muted" />
              )}
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>
    </Carousel>
  )
}

export function CarouselSectionSkeleton() {
  return (
    <div className="mx-auto flex max-w-container-md flex-col gap-16 px-4 py-20 md:pb-32 md:pt-24 xl:px-0">
      <div className="basis-1/3 text-center text-5xl font-normal tracking-tighter sm:min-w-[280px] md:text-left md:text-6xl">
        <Skeleton className="h-[60px] w-[280px]" />
      </div>
      <div className="w-full">
        <Carousel opts={{ containScroll: "keepSnaps", dragFree: true }}>
          <CarouselContent className="ml-0 justify-start gap-8">
            {Array.from({ length: 8 }, (_, idx) => (
              <Skeleton className="h-[430px] min-w-[280px] max-w-[280px]" key={idx} />
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </div>
  )
}

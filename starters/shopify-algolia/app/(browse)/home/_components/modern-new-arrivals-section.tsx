"use client"

import { ProductCard } from "components/product-card"
import { CommerceProduct } from "types"
import { useEffect, useRef, useState } from "react"

export const ModernNewArrivalsSection = ({
  products,
}: {
  products: Pick<
    CommerceProduct,
    | "id"
    | "variants"
    | "handle"
    | "images"
    | "title"
    | "featuredImage"
    | "minPrice"
    | "avgRating"
    | "totalReviews"
    | "vendor"
  >[]
}) => {
  const [visibleProducts, setVisibleProducts] = useState<Set<number>>(new Set())
  const productRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observers: IntersectionObserver[] = []

    setVisibleProducts(new Set([0, 1, 2, 3]))

    productRefs.current.forEach((ref, index) => {
      if (ref && index >= 4) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setVisibleProducts((prev) => new Set(prev).add(index))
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
  }, [products.length])

  if (products.length < 8) return null

  return (
    <section className="relative w-full border-y border-black/10 bg-white py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Split Layout - Stats Left, Header Center */}
        <div className="mb-16 md:mb-20">
          <div className="grid lg:grid-cols-[250px_1fr_250px] gap-8 items-start">
            {/* Left: Stats */}
            <div className="hidden lg:block space-y-6 animate-[fadeInUp_0.6s_ease-out]">
              <div className="space-y-2">
                <div className="text-xs tracking-wider uppercase text-gray-400">New This Week</div>
                <div className="text-4xl font-light">{products.slice(0, 8).length}</div>
              </div>
              <div className="space-y-2">
                <div className="text-xs tracking-wider uppercase text-gray-400">Fresh Drops</div>
                <div className="text-sm font-medium">Daily Updates</div>
              </div>
            </div>

            {/* Center: Header */}
            <div className="animate-[fadeInUp_0.6s_ease-out] animate-delay-100">
              <div className="flex items-center gap-4 mb-6 justify-center">
                <div className="h-px w-12 bg-black" />
                <span className="text-xs tracking-[0.3em] uppercase text-gray-400">Just Landed</span>
                <div className="h-px w-12 bg-black" />
              </div>
              
              <h2 className="text-5xl md:text-6xl lg:text-7xl tracking-tight text-black leading-[0.95] text-center mb-6">
                <span className="font-light">Latest</span>
                <br />
                <span className="font-pokemon text-[#ffde00] [-webkit-text-stroke:3px_#3b4cca] [paint-order:stroke_fill]">
                  Arrivals
                </span>
              </h2>
              
              <p className="text-center text-base md:text-lg text-gray-600 max-w-xl mx-auto">
                Fresh products added to our collection. Be the first to discover them.
              </p>
            </div>

            {/* Right: Empty for symmetry */}
            <div className="hidden lg:block" />
          </div>
        </div>

        {/* Product Grid with animation */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 8).map((product, index) => (
            <div
              key={product.id}
              ref={(el) => {
                productRefs.current[index] = el
              }}
              className="group relative"
              style={{ 
                animation: visibleProducts.has(index) ? 'fadeInUp 0.6s ease-out forwards' : 'none',
                animationDelay: `${index * 0.05}s`,
                opacity: visibleProducts.has(index) ? 0 : 1
              }}
            >
              {visibleProducts.has(index) ? (
                <div className="relative">
                  <ProductCard
                    {...product}
                    prefetch={false}
                    priority={index < 4}
                  />
                  {/* New Badge */}
                  {index < 3 && (
                    <div className="absolute left-3 top-3 z-10">
                      <span className="inline-flex items-center bg-black text-white px-2 py-1 text-xs font-medium uppercase tracking-wider">
                        New
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="aspect-[3/4] animate-pulse bg-gray-100" />
              )}
            </div>
          ))}
        </div>

        {/* View All Link */}
        <div className="mt-16 text-center animate-[fadeInUp_0.6s_ease-out] animate-delay-300">
          <a
            href="/search?sort=created_at_desc"
            className="group inline-flex items-center gap-2 border-b-2 border-black pb-1 text-sm font-medium uppercase tracking-wider text-black transition-all hover:gap-3"
          >
            View All Arrivals
            <svg
              className="size-4 transition-transform group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}

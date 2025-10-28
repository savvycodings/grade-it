import Image from "next/image"
import Link from "next/link"

import { Carousel, CarouselContent } from "components/ui/carousel"
import { Skeleton } from "components/ui/skeleton"

import { getNewestProducts } from "lib/algolia"

export async function ProductsWeekSection() {
  const items = await getNewestProducts()

  return (
    <div className="overflow-hidden border-y-2 border-border bg-background">
      <div className="mx-auto flex w-full max-w-container-md flex-col items-center gap-28 px-4 py-20 md:py-32 lg:flex-row xl:px-0">
        <div className="m-auto basis-1/3 text-center text-5xl font-bold uppercase tracking-tight sm:min-w-[280px] md:text-left md:text-6xl">
          <h2 className="text-pokemon-logo rounded-xl border-4 border-[#3b4cca] bg-white p-6 shadow-[6px_6px_0px_0px_#3b4cca]">
            🏆 Products of the Week
          </h2>
        </div>
        <div className="w-full">
          <Carousel opts={{ skipSnaps: true }}>
            <CarouselContent className="ml-0 justify-start gap-8">
              {items.map((product, idx) => (
                <Link
                  aria-label={`Go to ${product.title}`}
                  key={"newest_" + product.id + idx}
                  href={`/product/${product.handle}`}
                  prefetch={false}
                >
                  <div className="flex h-[224px] min-w-[224px] max-w-[224px] items-center justify-center overflow-hidden rounded-full border-4 border-[#3b4cca] bg-card shadow-[4px_4px_0px_0px_#3b4cca] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#3b4cca]">
                    <Image
                      alt={product.featuredImage?.altText || ""}
                      className="size-[150px] object-contain py-2 transition-transform hover:scale-110 group-hover:scale-105 md:size-[250px] md:py-16"
                      height={150}
                      src={product.featuredImage?.url || "/default-product-image.svg"}
                      sizes="150px"
                      width={150}
                    />
                  </div>
                </Link>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </div>
    </div>
  )
}

export function ProductsWeekSectionSkeleton() {
  return (
    <div className="overflow-hidden border-y-2 border-border bg-background">
      <div className="mx-auto flex w-full max-w-container-md flex-col items-center gap-28 px-4 py-20 md:py-32 lg:flex-row xl:px-0">
        <div className="m-auto basis-1/3 text-center text-5xl font-bold uppercase tracking-tight sm:min-w-[280px] md:text-left md:text-6xl">
          <h2 className="text-pokemon-logo rounded-xl border-4 border-[#3b4cca] bg-white p-6 shadow-[6px_6px_0px_0px_#3b4cca]">
            🏆 Products of the Week
          </h2>
        </div>
        <div className="w-full">
          <Carousel opts={{ containScroll: "keepSnaps", dragFree: true }}>
            <CarouselContent className="ml-0 justify-start gap-8">
              {Array.from({ length: 8 }, (_, idx) => (
                <Skeleton
                  key={idx}
                  className="flex h-[224px] min-w-[224px] max-w-[224px] items-center justify-center overflow-hidden rounded-full border-2 border-border bg-card shadow-sm"
                />
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </div>
    </div>
  )
}

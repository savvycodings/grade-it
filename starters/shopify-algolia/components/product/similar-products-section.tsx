import { unstable_noStore } from "next/cache"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "components/ui/carousel"
import { ProductCard } from "components/product-card"
import { getSimilarProducts } from "lib/algolia"

interface SimilarProductsSectionProps {
  slug: string
  objectID: string
  basePath?: string
}

export async function SimilarProductsSection({ slug, objectID, basePath }: SimilarProductsSectionProps) {
  // Force dynamic rendering - skips during build, fetches at runtime
  // This saves 1 Algolia query per product page during build!
  unstable_noStore()
  
  const items = await getSimilarProducts(slug, objectID)

  if (items.length <= 0) {
    return null
  }
  return (
    <section className="my-10">
      <h2 className="mb-10 rounded-lg border-4 border-[#3b4cca] bg-white p-4 text-2xl font-black uppercase text-[#3b4cca] shadow-[4px_4px_0px_0px_#3b4cca]">⚡ Similar Products</h2>
      <Carousel
        opts={{
          align: "start",
          skipSnaps: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {items.map((product, idx) => (
            <CarouselItem className="basis-full md:basis-1/3 lg:basis-1/4" key={"featured_" + product.id + idx}>
              <ProductCard
                href={basePath ? `/${basePath}/product/${product.handle}` : undefined}
                prefetch
                {...product}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-4 top-1/2 hidden shadow-sm md:flex" />
        <CarouselNext className="-right-4 top-1/2 hidden shadow-sm md:flex" />
      </Carousel>
    </section>
  )
}

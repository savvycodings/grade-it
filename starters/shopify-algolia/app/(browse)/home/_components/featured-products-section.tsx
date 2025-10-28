import { ProductCard } from "components/product-card"
import { CommerceProduct } from "types"

export const FeaturedProductsSection = ({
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
  const highlightedProducts = products.slice(0, 2)
  const restProducts = products.slice(2)

  return (
    <div className="mx-auto my-4 w-full max-w-container-sm space-y-4 border-y-2 border-border bg-background px-4 py-8">
        <h2 className="text-pokemon-logo mb-8 rounded-xl border-4 border-[#3b4cca] bg-white p-6 text-4xl uppercase shadow-[6px_6px_0px_0px_#3b4cca]">
          ⭐ New Arrivals
        </h2>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 md:grid-rows-1">
        {highlightedProducts.map((product, index) => (
          <ProductCard
            highlighted={index < 2}
            prefetch
            className="md:col-span-2 md:row-span-2"
            key={product.id}
            {...product}
          />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 md:grid-rows-1">
        {restProducts.map((product) => (
          <ProductCard prefetch className="" key={product.id} {...product} />
        ))}
      </div>
    </div>
  )
}

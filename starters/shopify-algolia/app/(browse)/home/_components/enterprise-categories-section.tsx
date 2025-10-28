import { getCollection } from "lib/algolia"
import { EnterpriseCategoryCard } from "components/enterprise-category-card"
import { PlatformCollection } from "lib/shopify/types"

const FEATURED_CATEGORY_HANDLES = ["fashion", "electronics", "sports-and-outdoors", "furniture"]

export async function EnterpriseCategoriesSection() {
  const categoryPromises = FEATURED_CATEGORY_HANDLES.map((handle) => getCollection(handle))
  const categoriesData = await Promise.all(categoryPromises)

  const featuredCategories = categoriesData.filter((cat) => cat !== null) as PlatformCollection[]

  if (featuredCategories.length === 0) {
    return null
  }

  return (
    <section className="relative w-full border-y border-black/10 bg-white py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header with Pokemon Touch */}
        <div className="mb-16 md:mb-20 animate-[fadeInUp_0.6s_ease-out]">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-black" />
            <span className="text-xs tracking-[0.3em] uppercase text-gray-400">Curated</span>
            <div className="h-px flex-1 bg-black" />
          </div>
          
          <h2 className="text-5xl md:text-6xl lg:text-7xl tracking-tight text-black leading-[0.95] text-center mb-6">
            <span className="font-light">Featured</span>
            <br />
            <span className="font-pokemon text-[#ffde00] [-webkit-text-stroke:3px_#3b4cca] [paint-order:stroke_fill]">
              Collections
            </span>
          </h2>
          
          <p className="text-center text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
            Discover premium Pokemon TCG products across our most popular categories
          </p>
        </div>

        {/* Category Grid with staggered animation */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8">
          {featuredCategories.map((category, index) => (
            <div 
              key={category.handle} 
              className="aspect-[4/3] w-full animate-[fadeInUp_0.6s_ease-out]"
              style={{ animationDelay: `${index * 0.1}s`, opacity: 0, animationFillMode: 'forwards' }}
            >
              <EnterpriseCategoryCard category={category} priority={index < 2} className="h-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

import { CategoryCard } from "components/category-card"
import { categoryItems } from "utils/category-items"

export async function CategoriesSection() {
  return (
    <div className="mt-20 border-y-2 border-border bg-background px-4 py-20">
      <div className="mx-auto w-full max-w-container-sm">
        <h2 className="text-pokemon-logo mb-8 rounded-xl border-4 border-[#3b4cca] bg-white p-6 text-left text-4xl uppercase shadow-[6px_6px_0px_0px_#3b4cca]">
          🎮 Featured Categories
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categoryItems.map((category, index) => (
            <CategoryCard key={category.handle} {...category} index={index} />
          ))}
        </div>
      </div>
    </div>
  )
}

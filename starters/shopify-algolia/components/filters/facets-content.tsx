"use client"

import { useState } from "react"
import { parseAsArrayOf, parseAsInteger, parseAsString, useQueryState } from "nuqs"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "components/ui/accordion"
import { HIERARCHICAL_ATRIBUTES, HIERARCHICAL_SEPARATOR } from "constants/index"
import { cn } from "utils/cn"

import { Facet } from "./facet"
import { CategoryFacet } from "./category-facet"
import { PriceFacet } from "./price-facet"
import { RatingFacet } from "./rating-facet"
import { VendorsFacet } from "./vendors-facet"
import { useFilterTransitionStore } from "stores/filter-transition-store"
import { ActiveFilters } from "./active-filters"

export interface FacetsContentProps {
  independentFacetDistribution: Record<string, Record<string, number>> | undefined
  facetDistribution: Record<string, Record<string, number>> | undefined
  className?: string
  disabledFacets?: string[]
  categoryDisplayTypes?: Record<string, "CLP" | "PLP">
}

export function FacetsContent({
  independentFacetDistribution,
  facetDistribution,
  className,
  disabledFacets,
  categoryDisplayTypes,
}: FacetsContentProps) {
  const [showFilterTags, setShowFilterTags] = useState(true)
  const setLastSelected = useFilterTransitionStore((s) => s.set)
  const lastSelected = useFilterTransitionStore((s) => s.selected)

  const collections: Record<string, Record<string, number>> = HIERARCHICAL_ATRIBUTES.reduce((acc, key) => {
    acc[key] = independentFacetDistribution?.[key] || {}
    return acc
  }, {})

  const vendors = independentFacetDistribution?.["vendor"]
  const colors = facetDistribution?.["flatOptions.Color"]

  const [selectedCategories, setSelectedCategories] = useQueryState("categories", {
    ...parseAsArrayOf(parseAsString),
    defaultValue: [],
    shallow: false,
    history: "push",
    clearOnDefault: true,
  })

  const [selectedRating, setSelectedRating] = useQueryState("rating", {
    ...parseAsInteger,
    defaultValue: 0,
    shallow: false,
    history: "push",
    clearOnDefault: true,
  })
  const [selectedVendors, setSelectedVendors] = useQueryState("vendors", {
    ...parseAsArrayOf(parseAsString),
    defaultValue: [],
    shallow: false,
    history: "push",
    clearOnDefault: true,
  })
  const [selectedColors, setSelectedColors] = useQueryState("colors", {
    ...parseAsArrayOf(parseAsString),
    defaultValue: [],
    shallow: false,
    history: "push",
    clearOnDefault: true,
  })

  const [page, setPage] = useQueryState("page", {
    ...parseAsInteger,
    defaultValue: 1,
    shallow: false,
    history: "push",
    clearOnDefault: true,
  })

  const [minPrice, setMinPrice] = useQueryState("minPrice", {
    ...parseAsInteger,
    shallow: false,
    defaultValue: 0,
    clearOnDefault: true,
  })
  const [maxPrice, setMaxPrice] = useQueryState("maxPrice", {
    ...parseAsInteger,
    shallow: false,
    defaultValue: 0,
    clearOnDefault: true,
  })

  const allFilters = [selectedCategories, selectedVendors, selectedColors, minPrice, maxPrice, selectedRating]
  const flattenedFilters = allFilters.flat().filter((v) => typeof v === "string")
  const filtersCount = flattenedFilters.length
  const filtersActive = filtersCount > 0

  const roundedRatings = Object.entries(facetDistribution?.["avgRating"] || {}).reduce(
    (acc, [key, value]) => {
      const numKey = parseFloat(key)
      const roundedKey = Math.floor(numKey)

      for (let i = 1; i <= roundedKey; i++) {
        acc[i] = (acc[i] || 0) + value
      }

      return acc
    },
    {
      "2": 0,
      "3": 0,
      "4": 0,
      "5": 0,
    }
  )

  function removeTag(element: string) {
    const filterActions = {
      categories: [selectedCategories, setSelectedCategories],
      vendors: [selectedVendors, setSelectedVendors],
      colors: [selectedColors, setSelectedColors],
    } as const

    for (const [_, [selected, setter]] of Object.entries(filterActions)) {
      if (selected.includes(element)) {
        setter(selected.filter((v) => v !== element))
        setPage(1)
        break
      }
    }
  }

  function resetAllFilters() {
    setSelectedCategories(null)
    setSelectedVendors(null)
    setSelectedColors(null)
    setMinPrice(null)
    setMaxPrice(null)
    setSelectedRating(null)
    setPage(1)
  }

  return (
    <Accordion
      className={cn("space-y-3 overflow-x-hidden", className)}
      type="single"
      collapsible
      defaultValue={lastSelected || "categories"}
    >
      <div className="mb-4 flex flex-col rounded-lg border-3 border-[#3b4cca] bg-white p-4 shadow-[4px_4px_0px_0px_#3b4cca]">
        <ActiveFilters
          filtersCount={filtersCount}
          showFilterTags={showFilterTags}
          setShowFilterTags={setShowFilterTags}
          filtersActive={filtersActive}
          filters={flattenedFilters as string[]}
          page={page}
          removeTag={removeTag}
        />

        <button
          className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1 rounded-md border-2 border-[#b71c1c] bg-[#b71c1c] px-3 py-1.5 text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#3b4cca] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#ff0000] hover:shadow-[1px_1px_0px_0px_#3b4cca]"
          onClick={() => resetAllFilters()}
        >
          ✕ Clear All Filters
        </button>
      </div>

      {!disabledFacets?.includes("categories") && (
        <CategoryFacet
          id="categories"
          title="Categories"
          distribution={collections}
          isChecked={(category) => {
            // Only check for exact match
            return selectedCategories.includes(category)
          }}
          onCheckedChange={(checked, category) => {
            setLastSelected("categories")
            
            setSelectedCategories((prev) => {
              if (checked) {
                const parts = category.split(HIERARCHICAL_SEPARATOR)
                const parent = parts.length > 1 ? parts.slice(0, -1).join(HIERARCHICAL_SEPARATOR) : null
                
                // Find all children of this category from the distribution
                const allChildren: string[] = []
                HIERARCHICAL_ATRIBUTES.forEach((attr) => {
                  Object.keys(collections[attr] || {}).forEach((key) => {
                    if (key.startsWith(category + HIERARCHICAL_SEPARATOR)) {
                      allChildren.push(key)
                    }
                  })
                })
                
                // Filter out parent and other children
                const filtered = prev.filter((cat) => {
                  // Remove parent if selecting child
                  if (parent && cat === parent) return false
                  // Remove children if selecting parent
                  if (cat.startsWith(category + HIERARCHICAL_SEPARATOR)) return false
                  return true
                })
                
                // Add this category + all its children
                return [...filtered, category, ...allChildren]
              } else {
                // When unchecking a category:
                const parts = category.split(HIERARCHICAL_SEPARATOR)
                const parent = parts.length > 1 ? parts.slice(0, -1).join(HIERARCHICAL_SEPARATOR) : null
                
                // Remove this category, any children, AND the parent
                return prev.filter((cat) => {
                  // Remove the category itself
                  if (cat === category) return false
                  // Remove any children
                  if (cat.startsWith(category + HIERARCHICAL_SEPARATOR)) return false
                  // Remove parent if unchecking a child
                  if (parent && cat === parent) return false
                  return true
                })
              }
            })
            setPage(1)
          }}
          categoryDisplayTypes={categoryDisplayTypes}
        />
      )}
      {!disabledFacets?.includes("vendors") && (
        <VendorsFacet
          id="vendors"
          title="Vendors"
          distribution={vendors}
          isChecked={(vendor) => selectedVendors.includes(vendor)}
          onCheckedChange={(checked, vendor) => {
            setSelectedVendors((prev) => (checked ? [...prev, vendor] : prev.filter((cat) => cat !== vendor)))
            setLastSelected("vendors")
            setPage(1)
          }}
        />
      )}

      {!disabledFacets?.includes("colors") && (
        <Facet
          id="colors"
          title="Colors"
          distribution={colors}
          isChecked={(color) => selectedColors.includes(color)}
          onCheckedChange={(checked, color) => {
            setSelectedColors((prev) => (checked ? [...prev, color] : prev.filter((cat) => cat !== color)))
            setLastSelected("colors")
            setPage(1)
          }}
        />
      )}

      {!disabledFacets?.includes("avgRating") && (
        <RatingFacet
          id="avgRating"
          title="Rating"
          distribution={roundedRatings}
          isChecked={(rating) => selectedRating === parseInt(rating)}
          onCheckedChange={(checked, rating) => {
            setSelectedRating(checked ? parseInt(rating) : 0)
            setLastSelected("avgRating")
            setPage(1)
          }}
        />
      )}

      <AccordionItem value="price" className="rounded-lg border-3 border-[#3b4cca] bg-white px-4 shadow-[3px_3px_0px_0px_#3b4cca] transition-all data-[state=open]:shadow-[2px_2px_0px_0px_#3b4cca]">
        <AccordionTrigger className="py-3 text-base font-black uppercase text-[#3b4cca] hover:no-underline">Price</AccordionTrigger>
        <AccordionContent className="pb-3">
          <PriceFacet
            minPrice={minPrice}
            maxPrice={maxPrice}
            setFacet={({ minPrice, maxPrice }) => {
              setMinPrice(minPrice)
              setMaxPrice(maxPrice)
              setLastSelected("price")
              setPage(1)
            }}
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

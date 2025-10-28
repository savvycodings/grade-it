"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { AccordionContent, AccordionItem, AccordionTrigger } from "components/ui/accordion"
import { Checkbox } from "components/ui/checkbox"
import { Label } from "components/ui/label"
import { Input } from "components/ui/input"
import { SearchIcon } from "lucide-react"
import type Fuse from "fuse.js"

import { HIERARCHICAL_ATRIBUTES, HIERARCHICAL_SEPARATOR } from "constants/index"
import { cn } from "utils/cn"
import { slugToName } from "utils/slug-name"
import { type HierarchicalMenuItem, useHierarchicalMenu } from "utils/use-hierarchical-menu"

interface CategoryFacetProps {
  id: string
  title: string
  distribution: Record<string, Record<string, number>>
  isChecked: (value: string) => boolean
  onCheckedChange: (checked: boolean, value: string) => void
  categoryDisplayTypes?: Record<string, "CLP" | "PLP">
}

export function CategoryFacet({ id, title, distribution, isChecked, onCheckedChange }: CategoryFacetProps) {
  const pathname = usePathname()
  const isSRP = pathname === "/search" || pathname === "/ai/search"
  const [searchQuery, setSearchQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const fuseRef = useRef<Fuse<{ label: string; value: string; level: number }> | null>(null)
  const fusePromiseRef = useRef<Promise<typeof Fuse> | null>(null)

  const { items } = useHierarchicalMenu({
    attributes: HIERARCHICAL_ATRIBUTES,
    distribution,
    transformItems: (items) => (isSRP ? items : items.filter((item) => item.isRefined)),
  })

  // Flatten hierarchical items for search
  const flattenedItems = useMemo(() => {
    const flatten = (
      items: HierarchicalMenuItem[],
      parent: string[] | null = null
    ): { label: string; value: string; level: number }[] => {
      return items.flatMap((item) => {
        const valueWithParent = parent ? [...parent, item.value].join(HIERARCHICAL_SEPARATOR) : item.value
        const current = { label: slugToName(item.value), value: valueWithParent, level: parent ? parent.length : 0 }
        const children = item.data ? flatten(item.data, parent ? [...parent, item.value] : [item.value]) : []
        return [current, ...children]
      })
    }
    return flatten(items)
  }, [items])

  const hasNoResults = flattenedItems.length === 0

  useEffect(() => {
    if (isOpen && !fusePromiseRef.current) {
      fusePromiseRef.current = import("fuse.js").then((module) => module.default)
    }
  }, [isOpen])

  const filteredCategories = useMemo(() => {
    if (!searchQuery) return flattenedItems

    if (fuseRef.current) {
      const results = fuseRef.current.search(searchQuery)
      return results.map((result) => result.item)
    }

    return flattenedItems.filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [searchQuery, flattenedItems])

  useEffect(() => {
    if (searchQuery && fusePromiseRef.current && !fuseRef.current) {
      fusePromiseRef.current.then((FuseModule) => {
        fuseRef.current = new FuseModule(flattenedItems, {
          keys: ["label"],
          threshold: 0.3,
          includeScore: true,
        })
      })
    }
  }, [searchQuery, flattenedItems])

  return (
    <AccordionItem value={id} className="rounded-lg border-3 border-[#3b4cca] bg-white px-4 shadow-[3px_3px_0px_0px_#3b4cca] transition-all data-[state=open]:shadow-[2px_2px_0px_0px_#3b4cca]">
      <AccordionTrigger className="py-3 text-base font-black uppercase text-[#3b4cca] hover:no-underline" onClick={() => setIsOpen(!isOpen)}>
        {title}
      </AccordionTrigger>
      <AccordionContent className="pb-3">
        {!hasNoResults && (
          <div className="relative mb-3">
            <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#3b4cca]" />
            <Input
              type="text"
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 border-2 border-[#3b4cca] bg-white pl-10 text-sm font-medium text-foreground placeholder:text-[#3b4cca]/50"
            />
          </div>
        )}

        <div className="max-h-[160px] overflow-y-auto pr-2">
          {hasNoResults ? (
            <p className="text-sm font-bold text-foreground">No categories found</p>
          ) : filteredCategories.length === 0 ? (
            <p className="text-sm font-bold text-foreground">No matching categories found</p>
          ) : (
            <div className="grid gap-3">
              {filteredCategories.map((item, index) => {
                const checked = isChecked(item.value)
                const isParent = item.level === 0 // Top-level categories
                
                if (isParent) {
                  // Parent categories: bold, clickable (no checkbox)
                  return (
                    <button
                      key={item.value + index}
                      onClick={() => onCheckedChange(!checked, item.value)}
                      className={cn(
                        "w-full text-left font-black text-sm pt-2 pb-1 uppercase transition-all hover:text-[#3b4cca]",
                        checked 
                          ? "text-[#3b4cca] underline decoration-2 underline-offset-2" 
                          : "text-foreground"
                      )}
                    >
                      {item.label}
                    </button>
                  )
                }
                
                // Sub-categories: clickable checkboxes
                return (
                  <Label
                    key={item.value + index}
                    className={cn("flex cursor-pointer items-center gap-3 font-bold text-foreground transition-colors hover:text-[#3b4cca]", checked && "text-[#3b4cca]")}
                    style={{ paddingLeft: `${(item.level - 1) * 16 + 8}px` }}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(newChecked) => onCheckedChange(!!newChecked, item.value)}
                    />
                    {item.label}
                  </Label>
                )
              })}
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

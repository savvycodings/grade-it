"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AccordionContent, AccordionItem, AccordionTrigger } from "components/ui/accordion"
import { Checkbox } from "components/ui/checkbox"
import { Label } from "components/ui/label"
import { Input } from "components/ui/input"
import { SearchIcon } from "lucide-react"
import type Fuse from "fuse.js"

interface VendorsFacetProps {
  id: string
  title: string
  distribution: Record<string, number> | undefined
  isChecked: (value: string) => boolean
  onCheckedChange: (checked: boolean, value: string) => void
}

export function VendorsFacet({ id, title, distribution, isChecked, onCheckedChange }: VendorsFacetProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const fuseRef = useRef<Fuse<string> | null>(null)
  const fusePromiseRef = useRef<Promise<typeof Fuse> | null>(null)

  const distributionsEntries = Object.entries(distribution || {})
  const hasNoResults = distributionsEntries.length === 0

  useEffect(() => {
    if (isOpen && !fusePromiseRef.current) {
      fusePromiseRef.current = import("fuse.js").then((module) => module.default)
    }
  }, [isOpen])

  const filteredVendors = useMemo(() => {
    if (!searchQuery) return distributionsEntries

    if (fuseRef.current) {
      const results = fuseRef.current.search(searchQuery)
      return results.map((result) => {
        const vendor = result.item
        return [vendor, distribution?.[vendor] || 0] as [string, number]
      })
    }

    return distributionsEntries.filter(([vendor]) => vendor.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [searchQuery, distributionsEntries, distribution])

  useEffect(() => {
    if (searchQuery && fusePromiseRef.current && !fuseRef.current) {
      fusePromiseRef.current.then((FuseModule) => {
        const vendors = distributionsEntries.map(([vendor]) => vendor)
        fuseRef.current = new FuseModule(vendors, {
          threshold: 0.3,
          includeScore: true,
        })
      })
    }
  }, [searchQuery, distributionsEntries])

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
              placeholder="Search vendors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 border-2 border-[#3b4cca] bg-white pl-10 text-sm font-medium text-foreground placeholder:text-[#3b4cca]/50"
            />
          </div>
        )}

        <div className="max-h-[160px] overflow-y-auto pr-2">
          {hasNoResults ? (
            <p className="text-sm font-bold text-foreground">No {title.toLowerCase()} found</p>
          ) : filteredVendors.length === 0 ? (
            <p className="text-sm font-bold text-foreground">No matching vendors found</p>
          ) : (
            <div className="grid gap-3">
              {filteredVendors.map(([value], index) => (
                <Label key={value + index} className="flex cursor-pointer items-center gap-3 font-bold text-foreground transition-colors hover:text-[#3b4cca]">
                  <Checkbox
                    name={value}
                    checked={isChecked(value)}
                    onCheckedChange={(checked) => onCheckedChange(!!checked, value)}
                  />
                  {value}
                </Label>
              ))}
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

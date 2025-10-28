"use client"

import { Button } from "components/ui/button-old"
import { Placeholder } from "components/generic-modal"
import dynamic from "next/dynamic"
import { useModalStore } from "stores/modal-store"

const FacetsContent = dynamic(() => import("components/filters/facets-content").then((m) => m.FacetsContent))
const GenericModal = dynamic(() => import("components/generic-modal").then((m) => m.GenericModal), {
  loading: Placeholder,
})

interface FacetsMobileProps {
  className?: string
  facetDistribution: Record<string, Record<string, number>> | undefined
  independentFacetDistribution: Record<string, Record<string, number>> | undefined
  disabledFacets?: string[]
  categoryDisplayTypes?: Record<string, "CLP" | "PLP">
}

export function FacetsMobile({
  className,
  facetDistribution,
  disabledFacets,
  independentFacetDistribution,
  categoryDisplayTypes,
}: FacetsMobileProps) {
  const modals = useModalStore((s) => s.modals)
  const openModal = useModalStore((s) => s.openModal)
  const closeModal = useModalStore((s) => s.closeModal)

  return (
    <div className={className}>
      <Button
        className="rounded-md border-2 border-[#3b4cca] bg-white px-3 py-1.5 text-sm font-bold uppercase text-[#3b4cca] shadow-[2px_2px_0px_0px_#3b4cca] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#ffde00]/20 hover:shadow-[1px_1px_0px_0px_#3b4cca]"
        onClick={() => openModal("facets-mobile")}
      >
        Filters
      </Button>

      {!!modals["facets-mobile"] && (
        <GenericModal
          className="max-h-[85vh] overflow-y-auto rounded-md p-4 pb-6"
          title="Filters"
          open={!!modals["facets-mobile"]}
          onOpenChange={() => closeModal("facets-mobile")}
        >
          <FacetsContent
            independentFacetDistribution={independentFacetDistribution}
            facetDistribution={facetDistribution}
            disabledFacets={disabledFacets}
            categoryDisplayTypes={categoryDisplayTypes}
          />
        </GenericModal>
      )}
    </div>
  )
}

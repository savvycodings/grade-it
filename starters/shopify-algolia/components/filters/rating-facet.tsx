import { AccordionContent, AccordionItem, AccordionTrigger } from "components/ui/accordion"
import { Checkbox } from "components/ui/checkbox"
import { Label } from "components/ui/label"
import { StarRating } from "components/star-rating"

interface FacetProps {
  id: string
  title: string
  distribution: Record<string, number> | undefined
  isChecked: (value: string) => boolean
  onCheckedChange: (checked: boolean, value: string) => void
  onClick?: () => void
}

export function RatingFacet({ id, title, distribution, isChecked, onCheckedChange }: FacetProps) {
  const distributionsEntries = Object.entries(distribution || {})

  const hasNoResults = distributionsEntries.length === 0

  return (
    <AccordionItem value={id} className="rounded-lg border-3 border-[#3b4cca] bg-white px-4 shadow-[3px_3px_0px_0px_#3b4cca] transition-all data-[state=open]:shadow-[2px_2px_0px_0px_#3b4cca]">
      <AccordionTrigger className="py-3 text-base font-black uppercase text-[#3b4cca] hover:no-underline">{title}</AccordionTrigger>
      <AccordionContent className="pb-3">
        <div className="max-h-[160px] overflow-y-auto pr-2">
          {hasNoResults ? (
            <p className="text-sm font-bold text-foreground">No {title.toLowerCase()} found</p>
          ) : (
            <div className="grid gap-3">
              {distributionsEntries.map(([value], index) => (
                <Label key={value + index} className="flex cursor-pointer items-center gap-3 font-bold text-foreground transition-colors hover:text-[#3b4cca]">
                  <Checkbox
                    name={value}
                    checked={isChecked(value)}
                    onCheckedChange={(checked) => onCheckedChange(!!checked, value)}
                  />
                  <StarRating rating={parseInt(value)} /> {parseInt(value) !== 5 && `& up`}{" "}
                </Label>
              ))}
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

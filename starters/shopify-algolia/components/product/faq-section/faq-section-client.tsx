"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "components/ui/accordion"
import { cn } from "utils/cn"
import { nameToSlug } from "utils/slug-name"

interface FaqSectionClientProps {
  className?: string
  defaultOpenSections?: string[] | string
  children: React.ReactNode
}

export function FaqSectionClient({ className, defaultOpenSections, children }: FaqSectionClientProps) {
  const defaultValues = Array.isArray(defaultOpenSections)
    ? defaultOpenSections
    : defaultOpenSections
      ? [defaultOpenSections]
      : ["product-details"]

  return (
    <Accordion type="multiple" className={cn("flex w-full flex-col gap-3", className)} defaultValue={defaultValues}>
      {children}
    </Accordion>
  )
}

interface FaqAccordionItemProps {
  title: string
  children: React.ReactNode
}

export function FaqAccordionItem({ title, children }: FaqAccordionItemProps) {
  return (
    <AccordionItem value={nameToSlug(title)} key={nameToSlug(title)} className="rounded-lg border-4 border-[#3b4cca] bg-white px-6 shadow-[4px_4px_0px_0px_#3b4cca] data-[state=open]:shadow-[2px_2px_0px_0px_#3b4cca]">
      <AccordionTrigger className="py-4 text-base font-black uppercase text-[#3b4cca] hover:no-underline">{title}</AccordionTrigger>
      <AccordionContent className="pb-4 font-medium text-foreground">{children}</AccordionContent>
    </AccordionItem>
  )
}

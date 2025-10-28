"use client"

import { ReactNode } from "react"
import { cn } from "utils/cn"

interface PokemonCardsGridProps {
  children: ReactNode
  className?: string
}

export function PokemonCardsGrid({ children, className }: PokemonCardsGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        "mx-auto w-full max-w-7xl px-4",
        "py-8",
        className
      )}
      style={{
        transformStyle: "preserve-3d",
        perspective: "1000px",
      }}
    >
      {children}
    </div>
  )
}


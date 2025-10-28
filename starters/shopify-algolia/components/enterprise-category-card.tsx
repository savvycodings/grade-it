"use client"

import Image from "next/image"
import Link from "next/link"
import { cn } from "utils/cn"
import { PlatformCollection } from "lib/shopify/types"
import { useState } from "react"

interface EnterpriseCategoryCardProps {
  category: PlatformCollection
  priority?: boolean
  className?: string
}

export const EnterpriseCategoryCard = ({ category, priority = false, className }: EnterpriseCategoryCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false)

  return (
    <Link
      href={`/category/${category.handle}`}
      className={cn(
        "group relative block h-full overflow-hidden bg-white transition-all duration-500",
        "hover:opacity-95",
        "focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-4",
        className
      )}
      prefetch={true}
    >
      <div className="relative size-full overflow-hidden">
        {category.image?.url && (
          <>
            <div
              className={cn(
                "absolute inset-0 bg-gray-100 transition-opacity duration-300",
                imageLoaded ? "opacity-0" : "opacity-100"
              )}
            />
            <Image
              src={category.image.url}
              alt={category.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 700px"
              className={cn(
                "object-cover transition-all duration-700",
                "group-hover:scale-105",
                imageLoaded ? "opacity-100" : "opacity-0"
              )}
              priority={priority}
              onLoad={() => setImageLoaded(true)}
              quality={90}
            />
          </>
        )}

        {/* Minimal gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Content */}
        <div className="absolute inset-0 flex flex-col justify-end p-8">
          <h3 className="mb-2 text-3xl md:text-4xl font-light tracking-tight text-white transition-transform duration-300 group-hover:translate-y-[-4px]">
            {category.title}
          </h3>
          {category.description && (
            <p className="mb-6 line-clamp-2 text-base text-white/80 leading-relaxed">
              {category.description}
            </p>
          )}

          <div className="inline-flex w-fit items-center gap-2 border-b-2 border-white pb-1 text-sm font-medium uppercase tracking-wider text-white transition-all group-hover:gap-3">
            <span>Explore</span>
            <svg
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  )
}

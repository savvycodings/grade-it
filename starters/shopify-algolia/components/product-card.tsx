import Image from "next/image"
import Link from "next/link"
import { cn } from "utils/cn"
import { type CurrencyType, mapCurrencyToSign } from "utils/map-currency-to-sign"
import type { CommerceProduct } from "types"
import { StarIcon } from "components/icons/star-icon"

interface ProductCardProps
  extends Pick<
    CommerceProduct,
    "variants" | "handle" | "images" | "title" | "featuredImage" | "minPrice" | "avgRating" | "totalReviews" | "vendor"
  > {
  priority?: boolean
  prefetch?: boolean
  className?: string
  href?: string
  highlighted?: boolean
  variant?: "default" | "hero"
}

export const ProductCard = ({
  variants,
  handle,
  title,
  featuredImage,
  minPrice,
  avgRating,
  totalReviews,
  className,
  priority,
  vendor,
  prefetch = false,
  href = "",
  highlighted = false,
  variant = "default",
}: ProductCardProps) => {
  const noOfVariants = variants?.length
  const path = href || `/product/${handle}`
  const linkAria = `Visit product: ${title}`
  const variantPrice = variants?.find(Boolean)?.price

  if (variant === "hero") {
    return (
      <Link
        className={cn(
          "group flex flex-col overflow-hidden bg-white border border-black/10 transition-all duration-300 hover:border-black/30",
          className
        )}
        aria-label={linkAria}
        href={path}
        prefetch={prefetch}
      >
        <div className="relative mb-3 aspect-square overflow-hidden bg-gray-50">
          <Image
            priority={priority}
            src={featuredImage?.url || "/default-product-image.svg"}
            alt={featuredImage?.altText || title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="240px"
          />
        </div>
        <div className="p-4 space-y-2">
          <h3 className="line-clamp-2 text-sm font-medium text-black leading-tight">{title}</h3>
          {!!variantPrice && !!minPrice && (
            <p className="text-base font-light tracking-tight text-black">
              {mapCurrencyToSign((variantPrice.currencyCode as CurrencyType) || "USD")}{minPrice.toFixed(2)}
            </p>
          )}
        </div>
      </Link>
    )
  }

  return (
    <Link
      className={cn(
        "group flex h-full w-full flex-col overflow-hidden bg-white border border-black/10 transition-all duration-300 hover:border-black/30",
        className
      )}
      aria-label={linkAria}
      href={path}
      prefetch={prefetch}
    >
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Image
          priority={priority}
          src={featuredImage?.url || "/default-product-image.svg"}
          alt={featuredImage?.altText || title}
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex shrink-0 grow flex-col p-4 text-pretty space-y-3">
        <h3
          className={cn(
            "line-clamp-2 text-base font-medium text-black leading-tight",
            highlighted && "md:text-lg"
          )}
        >
          {title}
        </h3>
        
        <div className="flex flex-col gap-2">
          {!!vendor && (
            <p className={cn("text-xs tracking-wider uppercase text-gray-500", highlighted && "md:text-sm")}>
              {vendor}
            </p>
          )}

          {!!avgRating && !!totalReviews && (
            <div className="flex items-center gap-1.5">
              <StarIcon className="size-3.5 fill-black stroke-black" />
              <div className="flex items-center gap-1 text-xs text-gray-600">
                <span className="font-medium text-black">{avgRating.toFixed(2)}</span>
                <span>({totalReviews})</span>
              </div>
            </div>
          )}
        </div>

        {!!variantPrice && !!minPrice && (
          <div className="mt-auto flex flex-col pt-4 border-t border-black/5">
            {noOfVariants > 0 && (
              <p className={cn("text-xs text-gray-500 mb-2", highlighted && "md:text-sm")}>
                {noOfVariants} variant{noOfVariants > 1 ? "s" : ""}
              </p>
            )}
            <div className={cn("flex w-full items-baseline justify-between gap-2", highlighted && "md:text-base")}>
              <span className="text-xs font-medium uppercase tracking-wider text-gray-500">From</span>
              <span className={cn("text-lg font-light tracking-tight text-black", highlighted && "md:text-xl")}>
                {mapCurrencyToSign((variantPrice.currencyCode as CurrencyType) || "USD")}{minPrice.toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>
    </Link>
  )
}

import Link from "next/link"
import { cn } from "utils/cn"

interface FavoritesProps {
  className?: string
}

export function Favorites({ className }: FavoritesProps) {
  return (
    <div
      className={cn(
        "size-8 cursor-pointer items-center justify-center fill-none transition-transform active:scale-[0.98]",
        className
      )}
    >
      <Link aria-label="Go to favorites items" href="/favorites" prefetch={false} className="flex size-full items-center justify-center">
        <img src="/icons/heart.png" alt="Favorites" className="size-full brightness-0 invert" />
      </Link>
    </div>
  )
}

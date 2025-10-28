import Link from "next/link"
import { cn } from "utils/cn"

export function AnnouncementBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-[60px] w-full items-center justify-center border-b border-black/10 bg-black text-nowrap text-center text-sm font-medium uppercase tracking-wider text-white",
        className
      )}
    >
      Sale 50% Off
      <Link
        prefetch={false}
        href="/search"
        className="ml-4 inline-flex items-center justify-center border-b border-white pb-0.5 text-xs font-medium uppercase tracking-wider leading-none text-white transition-all hover:border-white/50"
      >
        Shop Now
      </Link>
    </div>
  )
}

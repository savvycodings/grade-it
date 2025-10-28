import Image from "next/image"
import Link from "next/link"
import { cn } from "utils/cn"

interface CategoryCardProps {
  title: string
  handle: string
  href: string
  description: string
  index: number
  className?: string
}

export const CategoryCard = ({ title, href, description, index, className }: CategoryCardProps) => {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex h-[320px] flex-col overflow-hidden rounded-lg border-4 border-[#3b4cca] bg-white shadow-[6px_6px_0px_0px_#3b4cca] transition-all duration-300 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_#3b4cca]",
        className
      )}
      prefetch={false}
    >
      <div className="relative h-[200px] overflow-hidden bg-[#ffde00]/20">
        <Image
          src={`/category-placeholder-${index + 1}.png`}
          alt={`${title} category`}
          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          priority={index < 4}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>

      <div className="flex flex-1 flex-col justify-between bg-white p-6">
        <div>
          <h3 className="text-lg font-black uppercase tracking-tight text-[#3b4cca] transition-colors duration-300">
            {title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm font-medium text-foreground">{description}</p>
        </div>

        <div className="mt-4 inline-flex w-fit items-center rounded-md border-3 border-[#3b4cca] bg-[#ffde00] px-4 py-2 text-sm font-black uppercase text-[#3b4cca] shadow-[3px_3px_0px_0px_#3b4cca] transition-all group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:shadow-[2px_2px_0px_0px_#3b4cca]">
          <span>Shop Now</span>
          <svg
            className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </div>
      </div>
    </Link>
  )
}

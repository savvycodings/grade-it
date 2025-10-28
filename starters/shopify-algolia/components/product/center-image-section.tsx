import type { Dispatch, SetStateAction } from "react"
import Image from "next/image"
import type { CommerceProduct } from "types"
import { cn } from "utils/cn"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "components/ui/carousel"

type CenterSectionProps = {
  images: CommerceProduct["images"]
  setApi: Dispatch<SetStateAction<CarouselApi>>
  className?: string
}

export const CenterSection = ({ className, images, setApi }: CenterSectionProps) => {
  const hasOnlyOneImage = images.length <= 1
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="md:sticky md:top-[100px]">
        <div className="group relative rounded-xl border-4 border-[#3b4cca] bg-gradient-to-br from-[#ffde00]/10 via-white to-[#3b4cca]/5 p-4 shadow-[8px_8px_0px_0px_#3b4cca] transition-all hover:shadow-[6px_6px_0px_0px_#3b4cca]">
          <div className="absolute -right-2 -top-2 z-10 rotate-12 transform">
            <div className="rounded-full border-3 border-white bg-[#b71c1c] px-4 py-2 shadow-[3px_3px_0px_0px_#3b4cca]">
              <span className="text-xs font-black uppercase text-white">⚡ New</span>
            </div>
          </div>
          <Carousel className="[&>div]:rounded-lg" setApi={setApi}>
            <CarouselContent className={cn("rounded-lg", hasOnlyOneImage ? "ml-0" : "")}>
              {images.map((image, index) => (
                <CarouselItem
                  className={cn("relative aspect-square overflow-hidden rounded-lg border-2 border-[#3b4cca]/30 bg-white", hasOnlyOneImage && "pl-0")}
                  key={image.url}
                >
                  <Image
                    alt={image.altText || `Product image ${index + 1}`}
                    src={image.url || "/default-product-image.svg"}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 450px) 300px, 480px"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            {!hasOnlyOneImage && (
              <div className="mt-6 flex justify-center gap-4 pb-2">
                <CarouselPrevious className="relative border-3 border-[#3b4cca] bg-white shadow-[3px_3px_0px_0px_#3b4cca] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#3b4cca]" />
                <CarouselNext className="relative border-3 border-[#3b4cca] bg-white shadow-[3px_3px_0px_0px_#3b4cca] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#3b4cca]" />
              </div>
            )}
          </Carousel>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="h-1 w-8 bg-[#ffde00]"></div>
            <div className="h-1 w-1 rounded-full bg-[#3b4cca]"></div>
            <div className="h-1 w-8 bg-[#b71c1c]"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

import Image from "next/image"
import { type Dispatch, type SetStateAction, useCallback } from "react"
import { Carousel, type CarouselApi, CarouselContent } from "components/ui/carousel"
import { cn } from "utils/cn"
import type { CommerceProduct } from "types"

type SideImagesProps = {
  images: CommerceProduct["images"]
  api: CarouselApi
  setThumbsApi: Dispatch<SetStateAction<CarouselApi>>
  current: number
  className?: string
}

export const SideImages = ({ className, images, api, setThumbsApi, current }: SideImagesProps) => {
  const onThumbClick = useCallback(
    (index: number) => {
      api?.scrollTo(index)
    },
    [api]
  )

  return (
    <div className={className}>
      <Carousel
        className="my-4 md:sticky md:top-[100px]"
        orientation="vertical"
        setApi={setThumbsApi}
        opts={{ skipSnaps: true, watchDrag: false }}
      >
        <CarouselContent className="mt-0 w-full flex-row justify-center gap-4 md:flex-col md:gap-3">
          {images.map((image, index) => (
            <div
              className={cn(
                "cursor-pointer overflow-hidden rounded-lg border-3 bg-white transition-all",
                index === current
                  ? "border-[#ffde00] shadow-[3px_3px_0px_0px_#ffde00] ring-2 ring-[#3b4cca]"
                  : "border-[#3b4cca] shadow-[2px_2px_0px_0px_#3b4cca] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#3b4cca]"
              )}
              key={"thumbnail_" + image.url}
              onMouseEnter={() => onThumbClick(index)}
            >
              <Image
                alt={image.altText || `Product image ${index + 1}`}
                src={image.url || `/default-product-image.svg`}
                width={100}
                height={100}
                sizes="100px"
                className="object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  )
}

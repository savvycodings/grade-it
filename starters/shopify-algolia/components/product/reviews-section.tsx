import Link from "next/link"

import { ReviewButton } from "./review-button"
import { ReviewCard } from "./review-card"
import { Carousel, CarouselContent, CarouselNext, CarouselPrevious } from "components/ui/carousel"
import { RobotIcon } from "components/icons/robot-icon"
import { isOptIn, notifyOptIn } from "utils/opt-in"
import { StarIcon } from "components/icons/star-icon"
import { cn } from "utils/cn"
import { buttonVariants } from "components/ui/button"
import { getProductReviews } from "lib/algolia"

type ReviewsSectionProps = {
  productId: string
  productHandle: string
  avgRating: number | undefined
  summary?: string
  className?: string
}
export const ReviewsSection = async ({
  productId,
  productHandle,
  summary,
  avgRating,
  className,
}: ReviewsSectionProps) => {
  const { reviews, total } = await getProductReviews(productHandle, { limit: 16 })
  if (!isOptIn("reviews")) {
    notifyOptIn({ feature: "reviews", source: "components/ReviewsSection" })

    return null
  }

  if (reviews?.length <= 0) {
    return (
      <section className={cn("rounded-lg py-12 md:my-10", className)}>
        <div className="container mx-auto max-w-5xl px-4 md:px-6 xl:px-0">
          <div className="flex flex-col items-center justify-between gap-4 rounded-lg border-4 border-[#3b4cca] bg-white p-6 shadow-[6px_6px_0px_0px_#3b4cca] md:flex-row">
            <h2 className="text-xl font-black uppercase text-[#3b4cca] sm:text-2xl">
              📝 Have this product? Share your experience!
            </h2>
            <ReviewButton productId={productId} />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className={cn("py-12 md:my-10", className)}>
      <div className="container mx-auto max-w-5xl px-6 xl:pl-0">
        <div className="space-y-6">
          <div className="mb-10 flex flex-col items-center justify-between gap-4 rounded-lg border-4 border-[#3b4cca] bg-white p-6 shadow-[6px_6px_0px_0px_#3b4cca] md:flex-row">
            <div className="flex items-center justify-center">
              <h2 className="text-2xl font-black uppercase text-[#3b4cca]">⭐ Customer Reviews</h2>
              <span className="ml-2 text-sm font-bold text-foreground">({total})</span>
              {!!avgRating && (
                <div className="ml-2 inline-flex items-center">
                  <StarIcon className="ml-0.5 size-4 fill-[#ffde00] stroke-[#3b4cca]" />
                  <span className="ml-0.5 text-sm font-bold text-[#3b4cca]"> {avgRating.toFixed(2)}</span>
                </div>
              )}
            </div>

            <ReviewButton productId={productId} />
          </div>
          {!!summary && (
            <div className="rounded-lg border-4 border-[#3b4cca] bg-white p-6 shadow-[4px_4px_0px_0px_#3b4cca]">
              <div className="mb-3 flex items-center space-x-2">
                <RobotIcon className="size-5" />
                <h3 className="text-base font-black uppercase text-[#3b4cca]">AI Summary</h3>
              </div>
              <p className="font-medium leading-relaxed text-foreground">{summary}</p>
            </div>
          )}

          <Carousel opts={{ skipSnaps: true }}>
            <CarouselPrevious className="absolute -left-20 top-[40%] hidden xl:flex" />
            <CarouselContent className="ml-0 gap-6">
              {reviews.map(({ body, rating, created_at, reviewer: { name: author } }) => (
                <ReviewCard key={created_at} body={body} author={author} rating={rating} created_at={created_at} />
              ))}
            </CarouselContent>
            <CarouselNext className="absolute -right-20 top-[40%] hidden xl:flex" />
          </Carousel>
        </div>
        <div className="mt-10 flex justify-center md:justify-end">
          <Link
            href={`/reviews/${productHandle}`}
            className={cn(buttonVariants({ variant: "secondary" }), "w-full md:w-auto")}
            prefetch={false}
          >
            See All Reviews
          </Link>
        </div>
      </div>
    </section>
  )
}

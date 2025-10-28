"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import type { PlatformCollection } from "lib/shopify/types"
import type { CommerceProduct } from "types"
import { ProductCard } from "components/product-card"
import { Button } from "components/ui/button"
import { mapCurrencyToSign } from "utils/map-currency-to-sign"
import { PokemonCard } from "app/(browse)/home/_components/pokemon-card"
import { PokemonCardsGrid } from "app/(browse)/home/_components/pokemon-cards-grid"

interface CategoryLandingPageProps {
  collection: PlatformCollection
  products: CommerceProduct[]
  basePath?: string
  currentSetPrice?: { value: number; currency: string; marketplace: string } | null
}

export function CategoryLandingPage({ collection, products, basePath, currentSetPrice }: CategoryLandingPageProps) {
  const [showAllProducts, setShowAllProducts] = useState(false)

  const initialProductCount = 12
  const displayedProducts = showAllProducts ? products : products.slice(0, initialProductCount)
  const hasMoreProducts = products.length > initialProductCount

  // Map collection handles to their set logo images
  const getSetLogo = (handle: string) => {
    const logoMap: { [key: string]: string } = {
      'white-flare': '/set-logos/white-flare.png',
      'mega-evolution': '/set-logos/team-rocket.png',
      'temporal-forces': '/set-logos/paradox-rift.png',
      'black-bolt': '/set-logos/black-bolt.png',
      'journey-together': '/set-logos/journey-together.png',
      'surging-sparks': '/set-logos/burning-sparks.png',
      'sword-shield': '/set-logos/celestial-storm.png',
      'scarlet-violet': '/set-logos/151.png',
      'prismatic-evolutions': '/set-logos/prismatic-evolution.png',
      'destined-rivals': '/set-logos/desten-drivles.png',
      'stellar-crown': '/set-logos/steller-crown.png',
      'brilliant-stars': '/set-logos/brilliant-stars.png',
      'fusion-strike': '/set-logos/fusion-strike.png',
      'crown-zenith': '/set-logos/crown-zenith.png',
      'battle-styles': '/set-logos/battle-styles.png',
      'shrouded-fable': '/set-logos/shrouded-fable.png',
      'twilight-masquerade': '/set-logos/twighlight-masqerade.png',
      'hidden-fates': '/set-logos/hiden-fates.png',
      'crimson-invasion': '/set-logos/crimsonin-vasion.png',
      'silver-tempest': '/set-logos/silver-tempist.png',
      'phantasmil-flames': '/set-logos/phantasmil-flames.png',
      'paldean-fates': '/set-logos/paledean-fates.png',
      'paldea-evolved': '/set-logos/paledia-evolved.png',
      'astral-radiance': '/set-logos/astral-radience.png',
      'forbidden-light': '/set-logos/forbidden-light.png',
    }
    return logoMap[handle] || null
  }

  const setLogo = getSetLogo(collection.handle)

  return (
    <div className="mx-auto w-full md:max-w-container-md">
      {}
      {collection.image && collection.handle !== "black-bolt" && (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg md:aspect-[21/9]">
          <Image
            src={collection.image.url}
            quality={90}
            alt={collection.image.altText || collection.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 p-6 text-white md:p-8">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-4 md:gap-6">
              {setLogo && (
                <div className="flex-shrink-0">
                  <Image
                    src={setLogo}
                    alt={`${collection.title} logo`}
                    width={200}
                    height={200}
                    className="object-contain filter drop-shadow-lg"
                    onError={(e) => {
                      console.error(`Failed to load image: ${setLogo}`)
                      console.error('Image error:', e)
                    }}
                    onLoad={() => {
                      console.log(`Successfully loaded image: ${setLogo}`)
                    }}
                  />
                </div>
              )}
              <div className="flex-1 text-left">
                <h1 className="text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                  {collection.title.split('-').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                  ).join(' ')}
                </h1>
              </div>
            </div>
            {currentSetPrice && (
              <div className="mt-4 inline-flex items-center gap-3 bg-[#ffde00] text-[#3b4cca] px-4 py-2 text-lg relative">
                <div className="flex items-center gap-2">
                  <span className="uppercase tracking-wider font-black">Set Value</span>
                </div>
                <div className="font-black text-xl">
                  {mapCurrencyToSign((currentSetPrice.currency || "USD") as any)}
                  {new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(currentSetPrice.value)}
                </div>
                {/* Pixelated border */}
                <div className="pointer-events-none absolute -top-1 left-0 h-1 w-full bg-[#3b4cca]" />
                <div className="pointer-events-none absolute -bottom-1 left-0 h-1 w-full bg-[#3b4cca]" />
                <div className="pointer-events-none absolute -left-1 top-0 h-full w-1 bg-[#3b4cca]" />
                <div className="pointer-events-none absolute -right-1 top-0 h-full w-1 bg-[#3b4cca]" />
                {/* Corner pixels */}
                <div className="pointer-events-none absolute -top-1 -left-1 size-1 bg-[#3b4cca]" />
                <div className="pointer-events-none absolute -top-1 -right-1 size-1 bg-[#3b4cca]" />
                <div className="pointer-events-none absolute -bottom-1 -left-1 size-1 bg-[#3b4cca]" />
                <div className="pointer-events-none absolute -bottom-1 -right-1 size-1 bg-[#3b4cca]" />
              </div>
            )}
          </div>
        </div>
      )}

      {}
      {!collection.image && collection.handle !== "black-bolt" && (
        <div className="py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 mb-4">
            {setLogo && (
              <div className="flex-shrink-0">
                <Image
                  src={setLogo}
                  alt={`${collection.title} logo`}
                  width={180}
                  height={180}
                  className="object-contain"
                  onError={(e) => {
                    console.error(`Failed to load image: ${setLogo}`)
                    console.error('Image error:', e)
                  }}
                  onLoad={() => {
                    console.log(`Successfully loaded image: ${setLogo}`)
                  }}
                />
              </div>
            )}
            <div className="flex-1 text-left">
              <h1 className="text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                {collection.title.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                ).join(' ')}
              </h1>
            </div>
          </div>
          {currentSetPrice && (
            <div className="mt-4 inline-flex items-center gap-3 bg-[#ffde00] text-[#3b4cca] px-4 py-2 text-lg relative">
              <div className="flex items-center gap-2">
                <span className="uppercase tracking-wider font-black">Set Value</span>
              </div>
              <div className="font-black text-xl">
                {mapCurrencyToSign((currentSetPrice.currency || "USD") as any)}
                {new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(currentSetPrice.value)}
              </div>
              {/* Pixelated border */}
              <div className="pointer-events-none absolute -top-1 left-0 h-1 w-full bg-[#3b4cca]" />
              <div className="pointer-events-none absolute -bottom-1 left-0 h-1 w-full bg-[#3b4cca]" />
              <div className="pointer-events-none absolute -left-1 top-0 h-full w-1 bg-[#3b4cca]" />
              <div className="pointer-events-none absolute -right-1 top-0 h-full w-1 bg-[#3b4cca]" />
              {/* Corner pixels */}
              <div className="pointer-events-none absolute -top-1 -left-1 size-1 bg-[#3b4cca]" />
              <div className="pointer-events-none absolute -top-1 -right-1 size-1 bg-[#3b4cca]" />
              <div className="pointer-events-none absolute -bottom-1 -left-1 size-1 bg-[#3b4cca]" />
              <div className="pointer-events-none absolute -bottom-1 -right-1 size-1 bg-[#3b4cca]" />
            </div>
          )}
        </div>
      )}

      {}
      {collection.descriptionHtml && collection.descriptionHtml !== `<p>${collection.title}</p>` && (
        <div className="py-8">
          <div
            className="prose prose-lg max-w-none text-gray-700"
            dangerouslySetInnerHTML={{ __html: collection.descriptionHtml }}
          />
        </div>
      )}

      {/* Pokemon Cards Section - Show for Black Bolt */}
      {collection.handle === "black-bolt" && (
        <div className="my-24">
          {/* Hero Banner Section */}
          <div className="relative mb-20 overflow-hidden">
            {/* Background Image Banner */}
            {collection.image && (
              <div className="absolute inset-0 -z-10">
                <Image
                  src={collection.image.url}
                  alt={collection.image.altText || collection.title}
                  fill
                  className="object-cover opacity-10"
                  sizes="100vw"
                  priority
                />
              </div>
            )}

            {/* Main Content */}
            <div className="py-16 md:py-24">
              <div className="grid md:grid-cols-[1fr_auto] gap-12 items-center">
                {/* Left: Title and Description */}
                <div className="space-y-8">
                  <div className="space-y-3">
                    <div className="flex items-center gap-4">
                      <div className="h-px w-20 bg-black" />
                      <span className="text-xs tracking-[0.3em] uppercase text-gray-400">Black Bolt&apos;s Chase Cards</span>
                    </div>
                    
                    <h2 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tight text-black leading-[0.95]">
                      The Five Most
                      <br />
                      <span className="font-bold italic">Valuable</span> Cards
                    </h2>
                  </div>

                  <p className="text-lg md:text-xl leading-relaxed text-gray-600 max-w-2xl">
                    Each card features authentic holographic effects that respond to movement.
                    The technology captures the same prismatic qualities found in physical cards—
                    subtle shifts in light, depth, and color that reveal themselves as you interact.
                  </p>

                  <div className="flex flex-wrap gap-6 text-sm">
                    <div className="space-y-1">
                      <div className="text-xs tracking-wider uppercase text-gray-400">Cards Featured</div>
                      <div className="font-medium">2 EX · 1 Full Art · 1 Trainer · 1 Holo</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs tracking-wider uppercase text-gray-400">Market Status</div>
                      <div className="font-medium">Live Data</div>
                    </div>
                  </div>
                </div>

                {/* Right: Large Price Display with Set Logo */}
                <div className="flex flex-col items-center md:items-end gap-8">
                  {/* Set Logo */}
                  {getSetLogo(collection.handle) && (
                    <div className="relative size-48 md:size-64">
                      <Image
                        src={getSetLogo(collection.handle)!}
                        alt={`${collection.title} logo`}
                        fill
                        className="object-contain"
                        sizes="(max-width: 768px) 192px, 256px"
                        priority
                      />
                    </div>
                  )}

                  {/* Price Display */}
                  <div className="text-center md:text-right space-y-2">
                    <div className="text-sm tracking-[0.2em] uppercase text-gray-400">Complete Set Value</div>
                    <div className="text-6xl md:text-7xl lg:text-8xl font-light tracking-tighter">
                      {currentSetPrice ? `${mapCurrencyToSign(currentSetPrice.currency as any)}${currentSetPrice.value.toLocaleString()}` : "$3,018"}
                    </div>
                    <div className="text-sm text-gray-500">
                      {currentSetPrice?.marketplace || "TCGPlayer"} · {currentSetPrice?.currency.toUpperCase() || "USD"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Border */}
            <div className="h-px bg-black/10" />
          </div>

          <PokemonCardsGrid className="mb-20">
            <PokemonCard
              imageSrc="/cards/blackbolt/105.webp"
              alt="Pikachu Full Art Holo - Card #105"
              cardNumber="105"
              rarity="holo"
            />
            <PokemonCard
              imageSrc="/cards/blackbolt/166.webp"
              alt="Charizard ex - Card #166"
              cardNumber="166"
              rarity="ultra"
            />
            <PokemonCard
              imageSrc="/cards/blackbolt/170.webp"
              alt="Trainer Full Art - Card #170"
              cardNumber="170"
              rarity="trainer"
            />
            <PokemonCard
              imageSrc="/cards/blackbolt/171.webp"
              alt="Card ex - Card #171"
              cardNumber="171"
              rarity="ultra"
            />
            <PokemonCard
              imageSrc="/cards/blackbolt/172.webp"
              alt="Card ex - Card #172"
              cardNumber="172"
              rarity="ultra"
            />
          </PokemonCardsGrid>
        </div>
      )}

      {}
      {products.length > 0 && (
        <div className="py-8">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight md:text-3xl">Featured Products</h2>

          {}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} {...product} className="h-full" prefetch={false} />
            ))}
          </div>

          {}
          {!showAllProducts && hasMoreProducts && (
            <div className="mt-8 flex justify-center">
              <Button onClick={() => setShowAllProducts(true)} className="w-full md:w-auto">
                Show More Products ({products.length - initialProductCount} more)
              </Button>
            </div>
          )}

          {}
          {showAllProducts && (
            <div className="mt-8 flex justify-center">
              <Link
                href={`/${basePath ? `${basePath}/` : ""}category/plp/${collection.handle}`}
                className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Browse All {collection.title} Products
              </Link>
            </div>
          )}
        </div>
      )}

      {}
      {products.length === 0 && (
        <div className="py-16 text-center">
          <h3 className="text-lg font-medium text-gray-900">No products found</h3>
          <p className="mt-2 text-gray-500">
            We&apos;re working on adding products to this collection. Check back soon!
          </p>
        </div>
      )}
    </div>
  )
}

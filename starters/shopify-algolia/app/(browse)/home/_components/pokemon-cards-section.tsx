import { PokemonCard } from "./pokemon-card"
import { PokemonCardsGrid } from "./pokemon-cards-grid"

interface CardData {
  number: string
  name: string
  rarity: "common" | "holo" | "ultra" | "secret" | "rainbow"
}

interface PokemonCardsSectionProps {
  setName: string
  setSlug: string
  cards: CardData[]
  description?: string
  backgroundImage?: string
  gradientColors?: {
    from: string
    via: string
    to: string
  }
}

export function PokemonCardsSection({
  setName,
  setSlug,
  cards,
  description = `Discover the Top ${cards.length} most valuable cards from the ${setName} set`,
  backgroundImage = "/img/galaxy.jpg",
  gradientColors = {
    from: "from-blue-400",
    via: "via-purple-400",
    to: "to-pink-400",
  },
}: PokemonCardsSectionProps) {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-gray-900 via-blue-950 to-gray-900 py-16 md:py-24">
      {/* Background decoration */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-overlay"
        style={{ backgroundImage: `url('${backgroundImage}')` }}
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Section Header */}
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-4xl font-black uppercase tracking-tight text-white md:text-5xl lg:text-6xl">
            <span
              className={`bg-gradient-to-r ${gradientColors.from} ${gradientColors.via} ${gradientColors.to} bg-clip-text text-transparent`}
            >
              {setName}
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg font-semibold text-gray-300 md:text-xl">{description}</p>
        </div>

        {/* Cards Grid */}
        <PokemonCardsGrid>
          {cards.map((card) => (
            <PokemonCard
              key={card.number}
              imageSrc={`/cards/${setSlug}/${card.number}.webp`}
              alt={`${card.name} - Card #${card.number}`}
              cardNumber={card.number}
              rarity={card.rarity}
            />
          ))}
        </PokemonCardsGrid>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <a
            href={`/search?categories=${setSlug}`}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-lg font-bold text-white shadow-lg transition-all hover:scale-105 hover:shadow-2xl"
          >
            View Full {setName} Collection
            <svg
              className="size-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}


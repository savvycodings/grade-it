"use client"

import { PokemonCard } from "./pokemon-card"
import { PokemonCardsGrid } from "./pokemon-cards-grid"

// Featured high-value cards from various sets with current market prices
const PREMIUM_CARDS = [
  { 
    number: "105", 
    name: "Pikachu Full Art", 
    rarity: "ultra" as const,
    set: "Black Bolt",
    setSlug: "blackbolt",
    marketPrice: "$245",
    priceChange: "+15%"
  },
  { 
    number: "166", 
    name: "Charizard ex", 
    rarity: "ultra" as const,
    set: "Black Bolt",
    setSlug: "blackbolt",
    marketPrice: "$189",
    priceChange: "+8%"
  },
  { 
    number: "171", 
    name: "Legendary ex", 
    rarity: "ultra" as const,
    set: "Black Bolt",
    setSlug: "blackbolt",
    marketPrice: "$156",
    priceChange: "+12%"
  },
  { 
    number: "172", 
    name: "Mythical ex", 
    rarity: "ultra" as const,
    set: "Black Bolt",
    setSlug: "blackbolt",
    marketPrice: "$134",
    priceChange: "+5%"
  },
]

export function PremiumCardsShowcase() {
  return (
    <section className="relative w-full border-y border-black/10 bg-white py-20 md:py-32 overflow-hidden">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Asymmetric Layout - Info Left, Cards Right */}
        <div className="grid lg:grid-cols-[400px_1fr] gap-12 lg:gap-16 items-start mb-16">
          {/* Left: Editorial Content */}
          <div className="space-y-8 lg:sticky lg:top-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-px w-12 bg-black" />
                <span className="text-xs tracking-[0.3em] uppercase text-gray-400">Premium Cards</span>
              </div>
              
              <h2 className="text-5xl md:text-6xl lg:text-7xl tracking-tight text-black leading-[0.95]">
                <span className="font-light">Most</span>
                <br />
                <span className="font-pokemon text-[#ffde00] [-webkit-text-stroke:3px_#3b4cca] [paint-order:stroke_fill]">
                  Sought After
                </span>
              </h2>
              
              <p className="text-base leading-relaxed text-gray-600">
                These cards represent the pinnacle of Pokemon TCG collecting. 
                Each features authentic holographic effects and carries significant market value.
              </p>
            </div>

            {/* Market Stats */}
            <div className="space-y-4 pt-6 border-t border-black/10">
              <div className="space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Average Value</div>
                <div className="text-3xl font-light">$181/card</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Market Trend</div>
                <div className="text-lg font-medium text-green-600">↗ +10% This Week</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Rarity Mix</div>
                <div className="text-sm font-medium">3 EX · 1 Full Art</div>
              </div>
            </div>

            {/* CTA */}
            <div className="pt-6 border-t border-black/10">
              <p className="text-sm text-gray-500 mb-4">
                Interactive holographic displays. Hover or touch to reveal authentic card effects.
              </p>
              <a
                href="/category/black-bolt"
                className="group inline-flex items-center gap-2 border-b-2 border-black pb-1 text-sm font-medium uppercase tracking-wider text-black transition-all hover:gap-3"
              >
                Explore Full Collection
                <svg
                  className="size-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>

          {/* Right: Cards Grid with Pricing - 2x2 Layout */}
          <div className="space-y-8 animate-[slideIn_0.6s_ease-out]">
            <div className="grid grid-cols-2 gap-6 md:gap-8 lg:gap-10 max-w-3xl mx-auto">
              {PREMIUM_CARDS.map((card, index) => (
                <div 
                  key={`${card.setSlug}-${card.number}`} 
                  style={{ 
                    animation: 'fadeInUp 0.6s ease-out forwards',
                    animationDelay: `${index * 0.1}s`,
                    opacity: 0
                  }}
                >
                  {/* Interactive Pokemon Card with all effects */}
                  <PokemonCard
                    imageSrc={`/cards/${card.setSlug}/${card.number}.webp`}
                    alt={`${card.name} - Card #${card.number}`}
                    cardNumber={card.number}
                    rarity={card.rarity}
                    className="w-full"
                  />
                </div>
              ))}
            </div>

            {/* Market Data Footer */}
            <div className="flex items-center justify-between p-6 bg-gray-50 border border-black/5 max-w-3xl mx-auto">
              <div className="space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Total Portfolio Value</div>
                <div className="text-2xl font-light">$724</div>
              </div>
              <div className="text-right space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Data Source</div>
                <div className="text-sm font-medium">TCGPlayer · Live</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}


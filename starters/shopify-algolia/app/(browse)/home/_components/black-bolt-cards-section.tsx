import { PokemonCardsSection } from "./pokemon-cards-section"

// Card metadata for Black Bolt set - Top 5 most valuable
const BLACK_BOLT_CARDS = [
  { number: "105", name: "Pikachu ex", rarity: "ultra" as const },
  { number: "166", name: "Charizard ex", rarity: "ultra" as const },
  { number: "170", name: "Mewtwo ex", rarity: "rainbow" as const },
  { number: "171", name: "Lugia V", rarity: "secret" as const },
  { number: "172", name: "Mew ex", rarity: "secret" as const },
]

export function BlackBoltCardsSection() {
  return (
    <PokemonCardsSection
      setName="Black Bolt"
      setSlug="blackbolt"
      cards={BLACK_BOLT_CARDS}
      gradientColors={{
        from: "from-violet-400",
        via: "via-purple-400",
        to: "to-fuchsia-400",
      }}
    />
  )
}


// EXAMPLE: How to add a new Pokemon card set section
// 1. Copy this file and rename it (e.g., prismatic-evolutions-cards-section.tsx)
// 2. Update the card data with your set's cards
// 3. Customize the colors/description if desired
// 4. Import and add to page.tsx

import { PokemonCardsSection } from "./pokemon-cards-section"

// Replace with your set's card data
const YOUR_SET_CARDS = [
  { number: "001", name: "Card Name 1", rarity: "holo" as const },
  { number: "002", name: "Card Name 2", rarity: "ultra" as const },
  { number: "003", name: "Card Name 3", rarity: "rainbow" as const },
  { number: "004", name: "Card Name 4", rarity: "secret" as const },
  { number: "005", name: "Card Name 5", rarity: "ultra" as const },
]

export function YourSetCardsSection() {
  return (
    <PokemonCardsSection
      setName="Your Set Name" // Display name
      setSlug="your-set-slug" // Folder name in /public/cards/
      cards={YOUR_SET_CARDS}
      description="Custom description here (optional)"
      gradientColors={{
        // Customize gradient colors (optional)
        from: "from-blue-400",
        via: "via-purple-400",
        to: "to-pink-400",
      }}
    />
  )
}

// Then in page.tsx, import and add:
// import { YourSetCardsSection } from "app/(browse)/home/_components/your-set-cards-section"
// <YourSetCardsSection />


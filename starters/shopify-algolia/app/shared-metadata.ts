import { env } from "env.mjs"

export const sharedMetadata = {
  metadataBase: new URL(env.LIVE_URL || "https://pokehollow.com"),
  verification: {
    google: env.GOOGLE_SITE_VERIFICATION, // Add your verification code to .env
  },
  openGraph: {
    title: "PokéHollow | Pokémon TCG Collection",
    description: "Build your ultimate Pokémon card collection with booster packs, elite trainer boxes, and more",
    images: ["/opengraph-image.jpg"],
  },
  twitter: {
    card: "summary_large_image" as const,
    title: "PokéHollow | Pokémon TCG Collection",
    description: "Build your ultimate Pokémon card collection with booster packs, elite trainer boxes, and more",
    creator: "@pokehollow",
    images: ["/opengraph-image.jpg"],
  },
}

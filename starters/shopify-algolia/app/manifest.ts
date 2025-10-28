import { MetadataRoute } from "next"

import {sharedMetadata} from "./shared-metadata"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PokéHollow - Pokémon TCG Cards & Collections",
    short_name: "PokéHollow",
    description: sharedMetadata.openGraph.description,
    start_url: "/",
    display: "standalone",
    background_color: "#CC0000",
    theme_color: "#CC0000",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  }
}

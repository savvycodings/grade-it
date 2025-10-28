/**
 * Hierarchical category mapping for products
 * Maps collection handles to lvl0 > lvl1 > lvl2 structure
 */

export interface HierarchicalCategories {
  lvl0?: string
  lvl1?: string
  lvl2?: string
}

// Define the hierarchy structure
export const CATEGORY_HIERARCHY: Record<string, { lvl0: string; lvl1: string }> = {
  // Mega Evolution
  "mega-evolution": { lvl0: "Mega Evolution", lvl1: "Mega Evolution" },
  "mega-evolution-promos": { lvl0: "Mega Evolution", lvl1: "Mega Evolution Promos" },

  // Scarlet & Violet
  "white-flare": { lvl0: "Scarlet & Violet", lvl1: "White Flare" },
  "black-bolt": { lvl0: "Scarlet & Violet", lvl1: "Black Bolt" },
  "black_bolt": { lvl0: "Scarlet & Violet", lvl1: "Black Bolt" },
  "destined-rivals": { lvl0: "Scarlet & Violet", lvl1: "Destined Rivals" },
  "journey-together": { lvl0: "Scarlet & Violet", lvl1: "Journey Together" },
  "prismatic-evolutions": { lvl0: "Scarlet & Violet", lvl1: "Prismatic Evolutions" },
  "surging-sparks": { lvl0: "Scarlet & Violet", lvl1: "Surging Sparks" },
  "stellar-crown": { lvl0: "Scarlet & Violet", lvl1: "Stellar Crown" },
  "shrouded-fable": { lvl0: "Scarlet & Violet", lvl1: "Shrouded Fable" },
  "twilight-masquerade": { lvl0: "Scarlet & Violet", lvl1: "Twilight Masquerade" },
  "temporal-forces": { lvl0: "Scarlet & Violet", lvl1: "Temporal Forces" },
  "paldean-fates": { lvl0: "Scarlet & Violet", lvl1: "Paldean Fates" },
  "paradox-rift": { lvl0: "Scarlet & Violet", lvl1: "Paradox Rift" },
  "151": { lvl0: "Scarlet & Violet", lvl1: "Pokemon Card 151" },
  "obsidian-flames": { lvl0: "Scarlet & Violet", lvl1: "Obsidian Flames" },
  "paldea-evolved": { lvl0: "Scarlet & Violet", lvl1: "Paldea Evolved" },
  "scarlet-violet": { lvl0: "Scarlet & Violet", lvl1: "Scarlet & Violet Base" },
  "vibrant-paldea": { lvl0: "Scarlet & Violet", lvl1: "Scarlet & Violet Base" },

  // Sword & Shield
  "crown-zenith": { lvl0: "Sword & Shield", lvl1: "Crown Zenith" },
  "silver-tempest": { lvl0: "Sword & Shield", lvl1: "Silver Tempest" },
  "astral-radiance": { lvl0: "Sword & Shield", lvl1: "Astral Radiance" },
  "brilliant-stars": { lvl0: "Sword & Shield", lvl1: "Brilliant Stars" },
  "fusion-strike": { lvl0: "Sword & Shield", lvl1: "Fusion Strike" },
  "battle-styles": { lvl0: "Sword & Shield", lvl1: "Battle Styles" },
  "sword-shield": { lvl0: "Sword & Shield", lvl1: "Sword & Shield" },
  "vmax": { lvl0: "Sword & Shield", lvl1: "Sword & Shield" },

  // Sun & Moon
  "sun-and-moon": { lvl0: "Sun & Moon", lvl1: "Sun & Moon Base" },
  "celestial-storm": { lvl0: "Sun & Moon", lvl1: "Celestial Storm" },
  "crimson-invasion": { lvl0: "Sun & Moon", lvl1: "Crimson Invasion" },
  "forbidden-light": { lvl0: "Sun & Moon", lvl1: "Forbidden Light" },
  "hidden-fates": { lvl0: "Sun & Moon", lvl1: "Hidden Fates" },

  // Classic/Promo
  "team_rocket": { lvl0: "Classic", lvl1: "Team Rocket" },
  "phantasmal-flames": { lvl0: "Promo", lvl1: "Phantasmal Flames" },
}

// Product type mapping for lvl2
export const PRODUCT_TYPE_MAPPING: Record<string, string> = {
  single: "Singles",
  singles: "Singles",
  booster_pack: "Booster Pack",
  "booster-pack": "Booster Pack",
  booster_box: "Booster Box",
  "booster-box": "Booster Box",
  elite_trainer_box: "Elite Trainer Box",
  "elite-trainer-box": "Elite Trainer Box",
  etb: "Elite Trainer Box",
  collection_box: "Collection Box",
  "collection-box": "Collection Box",
  tins: "Tins",
  tin: "Tins",
}

/**
 * Get hierarchical categories for a product based on its collections and tags
 */
export function getHierarchicalCategories(
  collections: Array<{ handle: string }>,
  tags: string[],
  productType?: string
): HierarchicalCategories | null {
  // Try to find a matching collection
  for (const collection of collections) {
    const hierarchy = CATEGORY_HIERARCHY[collection.handle]
    if (hierarchy) {
      const result: HierarchicalCategories = {
        lvl0: hierarchy.lvl0,
        lvl1: `${hierarchy.lvl0} > ${hierarchy.lvl1}`,
      }

      // Try to determine lvl2 from tags or product type
      const productTypeLower = productType?.toLowerCase() || ""
      const allSearchTerms = [productTypeLower, ...tags.map((t) => t.toLowerCase())]

      for (const term of allSearchTerms) {
        const mapped = PRODUCT_TYPE_MAPPING[term]
        if (mapped) {
          result.lvl2 = `${result.lvl1} > ${mapped}`
          break
        }
      }

      return result
    }
  }

  return null
}

/**
 * Convert URL slug format to DB display format
 * e.g., "scarlet-violet > black-bolt" => "Scarlet & Violet > Black Bolt"
 */
export function slugToHierarchicalCategory(slugPath: string): string | null {
  const parts = slugPath.split(" > ")
  
  if (parts.length === 0) return null
  
  // Try to find a matching collection handle in the first or second part
  const possibleHandle = parts[parts.length - 1]?.toLowerCase().trim()
  
  // Search through CATEGORY_HIERARCHY for matching handle
  for (const [handle, hierarchy] of Object.entries(CATEGORY_HIERARCHY)) {
    if (handle === possibleHandle || handle.replace(/_/g, "-") === possibleHandle) {
      // Return the properly formatted display name
      return `${hierarchy.lvl0} > ${hierarchy.lvl1}`
    }
  }
  
  // If no match, return null
  return null
}


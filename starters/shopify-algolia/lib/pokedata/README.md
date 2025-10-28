# Pokedata API Integration

This directory contains the Pokedata API client for accessing Pokémon card pricing, population, and search data.

## Setup

Add your Pokedata API key to your `.env.local` file:

```bash
POKEDATA_API_KEY=your_api_key_here
```

## API Endpoints

### Get Account Status
**GET** `/api/pokedata/account`

Get your API account status and remaining credits.

**Example:**
```bash
GET /api/pokedata/account
```

**Response:**
```json
{
  "credits": 190
}
```

### Get All Sets
**GET** `/api/pokedata/sets`

Get a list of all Pokémon TCG sets.

**Query Parameters:**
- `language` (optional) - `ENGLISH` or `JAPANESE`

**Example:**
```bash
GET /api/pokedata/sets?language=ENGLISH
```

### Search Cards
**GET** `/api/pokedata/search`

Search for cards, products, or mastersets.

**Query Parameters:**
- `query` (required) - Search term
- `asset_type` (optional) - `CARD`, `PRODUCT`, or `MASTERSET` (default: `CARD`)
- `language` (optional) - `ENGLISH` or `JAPANESE`

**Example:**
```bash
GET /api/pokedata/search?query=charizard&asset_type=CARD&language=ENGLISH
```

### Get Card Pricing
**GET** `/api/pokedata/pricing`

Get pricing information for a card or product.

**Query Parameters:**
- `id` (required) - Card or Product ID
- `asset_type` (optional) - `CARD`, `PRODUCT`, or `MASTERSET` (default: `CARD`)

**Example:**
```bash
GET /api/pokedata/pricing?id=66&asset_type=CARD
```

### Get Card Population
**GET** `/api/pokedata/population`

Get PSA population data for a card.

**Query Parameters:**
- `id` (required) - Card ID

**Example:**
```bash
GET /api/pokedata/population?id=66
```

### Get Cards in Set
**GET** `/api/pokedata/set`

Get all cards in a specific set.

**Query Parameters:**
- `set_id` (required) - Set ID

**Example:**
```bash
GET /api/pokedata/set?set_id=533
```

## Client Usage

```typescript
import { pokedataClient } from "lib/pokedata"

// Get account status
const account = await pokedataClient.getAccountStatus()

// Get all sets
const sets = await pokedataClient.getAllSets("ENGLISH")

// Search for cards
const cards = await pokedataClient.searchCards("charizard", "CARD", "ENGLISH")

// Get card pricing
const pricing = await pokedataClient.getCardPricing("66", "CARD")

// Get card population
const population = await pokedataClient.getCardPopulation("66")

// Get cards in a set
const setCards = await pokedataClient.getCardsInSet("533")
```

## API Costs (Per Request)
- Account: 0 credits
- Sets: 5 credits
- Search: 1 credit
- Set: 5 credits  
- Pricing: 10 credits
- Population: 5 credits

## Rate Limiting
Results are cached for 1 hour to minimize API costs.


# Historical Price Tracking with Neon & Drizzle

This directory contains the database setup for tracking historical Pokemon TCG product prices using Neon Postgres and Drizzle ORM.

## 🎯 Architecture

- **Database**: Neon Serverless Postgres
- **ORM**: Drizzle (type-safe, fast)
- **Cron**: Vercel Cron Jobs (daily price collection)
- **API**: Pokedata.io (2 credits/day)

## 📋 Setup Instructions

### 1. Create a Neon Database

1. Go to [https://neon.tech](https://neon.tech)
2. Sign up for free account
3. Create a new project
4. Copy your database connection string

### 2. Add Environment Variables

Add to your `.env.local`:

```bash
DATABASE_URL="postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
CRON_SECRET="your-secret-key-here"  # Generate a random string
POKEDATA_API_KEY="your-pokedata-api-key"
```

### 3. Generate and Run Migrations

```bash
# Generate migration files from schema
pnpm db:generate

# Push schema to database
pnpm db:push
```

### 4. Deploy to Vercel

The cron job is already configured in `vercel.json`:

```json
{
  "path": "/api/cron/record-prices",
  "schedule": "0 0 * * *"  // Runs daily at midnight UTC
}
```

### 5. Set Environment Variables in Vercel

1. Go to your Vercel project settings
2. Add `DATABASE_URL` and `CRON_SECRET`
3. Redeploy

## 🔄 How It Works

### Daily Data Collection

1. **Cron job runs** at midnight UTC (`/api/cron/record-prices`)
2. **Fetches prices** from Pokedata API (2 credits)
3. **Stores in database** with timestamp
4. Over time, builds real historical data

### API Request Flow

1. User requests `/api/pokedata/product-value`
2. `PriceService` checks database first
3. **If 7+ days of data exists**: Return real historical data 🎉
4. **If not enough data**: Fetch current price from Pokedata + generate simulated history
5. Display in chart

## 📊 Database Schema

```typescript
productPrices {
  id: serial (primary key)
  productName: text (indexed)
  productId: text (indexed)
  assetType: varchar("PRODUCT")
  price: decimal(10, 2)
  marketplace: varchar("TCGPlayer", "eBay Raw", etc.)
  currency: varchar("usd")
  recordedAt: timestamp (indexed)
  createdAt: timestamp
}
```

## 💰 Cost Breakdown

### Pokedata API
- **Daily cost**: 2 credits (2 products × 1 credit each)
- **Monthly cost**: ~60 credits
- **Annual cost**: ~730 credits

### Neon Database
- **Free tier**: 0.5 GB storage, 1 project
- **Historical data**: ~1 MB per year
- **Cost**: FREE for years

## 🛠️ Development Commands

```bash
# Open Drizzle Studio (database GUI)
pnpm db:studio

# Generate new migrations
pnpm db:generate

# Push schema to database
pnpm db:push

# Manually trigger cron job (for testing)
curl http://localhost:3000/api/cron/record-prices \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## 📈 Timeline

- **Day 1**: Simulated data (current price + fluctuations)
- **Day 7**: Switch to 100% real historical data
- **Day 30+**: Full month of accurate price trends
- **Forever**: Keep building historical database

## 🎯 Benefits

1. **Accurate**: Real market data over time
2. **Cheap**: Only 2 API credits per day
3. **Scalable**: Add more products easily
4. **Type-safe**: Full TypeScript support
5. **Fast**: Serverless Postgres (no cold starts)

## 🔒 Security

- Cron job protected by `CRON_SECRET`
- Database credentials in environment variables
- Connection pooling for performance
- Indexes on frequently queried columns

## 📝 Adding More Products

Edit `app/api/cron/record-prices/route.ts`:

```typescript
const products = [
  "Prismatic Evolutions Booster Box",
  "Prismatic Evolutions Elite Trainer Box",
  "Temporal Forces Booster Box", // Add more products
]
```

Each additional product = 1 extra credit per day.


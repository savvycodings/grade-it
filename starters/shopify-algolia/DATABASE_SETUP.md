# 🚀 Database Setup Guide

## ✅ What's Ready

All code is installed and configured! You just need to set up Neon and run one command.

## 📋 Quick Setup (5 minutes)

### Step 1: Create Neon Database

1. Go to [https://neon.tech](https://neon.tech)
2. Sign up (free, no credit card)
3. Click "Create Project"
4. Name it "poke-price-tracker" or similar
5. Copy the connection string

### Step 2: Add to `.env.local`

Create or update `.env.local` in your project root:

```bash
# Add these new variables (keep your existing Shopify/Algolia vars):

DATABASE_URL="postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
POKEDATA_API_KEY="your_pokedata_api_key"
CRON_SECRET="generate_random_string_here"
```

**Generate CRON_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Step 3: Push Database Schema

```bash
pnpm db:push
```

This creates 2 tables:
- ✅ `sets` - All Pokemon TCG sets
- ✅ `product_prices` - Historical MASTERSET prices

### Step 4: Populate Sets (One-Time)

```bash
# Manually trigger the sync-sets cron job
curl http://localhost:3000/api/cron/sync-sets \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

This will:
- ✅ Fetch all sets from Pokedata API (5 credits)
- ✅ Store ~500+ sets in your database
- ✅ Never need to call `/sets` API again (saved 5 credits every time!)

### Step 5: Test It

```bash
pnpm dev
# Visit http://localhost:3000
```

You should see the MASTERSET value graph with real data!

## 🎯 What Gets Created

### Database Tables

**`sets` table:**
```sql
- id (serial, primary key)
- pokedata_id (integer, unique)
- name (text)
- code (varchar)
- language (varchar: "ENGLISH" | "JAPANESE")
- release_date (timestamp)
- created_at (timestamp)
- updated_at (timestamp)
```

**`product_prices` table:**
```sql
- id (serial, primary key)
- product_name (text) - e.g. "Prismatic Evolutions"
- product_id (text) - Pokedata set ID
- asset_type (varchar) - "MASTERSET"
- price (decimal)
- marketplace (varchar) - "TCGPlayer", "eBay Raw", etc.
- currency (varchar) - "usd"
- recorded_at (timestamp)
- created_at (timestamp)
```

## 🔄 Cron Jobs (Automatic After Deploy)

### 1. Sync Sets (Weekly)
- **Schedule**: Every Sunday at midnight
- **Cost**: 5 credits
- **Path**: `/api/cron/sync-sets`
- **Purpose**: Keep sets list updated

### 2. Record Prices (Daily)
- **Schedule**: Every day at midnight
- **Cost**: 20 credits (10 per MASTERSET × 2 sets)
- **Path**: `/api/cron/record-prices`
- **Purpose**: Build historical price data

## 💰 Total API Cost

### One-Time Setup
- Sync all sets: **5 credits**

### Daily Ongoing
- Record 2 MASTERSET prices: **20 credits/day**
- Monthly: **~600 credits**
- Annual: **~7,300 credits**

### Weekly Refresh
- Sync sets: **5 credits/week**
- Monthly: **~20 credits**
- Annual: **~260 credits**

**Total Annual Cost: ~7,560 credits** 

## 🛠️ Manual Commands

```bash
# View your database in GUI
pnpm db:studio

# Sync sets manually
curl http://localhost:3000/api/cron/sync-sets \
  -H "Authorization: Bearer YOUR_CRON_SECRET"

# Record prices manually
curl http://localhost:3000/api/cron/record-prices \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## 📈 Timeline

- **Day 1**: Shows simulated data based on current MASTERSET price
- **Day 7**: Switches to 100% real historical data
- **Day 30+**: Full month of accurate price trends
- **Forever**: Keeps building price history

## 🚀 Deploy to Vercel

1. Add environment variables in Vercel dashboard:
   - `DATABASE_URL`
   - `POKEDATA_API_KEY`
   - `CRON_SECRET`

2. Push your code:
```bash
git add .
git commit -m "Add MASTERSET price tracking with Neon database"
git push
```

3. Vercel will automatically set up the cron jobs!

## ✨ Current Features

- ✅ Full-width multi-line chart
- ✅ Tracks "Prismatic Evolutions" & "Temporal Forces" complete set values
- ✅ Real-time MASTERSET pricing from Pokedata
- ✅ Historical data stored in Neon
- ✅ Automatic daily updates
- ✅ Type-safe with Drizzle ORM

## 🎯 What is MASTERSET?

**MASTERSET** = The total value of owning **every single card** in a set.

For example:
- "Prismatic Evolutions" has ~200 cards
- MASTERSET shows what it costs to own all 200 cards
- Perfect for collectors tracking complete set values!

## 🔧 Troubleshooting

**"DATABASE_URL environment variable is not set"**
→ Make sure `.env.local` exists with `DATABASE_URL`

**No data appearing after refresh**
→ Check console logs for API errors or $0 prices

**Sets not in database**
→ Run the sync-sets cron job manually first

**Still showing simulated data**
→ Normal for first 7 days until enough real data accumulates


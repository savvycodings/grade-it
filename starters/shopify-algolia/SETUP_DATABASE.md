# 🚀 Quick Start: Database Setup

## ✅ What's Already Done

All the code is ready! You just need to:
1. Create a Neon database
2. Add environment variables
3. Run one command

## 📋 Step-by-Step Setup

### 1. Create Neon Database (2 minutes)

1. Go to [https://neon.tech](https://neon.tech)
2. Click "Sign Up" (free, no credit card)
3. Click "Create Project"
4. Copy the connection string that appears

It will look like:
```
postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### 2. Add Environment Variables (1 minute)

Create `.env.local` in your project root:

```bash
# Neon Database
DATABASE_URL="postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"

# Cron Job Security (generate a random string)
CRON_SECRET="your-random-secret-key-here"

# Pokedata API (you already have this)
POKEDATA_API_KEY="your-pokedata-key"
```

**Pro tip**: Generate a random CRON_SECRET:
```bash
openssl rand -base64 32
```

### 3. Push Database Schema (30 seconds)

```bash
pnpm db:push
```

That's it! ✨

## 🧪 Test It

### Test Locally

```bash
# Start dev server
pnpm dev

# In another terminal, test the cron job
curl http://localhost:3000/api/cron/record-prices \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

### Check Your Data

```bash
# Open database GUI
pnpm db:studio
```

This opens a browser at `https://local.drizzle.studio` where you can see your data!

## 🚀 Deploy to Vercel

### 1. Add Environment Variables in Vercel

Go to your Vercel project → Settings → Environment Variables:

- `DATABASE_URL` → Your Neon connection string
- `CRON_SECRET` → Same secret from .env.local
- `POKEDATA_API_KEY` → Your API key

### 2. Deploy

```bash
git add .
git commit -m "Add historical price tracking with Neon + Drizzle"
git push
```

Vercel will automatically:
- Deploy your app
- Set up the cron job to run daily at midnight UTC
- Start collecting price data

## 📊 What Happens Next

### Timeline

- **Day 1 (Today)**: App uses simulated historical data
- **Day 2-6**: Mix of simulated + real data
- **Day 7+**: 100% real historical price data! 🎉
- **Forever**: Keeps building accurate price history

### Daily Cron Job (Automatic)

Every day at midnight UTC:
1. Fetches current prices from Pokedata (2 credits)
2. Stores in your Neon database
3. Builds real historical charts

### API Cost

- **Daily**: 2 credits (very cheap!)
- **Monthly**: ~60 credits
- **Annual**: ~730 credits

## 🎯 Current Products Being Tracked

- Prismatic Evolutions Booster Box
- Prismatic Evolutions Elite Trainer Box

Want to track more? Edit `app/api/cron/record-prices/route.ts`

## 🔧 Troubleshooting

### "DATABASE_URL environment variable is not set"

→ Make sure `.env.local` exists and `DATABASE_URL` is set

### Cron job returns 401 Unauthorized

→ Check that `CRON_SECRET` matches in both request and environment

### No data in database after running cron

→ Check Vercel logs or local terminal output for errors

## 📚 More Info

See `lib/db/README.md` for detailed architecture and development commands.

## 🎉 Success!

Once deployed, your app will:
- ✅ Show product value graphs
- ✅ Use simulated data initially
- ✅ Automatically collect real data daily
- ✅ Switch to real historical data after 7 days
- ✅ Build an accurate price history forever

All for just 2 API credits per day! 🚀


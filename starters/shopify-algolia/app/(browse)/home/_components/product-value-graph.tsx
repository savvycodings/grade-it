"use client"

import React, { useEffect, useState } from "react"
import { TrendingDown, TrendingUp } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { type PokedataSetValue } from "lib/pokedata"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "components/ui/chart"

interface ProductValueGraphProps {
  productNames: string[]
  className?: string
}

// Simple in-memory cache (persists across navigations within the same session)
const dataCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export function ProductValueGraph({ productNames, className }: ProductValueGraphProps) {
  const [data, setData] = useState<{ [productName: string]: PokedataSetValue[] }>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const cacheKey = productNames.join(',')
      const cached = dataCache.get(cacheKey)
      
      // Check if we have fresh cached data
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log(`🎨 ProductValueGraph: Using cached data (${Math.round((Date.now() - cached.timestamp) / 1000)}s old)`)
        setData(cached.data)
        setLoading(false)
        return
      }

      console.log(`🎨 ProductValueGraph: Fetching fresh data for products: ${productNames.join(', ')}`)
      try {
        const url = `/api/pokedata/product-value?products=${productNames.map(p => encodeURIComponent(p)).join(',')}&days=7`
        console.log(`🎨 ProductValueGraph: Making request to ${url}`)
        
        const response = await fetch(url)
        console.log(`🎨 ProductValueGraph: Response status: ${response.status}`)
        
        if (response.ok) {
          const valueHistory = await response.json() as { [productName: string]: PokedataSetValue[] }
          console.log(`🎨 ProductValueGraph: Received data for ${Object.keys(valueHistory).length} products`)
          console.log(`🎨 ProductValueGraph: Sample data:`, Object.entries(valueHistory).slice(0, 2))
          
          // Cache the data
          dataCache.set(cacheKey, { data: valueHistory, timestamp: Date.now() })
          setData(valueHistory)
        } else {
          console.log(`❌ ProductValueGraph: Response not ok:`, response.status, response.statusText)
        }
      } catch (error) {
        console.error("❌ ProductValueGraph: Failed to fetch product value data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [productNames])

  // Transform data for multi-line chart
  const chartData = React.useMemo(() => {
    if (Object.keys(data).length === 0) return []
    
    // Get all unique dates
    const allDates = new Set<string>()
    Object.values(data).forEach(productData => {
      productData.forEach(point => allDates.add(point.date))
    })
    
    // Sort dates
    const sortedDates = Array.from(allDates).sort()
    
    // Create combined data structure
    return sortedDates.map(date => {
      const point: any = { date }
      
      Object.entries(data).forEach(([productName, productData]) => {
        const dataPoint = productData.find(p => p.date === date)
        if (dataPoint) {
          point[productName] = dataPoint.value
        }
      })
      
      return point
    })
  }, [data])

  const chartConfig = React.useMemo(() => {
    const config: ChartConfig = {}
    // Pokemon-inspired vibrant colors
    const colors = [
      "hsl(238, 70%, 53%)",    // Electric Blue (Pikachu)
      "hsl(48, 100%, 50%)",     // Pokemon Yellow
      "hsl(0, 72%, 42%)",       // Fire Red (Charizard)
      "hsl(207, 44%, 49%)",     // Water Blue (Squirtle)
      "hsl(82, 39%, 30%)",      // Grass Green (Bulbasaur)
      "hsl(26, 100%, 50%)",     // Orange (Fire)
      "hsl(280, 70%, 55%)",     // Psychic Purple
      "hsl(16, 24%, 50%)",      // Brown
      "hsl(190, 70%, 50%)",     // Cyan
    ]
    
    productNames.forEach((name, index) => {
      config[name] = {
        label: name,
        color: colors[index % colors.length],
      }
    })
    
    return config
  }, [productNames])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  // Calculate overall trend
  const calculateTrend = () => {
    if (Object.keys(data).length === 0) return { isPositive: true, changePercent: 0 }
    
    let totalChange = 0
    let count = 0
    
    Object.values(data).forEach(productData => {
      if (productData.length >= 2) {
        const firstValue = productData[0].value
        const lastValue = productData[productData.length - 1].value
        const change = ((lastValue - firstValue) / firstValue) * 100
        totalChange += change
        count++
      }
    })
    
    const avgChange = count > 0 ? totalChange / count : 0
    return {
      isPositive: avgChange >= 0,
      changePercent: Math.abs(avgChange)
    }
  }

  const trend = calculateTrend()

  if (loading) {
    return (
      <Card className={`border-4 border-[#3b4cca] shadow-[8px_8px_0px_0px_#3b4cca] bg-white ${className}`}>
        <CardHeader>
          <CardTitle className="text-lg font-black uppercase text-[#3b4cca]">
            Complete Set Value Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-32 sm:h-40 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (Object.keys(data).length === 0) {
    return (
      <Card className={`border-4 border-[#3b4cca] shadow-[8px_8px_0px_0px_#3b4cca] bg-white ${className}`}>
        <CardHeader>
          <CardTitle className="text-lg font-black uppercase text-[#3b4cca]">
            Complete Set Value Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">No data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`border-4 border-[#3b4cca] shadow-[8px_8px_0px_0px_#3b4cca] bg-gradient-to-br from-white to-blue-50 ${className}`}>
      <CardHeader className="pb-4 px-4 sm:px-6">
        <CardTitle className="text-xl sm:text-2xl font-black uppercase text-[#3b4cca] tracking-wide">
          Master Set Value Trends
        </CardTitle>
        <CardDescription className="text-sm font-semibold text-gray-600">
          Complete Sealed Set Prices (7-Day History)
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer config={chartConfig} className="h-[200px] sm:h-[250px] lg:h-[280px] w-full">
          <AreaChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 0,
              right: 0,
              top: 16,
              bottom: 32,
            }}
          >
            <defs>
              {productNames.map((_, index) => {
                const colors = [
                  { start: "hsl(238, 70%, 63%)", end: "hsl(238, 70%, 53%)" },   // Electric Blue
                  { start: "hsl(48, 100%, 70%)", end: "hsl(48, 100%, 50%)" },   // Pokemon Yellow
                  { start: "hsl(0, 72%, 62%)", end: "hsl(0, 72%, 42%)" },       // Fire Red
                  { start: "hsl(207, 44%, 69%)", end: "hsl(207, 44%, 49%)" },   // Water Blue
                  { start: "hsl(82, 39%, 50%)", end: "hsl(82, 39%, 30%)" },     // Grass Green
                  { start: "hsl(26, 100%, 70%)", end: "hsl(26, 100%, 50%)" },   // Orange
                  { start: "hsl(280, 70%, 75%)", end: "hsl(280, 70%, 55%)" },   // Psychic Purple
                  { start: "hsl(16, 24%, 70%)", end: "hsl(16, 24%, 50%)" },     // Brown
                  { start: "hsl(190, 70%, 70%)", end: "hsl(190, 70%, 50%)" },   // Cyan
                ]
                const colorPair = colors[index % colors.length]
                return (
                  <linearGradient key={`gradient-${index}`} id={`colorGradient${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colorPair.start} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={colorPair.end} stopOpacity={0.1}/>
                  </linearGradient>
                )
              })}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 80%)" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval="preserveStartEnd"
              padding={{ left: 5, right: 5 }}
              tick={{ fill: "hsl(0 0% 40%)", fontSize: 12, fontWeight: 600 }}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }}
            />
            <ChartTooltip
              cursor={false}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  // Sort payload by value (highest to lowest)
                  const sortedPayload = [...payload].sort((a, b) => (b.value as number) - (a.value as number))
                  
                  return (
                    <div className="rounded-xl border-2 border-gray-200 bg-white p-4 shadow-lg backdrop-blur-sm">
                      <p className="text-xs font-semibold text-gray-600 mb-3">
                        {new Date(label).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      <div className="space-y-2">
                        {sortedPayload.map((entry) => {
                          const getAbbreviation = (fullName: string) => {
                            if (fullName.includes("Prismatic")) return "Prismatic"
                            if (fullName.includes("Mega Evolution")) return "Mega"
                            if (fullName.includes("Temporal")) return "Temporal"
                            if (fullName.includes("Black Bolt")) return "Black Bolt"
                            if (fullName.includes("White Flare")) return "White Flare"
                            if (fullName.includes("Destined")) return "Destined"
                            if (fullName.includes("Journey")) return "Journey"
                            if (fullName.includes("Surging")) return "Surging"
                            if (fullName.includes("Stellar")) return "Stellar"
                            return fullName.split(" ")[0]
                          }
                          
                          // Find the original index to get the correct color
                          const originalIndex = payload.findIndex(p => p.dataKey === entry.dataKey)
                          const colors = [
                            "hsl(238, 70%, 53%)",
                            "hsl(48, 100%, 50%)",
                            "hsl(0, 72%, 42%)",
                            "hsl(207, 44%, 49%)",
                            "hsl(82, 39%, 30%)",
                            "hsl(26, 100%, 50%)",
                            "hsl(280, 70%, 55%)",
                            "hsl(16, 24%, 50%)",
                            "hsl(190, 70%, 50%)",
                          ]
                          
                          return (
                            <div key={entry.dataKey} className="flex items-center gap-3">
                              <div 
                                className="size-3 rounded-full border-2 border-white shadow-md"
                                style={{ 
                                  backgroundColor: colors[originalIndex % colors.length] 
                                }}
                              />
                              <span className="text-sm font-medium text-gray-800">
                                {getAbbreviation(entry.dataKey as string)}: <span className="font-bold text-gray-900">{formatCurrency(entry.value as number)}</span>
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                }
                return null
              }}
            />
            {productNames.map((productName, index) => {
              const colors = [
                "hsl(238, 70%, 53%)",    // Electric Blue
                "hsl(48, 100%, 50%)",     // Pokemon Yellow
                "hsl(0, 72%, 42%)",       // Fire Red
                "hsl(207, 44%, 49%)",     // Water Blue
                "hsl(82, 39%, 30%)",      // Grass Green
                "hsl(26, 100%, 50%)",     // Orange
                "hsl(280, 70%, 55%)",     // Psychic Purple
                "hsl(16, 24%, 50%)",      // Brown
                "hsl(190, 70%, 50%)",     // Cyan
              ]
              return (
                <Area
                  key={productName}
                  dataKey={productName}
                  type="monotone"
                  stroke={colors[index % colors.length]}
                  strokeWidth={3}
                  fill={`url(#colorGradient${index})`}
                  dot={{ r: 4, fill: colors[index % colors.length], strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: colors[index % colors.length], strokeWidth: 2, stroke: "#fff" }}
                />
              )
            })}
          </AreaChart>
        </ChartContainer>
        </CardContent>
        
        {/* Custom Legend that wraps properly */}
        <div className="px-4 sm:px-6 pb-4">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold">
            {productNames.map((productName, index) => {
              const colors = [
                "hsl(238, 70%, 53%)",
                "hsl(48, 100%, 50%)",
                "hsl(0, 72%, 42%)",
                "hsl(207, 44%, 49%)",
                "hsl(82, 39%, 30%)",
                "hsl(26, 100%, 50%)",
                "hsl(280, 70%, 55%)",
                "hsl(16, 24%, 50%)",
                "hsl(190, 70%, 50%)",
              ]
              return (
                <div key={productName} className="flex items-center gap-2">
                  <div 
                    className="size-3 rounded-full border-2 border-white shadow-md"
                    style={{ 
                      backgroundColor: colors[index % colors.length] 
                    }}
                  />
                  <span className="whitespace-nowrap">{productName}</span>
                </div>
              )
            })}
          </div>
        </div>
        
        
        <CardFooter className="px-4 sm:px-6">
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 leading-none font-medium">
              {trend.isPositive ? (
                <>
                  Trending up by {trend.changePercent.toFixed(1)}% this week
                  <TrendingUp className="size-4 text-green-600" />
                </>
              ) : (
                <>
                  Trending down by {trend.changePercent.toFixed(1)}% this week
                  <TrendingDown className="size-4 text-red-600" />
                </>
              )}
            </div>
            <div className="text-muted-foreground flex items-center gap-2 leading-none">
              Tracking {productNames.length} complete {productNames.length === 1 ? 'set' : 'sets'}
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}


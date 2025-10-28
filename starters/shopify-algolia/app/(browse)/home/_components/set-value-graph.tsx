"use client"

import { useEffect, useState } from "react"
import { TrendingDown, TrendingUp } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis } from "recharts"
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
  ChartTooltipContent,
} from "components/ui/chart"

interface SetValueGraphProps {
  setName: string
  className?: string
}

export function SetValueGraph({ setName, className }: SetValueGraphProps) {
  const [data, setData] = useState<PokedataSetValue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      console.log(`🎨 SetValueGraph: Fetching data for "${setName}"`)
      try {
        const url = `/api/pokedata/set-value?setName=${encodeURIComponent(setName)}&days=7`
        console.log(`🎨 SetValueGraph: Making request to ${url}`)
        
        const response = await fetch(url)
        console.log(`🎨 SetValueGraph: Response status: ${response.status}`)
        
        if (response.ok) {
          const valueHistory = await response.json() as PokedataSetValue[]
          console.log(`🎨 SetValueGraph: Received ${valueHistory.length} data points:`, valueHistory)
          setData(valueHistory)
        } else {
          console.log(`❌ SetValueGraph: Response not ok:`, response.status, response.statusText)
        }
      } catch (error) {
        console.error("❌ SetValueGraph: Failed to fetch set value data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [setName])

  const chartData = data.map((point) => ({
    date: point.date,
    value: point.value,
  }))

  const chartConfig = {
    value: {
      label: "Value",
      color: "#3b4cca",
    },
  } satisfies ChartConfig

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const currentValue = data[data.length - 1]?.value || 0
  const previousValue = data[0]?.value || 0
  const change = currentValue - previousValue
  const changePercent = previousValue > 0 ? (change / previousValue) * 100 : 0
  const isPositive = change >= 0

  if (loading) {
    return (
      <Card className={`border-4 border-[#3b4cca] shadow-[8px_8px_0px_0px_#3b4cca] ${className}`}>
        <CardHeader>
          <CardTitle className="text-lg font-black uppercase text-[#3b4cca]">
            {setName}
          </CardTitle>
          <CardDescription>7-Day Value Trend</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (data.length === 0) {
    return (
      <Card className={`border-4 border-[#3b4cca] shadow-[8px_8px_0px_0px_#3b4cca] ${className}`}>
        <CardHeader>
          <CardTitle className="text-lg font-black uppercase text-[#3b4cca]">
            {setName}
          </CardTitle>
          <CardDescription>7-Day Value Trend</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">No data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`border-4 border-[#3b4cca] shadow-[8px_8px_0px_0px_#3b4cca] ${className}`}>
      <CardHeader>
        <CardTitle className="text-lg font-black uppercase text-[#3b4cca]">
          {setName}
        </CardTitle>
        <CardDescription>7-Day Value Trend</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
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
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  }}
                  formatter={(value) => {
                    return [formatCurrency(value as number), "Value"]
                  }}
                />
              }
            />
            <Line
              dataKey="value"
              type="monotone"
              stroke="var(--color-value)"
              strokeWidth={3}
              dot={{
                fill: "#3b4cca",
                stroke: "#fff",
                strokeWidth: 2,
                r: 4,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 leading-none font-medium">
              {isPositive ? (
                <>
                  Trending up by {Math.abs(changePercent).toFixed(1)}% this week{" "}
                  <TrendingUp className="size-4 text-green-600" />
                </>
              ) : (
                <>
                  Trending down by {Math.abs(changePercent).toFixed(1)}% this week{" "}
                  <TrendingDown className="size-4 text-red-600" />
                </>
              )}
            </div>
            <div className="text-muted-foreground flex items-center gap-2 leading-none">
              Current value: {formatCurrency(currentValue)}
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
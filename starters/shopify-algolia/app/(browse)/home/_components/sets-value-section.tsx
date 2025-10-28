"use client"

import { ProductValueGraph } from "./product-value-graph"

export function SetsValueSection() {
  const sets = [
    "Prismatic Evolutions",
    "Temporal Forces",
    "Mega Evolution",
    "Black Bolt",
    "White Flare",
    "Destined Rivals",
    "Journey Together",
    "Surging Sparks",
    "Stellar Crown",
  ]
  
  return (
    <section className="relative w-full border-y border-black/10 bg-white py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Asymmetric Layout - Content Left, Graph Right (Hero) */}
        <div className="grid lg:grid-cols-[400px_1fr] gap-12 lg:gap-16 items-center">
          {/* Left: Editorial Header & Stats */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-px w-12 bg-black" />
                <span className="text-xs tracking-[0.3em] uppercase text-gray-400">Live Analytics</span>
              </div>
              
              <h2 className="text-5xl md:text-6xl lg:text-7xl tracking-tight text-black leading-[0.95]">
                <span className="font-light">Market</span>
                <br />
                <span className="font-pokemon text-[#ffde00] [-webkit-text-stroke:3px_#3b4cca] [paint-order:stroke_fill]">
                  Trends
                </span>
              </h2>
              
              <p className="text-base leading-relaxed text-gray-600">
                Real-time tracking of complete Pokémon TCG master set values. 
                Data updates continuously from TCGPlayer and CardMarket.
              </p>
            </div>

            {/* Quick Stats */}
            <div className="space-y-4 pt-4 border-t border-black/10">
              <div className="space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Tracking Period</div>
                <div className="text-2xl font-light">Last 7 Days</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Sets Monitored</div>
                <div className="text-2xl font-light">{sets.length} Collections</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs tracking-wider uppercase text-gray-400">Data Source</div>
                <div className="text-sm font-medium">TCGPlayer · CardMarket</div>
              </div>
            </div>
          </div>

          {/* Right: Graph (Hero Element) */}
          <div className="lg:translate-x-4 animate-[slideIn_0.6s_ease-out]">
            <ProductValueGraph 
              productNames={sets}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

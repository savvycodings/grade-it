"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { cn } from "utils/cn"

interface PokemonCardProps {
  imageSrc: string
  alt: string
  cardNumber: string
  rarity?: "common" | "holo" | "ultra" | "secret" | "rainbow" | "trainer"
  className?: string
}

// Spring animation helper
function useSpring(initialValue: any, stiffness = 0.066, damping = 0.25) {
  const [current, setCurrent] = useState(initialValue)
  const [target, setTarget] = useState(initialValue)
  const velocity = useRef({ x: 0, y: 0 })
  const animationFrame = useRef<number>()

  useEffect(() => {
    const animate = () => {
      setCurrent((prev: any) => {
        if (typeof prev === "number") {
          const diff = target - prev
          const acc = diff * stiffness
          velocity.current.x = (velocity.current.x + acc) * damping
          const newVal = prev + velocity.current.x

          if (Math.abs(diff) < 0.01 && Math.abs(velocity.current.x) < 0.01) {
            return target
          }

          return newVal
        } else {
          const newX = prev.x + (target.x - prev.x) * stiffness * 10
          const newY = prev.y + (target.y - prev.y) * stiffness * 10

          if (Math.abs(target.x - prev.x) < 0.01 && Math.abs(target.y - prev.y) < 0.01) {
            return target
          }

          return { x: newX, y: newY, o: target.o }
        }
      })

      animationFrame.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current)
      }
    }
  }, [target, stiffness, damping])

  return [current, setTarget] as const
}

export function PokemonCard({ imageSrc, alt, cardNumber, rarity = "holo", className }: PokemonCardProps) {
  const [isActive, setIsActive] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const rotatorRef = useRef<HTMLDivElement>(null)

  // Use spring physics for smooth motion
  // Note: opacity (o) starts at 0 and smoothly animates to 1
  const [rotation, setRotation] = useSpring({ x: 0, y: 0 }, 0.066, 0.25)
  const [glare, setGlare] = useSpring({ x: 50, y: 50, o: 0 }, 0.066, 0.25)
  const [background, setBackground] = useSpring({ x: 50, y: 50 }, 0.066, 0.25)
  
  // Calculate distance from center (0-1) - key for dynamic brightness!
  const pointerFromCenter = Math.min(
    1,
    Math.sqrt(Math.pow(glare.y - 50, 2) + Math.pow(glare.x - 50, 2)) / 50
  )
  const pointerFromTop = glare.y / 100
  const pointerFromLeft = glare.x / 100

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rotatorRef.current || !imageLoaded) return

    // CRITICAL: Get bounding rect from the ROTATOR element (the one being pointer-overed)
    // This is the actual card surface, not a wrapper
    const rect = rotatorRef.current.getBoundingClientRect()

    // Pointer events automatically normalize mouse, touch, and pen input
    // No need to check for touches - clientX/clientY work for all pointer types!
    const absolute = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }

    // Convert to percentage (0-100)
    const percent = {
      x: Math.max(0, Math.min(100, (100 / rect.width) * absolute.x)),
      y: Math.max(0, Math.min(100, (100 / rect.height) * absolute.y)),
    }

    // Calculate from CENTER (-50 to +50) - THIS IS KEY!
    const center = {
      x: percent.x - 50,
      y: percent.y - 50,
    }

    // Update springs with center-based calculation
    // Rotation: Divide by larger numbers for SUBTLE tilt
    setRotation({
      x: Math.round(-(center.x / 3.5) * 100) / 100, // Inverted & divided by 3.5
      y: Math.round((center.y / 2) * 100) / 100, // Divided by 2
    })

    // Glare follows cursor directly but adjusted range
    setGlare({
      x: Math.round(percent.x * 100) / 100,
      y: Math.round(percent.y * 100) / 100,
      o: 1,
    })

    // Background has parallax effect (adjusted range 37-63%)
    setBackground({
      x: Math.round((37 + (percent.x / 100) * 26) * 100) / 100,
      y: Math.round((33 + (percent.y / 100) * 34) * 100) / 100,
    })
  }

  const handlePointerEnter = () => {
    setIsActive(true)
  }

  const handlePointerLeave = () => {
    setIsActive(false)

    // Snap back to center with slower spring
    setTimeout(() => {
      setRotation({ x: 0, y: 0 })
      setGlare({ x: 50, y: 50, o: 0 })
      setBackground({ x: 50, y: 50 })
    }, 100)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // On touch devices, start showing the effect immediately
    if (e.pointerType === 'touch') {
      setIsActive(true)
      handlePointerMove(e)
    }
  }

  // Handle mobile device orientation
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (!isActive || !e.gamma || !e.beta) return

      // Convert device tilt to rotation
      // gamma: left/right tilt (-90 to 90)
      // beta: front/back tilt (-180 to 180)
      const tiltX = Math.max(-30, Math.min(30, e.gamma)) / 3.5
      const tiltY = Math.max(-30, Math.min(30, e.beta - 90)) / 2

      setRotation({ x: -tiltX, y: tiltY })
    }

    if (isActive && typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleOrientation)
    }

    return () => {
      window.removeEventListener("deviceorientation", handleOrientation)
    }
  }, [isActive, setRotation])

  return (
    // Outer wrapper - NO rotation here, just positioning
    <div
      className={cn(
        "pokemon-card group relative w-full max-w-[300px] select-none",
        isActive && "z-50",
        className
      )}
      style={{
        aspectRatio: "0.718", // Pokemon card aspect ratio
      }}
    >
      {/* Translater - handles scale */}
      <div
        className="pokemon-card__translater size-full"
        style={{
          transformStyle: "preserve-3d",
          perspective: "600px",
          transform: `scale3d(${isActive ? 1.07 : 1}, ${isActive ? 1.07 : 1}, ${isActive ? 1.07 : 1})`,
          transition: "transform 0.3s ease-out",
          willChange: "transform",
        }}
      >
        {/* Rotator - THIS is the card surface that rotates + receives pointer events (mouse + touch) */}
        <div
          ref={rotatorRef}
          className="pokemon-card__rotator size-full cursor-pointer rounded-2xl"
          onPointerMove={handlePointerMove}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          style={{
            transformStyle: "preserve-3d",
            touchAction: isActive ? "none" : "auto", // Prevent scrolling when interacting
            transform: `rotateY(${rotation.x}deg) rotateX(${rotation.y}deg)`,
            transformOrigin: "center",
            willChange: "transform",
            position: "relative",
            display: "grid",
            overflow: "hidden",
            boxShadow: isActive
              ? "0 0 3px -1px white, 0 0 3px 1px hsl(47, 100%, 78%), 0 0 12px 2px hsl(175, 100%, 90%), 0px 10px 20px -5px black"
              : "0px 10px 20px -5px black, 0 2px 15px -5px black",
            transition: "box-shadow 0.4s ease",
          }}
        >
          {/* All children stack in the same grid cell */}
          {/* Layer 1: Base Card Image */}
          <div
            className="pokemon-card__front"
            style={{
              gridArea: "1/1",
              width: "100%",
              height: "100%",
              display: "grid",
              transformStyle: "preserve-3d",
              transform: "translateZ(0.01px)",
            }}
          >
            <div
              style={{
                gridArea: "1/1",
                position: "relative",
                width: "100%",
                height: "100%",
              }}
            >
              <Image
                src={imageSrc}
                alt={alt}
                fill
                className="pointer-events-none object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                priority
                draggable={false}
                onLoad={() => setImageLoaded(true)}
              />
            </div>
          </div>

          {/* Layer 2: Shine/Holofoil Effect Layer */}
          {rarity !== "common" && (
            <div
              className="pokemon-card__shine pointer-events-none"
              style={{
                gridArea: "1/1",
                width: "100%",
                height: "100%",
                transformStyle: "preserve-3d",
                transform: "translateZ(1px)",
                mixBlendMode: rarity === "trainer" ? "color-dodge" : "color-dodge",
                // Dynamic brightness based on pointer distance from center!
                // Different rarities have different brightness/contrast/saturation
                filter:
                  rarity === "trainer"
                    ? `brightness(${0.5 + pointerFromCenter * 0.3}) contrast(2.3) saturate(1)`
                    : rarity === "holo"
                      ? undefined // Holo sets its own filter in getShineStyle
                      : `brightness(${0.4 + pointerFromCenter * 0.3}) contrast(2) saturate(0.75)`,
                opacity: glare.o,
                ...getShineStyle(
                  rarity,
                  { x: glare.x, y: glare.y },
                  { x: background.x, y: background.y },
                  pointerFromCenter,
                  pointerFromLeft,
                  pointerFromTop
                ),
              }}
            />
          )}

          {/* Layer 3: Glare Effect */}
          <div
            className="pokemon-card__glare pointer-events-none"
            style={{
              gridArea: "1/1",
              width: "100%",
              height: "100%",
              transformStyle: "preserve-3d",
              transform: "translateZ(1.41px)",
              ...(rarity !== "common" && getGlareStyle(rarity, { x: glare.x, y: glare.y }, pointerFromCenter)),
              opacity: glare.o,
            }}
          />

          {/* Layer 4: Sparkle Layer for Rainbow/Secret (not Trainer) */}
          {(rarity === "rainbow" || rarity === "secret") && (
            <div
              className="pokemon-card__sparkle pointer-events-none"
              style={{
                gridArea: "1/1",
                width: "100%",
                height: "100%",
                transformStyle: "preserve-3d",
                transform: "translateZ(1.2px)",
                backgroundImage: "url('/img/glitter.png')",
                backgroundSize: "200%",
                backgroundPosition: `${background.x}% ${background.y}%`,
                mixBlendMode: "screen",
                opacity: glare.o * 0.5,
              }}
            />
          )}

          {/* Card Number Badge */}
          <div
            className="pointer-events-none flex items-end justify-end p-2"
            style={{
              gridArea: "1/1",
              zIndex: 10,
            }}
          >
            <div className="rounded-full bg-black/50 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm">
              #{cardNumber}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Get shine layer styles based on rarity (with image textures + gradients)
function getShineStyle(
  rarity: "holo" | "ultra" | "secret" | "rainbow" | "trainer",
  pointer: { x: number; y: number },
  bg: { x: number; y: number },
  pointerFromCenter: number,
  pointerFromLeft: number,
  pointerFromTop: number
): React.CSSProperties {
  switch (rarity) {
    case "trainer":
      // Trainer Gallery Holo - Just diagonal gradients (NO texture!)
      return {
        backgroundImage: `
          repeating-linear-gradient(-22deg,
            hsla(283, 49%, 60%, 0.75) calc(5% * 1),
            hsla(2, 74%, 59%, 0.75) calc(5% * 2),
            hsla(53, 67%, 53%, 0.75) calc(5% * 3),
            hsla(93, 56%, 52%, 0.75) calc(5% * 4),
            hsla(176, 38%, 50%, 0.75) calc(5% * 5),
            hsla(228, 100%, 77%, 0.75) calc(5% * 6),
            hsla(283, 49%, 61%, 0.75) calc(5% * 7)
          )
        `,
        backgroundSize: "300% 400%",
        backgroundPosition: `0% ${bg.y}%`,
        backgroundBlendMode: "color-dodge",
      }

    case "holo":
      // Pokemon V - Modern V card with grain texture + sunpillar + foil
      const space = 5
      const sunpillar1 = "hsl(2, 100%, 73%)"
      const sunpillar2 = "hsl(53, 100%, 69%)"
      const sunpillar3 = "hsl(93, 100%, 69%)"
      const sunpillar4 = "hsl(176, 100%, 76%)"
      const sunpillar5 = "hsl(228, 100%, 74%)"
      const sunpillar6 = "hsl(283, 100%, 73%)"
      
      return {
        backgroundImage: `
          url('/img/grain.webp'),
          repeating-linear-gradient(0deg,
            ${sunpillar1} calc(${space}% * 1),
            ${sunpillar2} calc(${space}% * 2),
            ${sunpillar3} calc(${space}% * 3),
            ${sunpillar4} calc(${space}% * 4),
            ${sunpillar5} calc(${space}% * 5),
            ${sunpillar6} calc(${space}% * 6),
            ${sunpillar1} calc(${space}% * 7)
          ),
          repeating-linear-gradient(133deg,
            #0e152e 0%,
            hsl(180, 10%, 60%) 3.8%,
            hsl(180, 29%, 66%) 4.5%,
            hsl(180, 10%, 60%) 5.2%,
            #0e152e 10%,
            #0e152e 12%
          ),
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsla(0, 0%, 0%, 0.1) 12%,
            hsla(0, 0%, 0%, 0.15) 20%,
            hsla(0, 0%, 0%, 0.25) 120%
          )
        `,
        backgroundSize: "500px 100%, 200% 700%, 300% 100%, 200% 100%",
        backgroundPosition: `center, 0% ${bg.y}%, ${bg.x}% ${bg.y}%, ${bg.x}% ${bg.y}%`,
        backgroundBlendMode: "screen, hue, hard-light",
        filter: "brightness(0.8) contrast(2.95) saturate(0.65)",
      }

    case "ultra":
      // Ultra rare with foil texture + diagonal gradients (like card 105/166 - keep what was working!)
      return {
        backgroundImage: `
          url('/img/illusion.png'),
          repeating-linear-gradient(0deg,
            hsl(2, 100%, 73%) calc(5% * 1),
            hsl(53, 100%, 69%) calc(5% * 2),
            hsl(93, 100%, 69%) calc(5% * 3),
            hsl(176, 100%, 76%) calc(5% * 4),
            hsl(228, 100%, 74%) calc(5% * 5),
            hsl(283, 100%, 73%) calc(5% * 6),
            hsl(2, 100%, 73%) calc(5% * 7)
          ),
          repeating-linear-gradient(133deg,
            #0e152e 0%,
            hsl(180, 10%, 60%) 3.8%,
            hsl(180, 29%, 66%) 4.5%,
            hsl(180, 10%, 60%) 5.2%,
            #0e152e 10%,
            #0e152e 12%
          )
        `,
        backgroundSize: "33%, 200% 700%, 300% 100%",
        backgroundPosition: `center, 0% ${bg.y}%, calc(${bg.x}% + ${bg.y}% * 0.2) ${bg.y}%`,
        backgroundBlendMode: "soft-light, hue, hard-light",
      }

    case "rainbow":
      // Rainbow with glitter - multiple layers with proper blend modes
      const rainbowColors = [
        "hsl(0, 57%, 37%)",
        "hsl(40, 53%, 39%)",
        "hsl(90, 60%, 35%)",
        "hsl(180, 60%, 35%)",
        "hsl(210, 57%, 39%)",
        "hsl(280, 55%, 31%)",
      ]
      return {
        backgroundImage: `
          linear-gradient(-45deg, ${rainbowColors[0]}, ${rainbowColors[3]}),
          url('/img/glitter.png'),
          linear-gradient(-30deg,
            ${rainbowColors.join(", ")},
            ${rainbowColors.join(", ")},
            ${rainbowColors[0]}
          )
        `,
        backgroundSize: "200% 200%, 25% 25%, 400% 400%",
        backgroundPosition: `${25 + 50 * pointerFromLeft}% ${25 + 50 * pointerFromTop}%, center, ${25 + pointer.x / 2}% ${25 + pointer.y / 2}%`,
        backgroundBlendMode: "luminosity, soft-light",
      }

    case "secret":
      // Gold secret rare with geometric texture + glitter
      return {
        backgroundImage: `
          url('/img/geometric.png'),
          url('/img/glitter.png'),
          url('/img/glitter.png'),
          conic-gradient(
            hsl(176, 100%, 76%),
            hsl(228, 100%, 74%),
            hsl(283, 100%, 73%),
            hsl(2, 100%, 73%),
            hsl(176, 100%, 76%)
          ),
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsla(150, 0%, 0%, 0.98) 10%,
            hsla(0, 0%, 95%, 0.15) 90%
          )
        `,
        backgroundSize: "33%, 25% 25%, 25% 25%, cover, cover",
        backgroundPosition: "center, 45% 45%, 55% 55%, center, center",
        backgroundBlendMode: "hard-light, soft-light, hard-light, overlay",
      }

    default:
      return {}
  }
}

// Get glare styles based on rarity
function getGlareStyle(
  rarity: "holo" | "ultra" | "secret" | "rainbow" | "trainer",
  pointer: { x: number; y: number },
  pointerFromCenter: number
): React.CSSProperties {
  switch (rarity) {
    case "holo":
      // Pokemon V glare
      return {
        backgroundImage: `
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsl(0, 0%, 100%) 0%,
            hsla(210, 3%, 54%, 0.33) 45%,
            hsla(0, 0%, 20%, 0.9) 130%
          )
        `,
        mixBlendMode: "hard-light",
        filter: "brightness(0.9) contrast(1.75)",
      }

    case "trainer":
      // Trainer cards have softer, brighter glare with soft-light blend
      return {
        backgroundImage: `
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsla(0, 0%, 100%, 1) 10%,
            hsla(0, 0%, 100%, 0.6) 35%,
            hsla(180, 11%, 35%, 1) 60%
          )
        `,
        mixBlendMode: "soft-light",
      }

    case "secret":
      return {
        backgroundImage: `
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsla(45, 8%, 80%, 0.3) 0%,
            hsl(22, 15%, 12%) 180%
          )
        `,
        mixBlendMode: "hard-light",
        filter: "brightness(1.3) contrast(1.5)",
      }

    case "rainbow":
      return {
        backgroundImage: `
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsl(0, 0%, 80%),
            hsla(187, 10%, 85%, 0.25) 30%,
            hsl(197, 6%, 25%) 120%
          )
        `,
        mixBlendMode: "hard-light",
        filter: "brightness(0.9) contrast(1.75)",
        opacity: pointerFromCenter * 0.9,
      }

    case "ultra":
      return {
        backgroundImage: `
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsla(0, 0%, 100%, 0.8) 10%,
            hsla(0, 0%, 100%, 0.65) 20%,
            hsla(0, 0%, 0%, 0.5) 90%
          )
        `,
        mixBlendMode: "overlay",
      }

    default:
      return {
        backgroundImage: `
          radial-gradient(
            farthest-corner circle at ${pointer.x}% ${pointer.y}%,
            hsla(0, 0%, 100%, 0.8) 10%,
            hsla(0, 0%, 100%, 0.65) 20%,
            hsla(0, 0%, 0%, 0.5) 90%
          )
        `,
        mixBlendMode: "overlay",
      }
  }
}

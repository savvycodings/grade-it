import { NextRequest } from "next/server"

// Simple in-memory rate limiter (for production, use Redis)
const requestCounts = new Map<string, { count: number; resetTime: number }>()

export function rateLimit(
  identifier: string,
  maxRequests: number = 10,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): { success: boolean; remaining: number; resetTime: number } {
  const now = Date.now()
  const key = identifier
  const record = requestCounts.get(key)

  if (!record || now > record.resetTime) {
    // New window or expired window
    requestCounts.set(key, {
      count: 1,
      resetTime: now + windowMs
    })
    return {
      success: true,
      remaining: maxRequests - 1,
      resetTime: now + windowMs
    }
  }

  if (record.count >= maxRequests) {
    return {
      success: false,
      remaining: 0,
      resetTime: record.resetTime
    }
  }

  record.count++
  return {
    success: true,
    remaining: maxRequests - record.count,
    resetTime: record.resetTime
  }
}

export function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const realIP = request.headers.get("x-real-ip")
  
  if (forwarded) {
    return forwarded.split(",")[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  return "unknown"
}

// Data update protection - prevent frequent updates
const lastUpdateTimes = new Map<string, number>()

export function canUpdateData(
  key: string,
  minIntervalMs: number = 24 * 60 * 60 * 1000 // 24 hours
): { canUpdate: boolean; nextUpdate: number } {
  const now = Date.now()
  const lastUpdate = lastUpdateTimes.get(key) || 0
  const nextUpdate = lastUpdate + minIntervalMs
  
  if (now >= nextUpdate) {
    lastUpdateTimes.set(key, now)
    return { canUpdate: true, nextUpdate: now + minIntervalMs }
  }
  
  return { canUpdate: false, nextUpdate }
}

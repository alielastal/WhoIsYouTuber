import { z } from 'zod'

// YouTube Channel URL/ID validation
export const channelInputSchema = z.string().min(1, 'يجب إدخال اسم القناة أو رابطها')

// Extract YouTube Channel ID from various formats
export function extractChannelId(input: string): string | null {
  const trimmed = input.trim()

  // Pattern 1: Full URL with channel ID - https://www.youtube.com/channel/UCxxxxxx
  const channelIdPattern = /(?:https?:\/\/)?(?:www\.)?youtube\.com\/channel\/([a-zA-Z0-9_-]+)/
  let match = trimmed.match(channelIdPattern)
  if (match) return match[1]

  // Pattern 2: Custom URL - https://www.youtube.com/@username
  const customUrlPattern = /(?:https?:\/\/)?(?:www\.)?youtube\.com\/@([a-zA-Z0-9_-]+)/
  match = trimmed.match(customUrlPattern)
  if (match) return `@${match[1]}`

  // Pattern 3: Custom URL - https://www.youtube.com/c/username
  const cUrlPattern = /(?:https?:\/\/)?(?:www\.)?youtube\.com\/c\/([a-zA-Z0-9_-]+)/
  match = trimmed.match(cUrlPattern)
  if (match) return match[1]

  // Pattern 4: User URL - https://www.youtube.com/user/username
  const userPattern = /(?:https?:\/\/)?(?:www\.)?youtube\.com\/user\/([a-zA-Z0-9_-]+)/
  match = trimmed.match(userPattern)
  if (match) return match[1]

  // Pattern 5: Just the handle with @ - @username
  if (trimmed.startsWith('@')) return trimmed

  // Pattern 6: Just the username/ID
  if (/^[a-zA-Z0-9_-]+$/.test(trimmed)) return trimmed

  return null
}

// Validate and sanitize channel input
export function validateChannelInput(input: string): {
  success: boolean
  channelId?: string
  error?: string
} {
  try {
    channelInputSchema.parse(input)

    const channelId = extractChannelId(input)

    if (!channelId) {
      return {
        success: false,
        error: 'صيغة رابط القناة غير صحيحة'
      }
    }

    return {
      success: true,
      channelId
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues[0]?.message || 'خطأ في التحقق من المدخلات'
      }
    }

    return {
      success: false,
      error: 'خطأ غير متوقع'
    }
  }
}

// API Response validation
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  message: z.string().optional(),
})

// Validate environment variables
export function validateEnv() {
  const requiredEnvVars = [
    'DATABASE_URL',
    'YOUTUBE_API_KEY',
    'OPENAI_API_KEY',
  ]

  const missing = requiredEnvVars.filter(key => !process.env[key])

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}

// Sanitize text input (remove harmful characters)
export function sanitizeText(text: string): string {
  return text
    .trim()
    .replace(/[<>]/g, '') // Remove < and >
    .slice(0, 5000) // Limit length
}

// Validate date range
export function isDateExpired(date: Date): boolean {
  return new Date() > date
}

// Generate cache key
export function generateCacheKey(prefix: string, ...parts: string[]): string {
  return `${prefix}:${parts.join(':')}`
}

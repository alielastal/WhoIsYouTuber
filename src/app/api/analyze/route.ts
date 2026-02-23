import { NextRequest, NextResponse } from 'next/server'
import { analyzeChannel } from '@/lib/services/channelAnalyzer'
import { validateChannelInput } from '@/lib/utils/validation'
import type { APIResponse, AnalysisResult } from '@/types'

// Rate limiting (simple in-memory for MVP)
const rateLimitMap = new Map<string, number[]>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  const maxRequests = 5 // 5 requests per minute

  const requests = rateLimitMap.get(ip) || []
  const recentRequests = requests.filter(time => now - time < windowMs)

  if (recentRequests.length >= maxRequests) {
    return false
  }

  recentRequests.push(now)
  rateLimitMap.set(ip, recentRequests)

  return true
}

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : 'unknown'
  return ip.trim()
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIP = getClientIP(request)

    // Check rate limit
    if (!checkRateLimit(clientIP)) {
      return NextResponse.json<APIResponse<null>>(
        {
          success: false,
          error: 'تم تجاوز الحد المسموح من الطلبات. يرجى المحاولة بعد دقيقة.',
        },
        { status: 429 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { channelInput } = body

    // Validate input
    const validation = validateChannelInput(channelInput)

    if (!validation.success) {
      return NextResponse.json<APIResponse<null>>(
        {
          success: false,
          error: validation.error || 'مدخلات غير صحيحة',
        },
        { status: 400 }
      )
    }

    console.log('🎯 تحليل القناة:', validation.channelId)

    // Analyze channel
    const result: AnalysisResult = await analyzeChannel(validation.channelId!)

    // Return success response
    return NextResponse.json<APIResponse<AnalysisResult>>(
      {
        success: true,
        data: result,
        message: 'تم التحليل بنجاح',
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('❌ خطأ في API:', error)

    // Handle specific errors
    if (error.message?.includes('لم يتم العثور')) {
      return NextResponse.json<APIResponse<null>>(
        {
          success: false,
          error: 'لم يتم العثور على القناة. تأكد من الرابط أو اسم القناة.',
        },
        { status: 404 }
      )
    }

    if (error.message?.includes('quota') || error.message?.includes('Quota')) {
      return NextResponse.json<APIResponse<null>>(
        {
          success: false,
          error: 'تم تجاوز حد استخدام YouTube API. يرجى المحاولة لاحقاً.',
        },
        { status: 503 }
      )
    }

    // Generic error
    return NextResponse.json<APIResponse<null>>(
      {
        success: false,
        error: error.message || 'حدث خطأ أثناء التحليل. يرجى المحاولة مرة أخرى.',
      },
      { status: 500 }
    )
  }
}

// Handle GET requests (return method not allowed)
export async function GET() {
  return NextResponse.json<APIResponse<null>>(
    {
      success: false,
      error: 'Method not allowed. Use POST request.',
    },
    { status: 405 }
  )
}

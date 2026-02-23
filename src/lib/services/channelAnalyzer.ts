import prisma from '@/lib/prisma'
import { collectChannelData, getCachedChannelData, prepareTextForAnalysis } from './dataCollector'
import { extractKeywords, classifyChannel, analyzeSentiment, generatePersonalityReport, extractPersonalityTraits } from '@/lib/api/openai'
import type { AnalysisResult } from '@/types'

/**
 * Main function to analyze a YouTube channel
 */
export async function analyzeChannel(channelInput: string): Promise<AnalysisResult> {
  console.log('🚀 بدء تحليل القناة:', channelInput)

  try {
    // Step 1: Check if we have a cached analysis
    console.log('📦 التحقق من وجود تحليل محفوظ...')

    // First, get channel info to get the actual channel ID
    const { getChannelInfo } = await import('@/lib/api/youtube')
    const channelInfo = await getChannelInfo(channelInput)

    if (!channelInfo) {
      throw new Error('لم يتم العثور على القناة')
    }

    const cached = await getCachedChannelData(channelInfo.id)

    if (cached?.analysis) {
      console.log('✅ تم العثور على تحليل محفوظ صالح')

      return {
        channelInfo: {
          id: cached.channel.youtubeId,
          title: cached.channel.title,
          description: cached.channel.description,
          customUrl: cached.channel.customUrl,
          subscriberCount: cached.channel.subscriberCount,
          videoCount: cached.channel.videoCount,
          viewCount: cached.channel.viewCount ? Number(cached.channel.viewCount) : null,
          thumbnailUrl: cached.channel.thumbnailUrl,
          publishedAt: cached.channel.publishedAt,
        },
        analysis: {
          topicCategory: cached.analysis.topicCategory as any,
          youtuberStyle: cached.analysis.youtuberStyle as any,
          sentimentScore: cached.analysis.sentimentScore,
          sentimentLabel: cached.analysis.sentimentLabel as any,
          personalityTraits: cached.analysis.personalityTraits as any,
          mainTopics: cached.analysis.mainTopics as string[],
          targetAudience: cached.analysis.targetAudience,
          fullReport: cached.analysis.fullReport,
          videosAnalyzed: cached.analysis.videosAnalyzed,
          commentsAnalyzed: cached.analysis.commentsAnalyzed,
        },
      }
    }

    // Step 2: Collect fresh data from YouTube
    console.log('📥 جمع البيانات من YouTube...')
    const { channel, videos, comments } = await collectChannelData(channelInput)

    // Step 3: Prepare text for analysis
    console.log('📝 تحضير النصوص للتحليل...')
    const textData = prepareTextForAnalysis({ channel, videos, comments })

    // Step 4: Extract keywords and topics
    console.log('🔑 استخراج الكلمات المفتاحية والمواضيع...')
    const { keywords, topics } = await extractKeywords([
      ...textData.videoTexts.slice(0, 20),
      textData.channelDescription,
    ])

    // Step 5: Classify channel
    console.log('📊 تصنيف القناة...')
    const classification = await classifyChannel(
      textData.channelTitle,
      textData.channelDescription,
      textData.videoTitles,
      keywords
    )

    // Step 6: Analyze sentiment from comments
    console.log('😊 تحليل المشاعر...')
    const sentiment = await analyzeSentiment(textData.commentTexts)

    // Step 7: Extract personality traits
    console.log('🧠 استخراج سمات الشخصية...')
    const personalityTraits = await extractPersonalityTraits({
      title: textData.channelTitle,
      description: textData.channelDescription,
      videoTitles: textData.videoTitles,
      style: classification.style,
    })

    // Step 8: Generate comprehensive report
    console.log('📄 إنشاء التقرير الشامل...')
    const fullReport = await generatePersonalityReport({
      channelTitle: textData.channelTitle,
      channelDescription: textData.channelDescription,
      category: classification.category,
      style: classification.style,
      keywords,
      topics,
      sentimentLabel: sentiment.label,
      sentimentScore: sentiment.score,
      videosAnalyzed: videos.length,
      commentsAnalyzed: comments.length,
    })

    // Step 9: Determine target audience (extract from report or generate)
    const targetAudience = extractTargetAudience(fullReport, classification.category, topics)

    // Step 10: Save analysis to database
    console.log('💾 حفظ التحليل في قاعدة البيانات...')
    const analysis = await prisma.analysis.create({
      data: {
        channelId: channel.id,
        topicCategory: classification.category,
        youtuberStyle: classification.style,
        sentimentScore: sentiment.score,
        sentimentLabel: sentiment.label,
        personalityTraits: personalityTraits as any,
        mainTopics: topics,
        targetAudience,
        fullReport,
        videosAnalyzed: videos.length,
        commentsAnalyzed: comments.length,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    })

    console.log('✅ تم الانتهاء من التحليل بنجاح!')

    return {
      channelInfo: {
        id: channel.youtubeId,
        title: channel.title,
        description: channel.description,
        customUrl: channel.customUrl,
        subscriberCount: channel.subscriberCount,
        videoCount: channel.videoCount,
        viewCount: channel.viewCount ? Number(channel.viewCount) : null,
        thumbnailUrl: channel.thumbnailUrl,
        publishedAt: channel.publishedAt,
      },
      analysis: {
        topicCategory: classification.category as any,
        youtuberStyle: classification.style as any,
        sentimentScore: sentiment.score,
        sentimentLabel: sentiment.label as any,
        personalityTraits,
        mainTopics: topics,
        targetAudience,
        fullReport,
        videosAnalyzed: videos.length,
        commentsAnalyzed: comments.length,
      },
    }
  } catch (error) {
    console.error('❌ خطأ في تحليل القناة:', error)
    throw error
  }
}

/**
 * Extract target audience from report or generate based on category and topics
 */
function extractTargetAudience(report: string, category: string, topics: string[]): string {
  // Try to extract from report
  const audienceMatch = report.match(/الجمهور المستهدف[:\s]+(.*?)(?:\n\n|$)/s)

  if (audienceMatch && audienceMatch[1]) {
    return audienceMatch[1].trim()
  }

  // Generate based on category and topics
  const categoryAudience: Record<string, string> = {
    Tech: 'المهتمين بالتقنية والتكنولوجيا',
    Entertainment: 'المشاهدين الباحثين عن الترفيه والمتعة',
    Educational: 'الراغبين في التعلم واكتساب المعرفة',
    Lifestyle: 'المهتمين بأسلوب الحياة والتطوير الذاتي',
  }

  return categoryAudience[category] || 'جمهور عام متنوع'
}

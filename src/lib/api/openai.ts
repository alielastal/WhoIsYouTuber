import OpenAI from 'openai'
import type {
  KeywordExtractionResult,
  TopicClassificationResult,
  SentimentAnalysisResult,
} from '@/types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

/**
 * Extract keywords and topics from text using GPT-3.5
 */
export async function extractKeywords(texts: string[]): Promise<KeywordExtractionResult> {
  try {
    const combinedText = texts.join('\n\n').slice(0, 8000) // Limit text length

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an expert content analyzer. Extract keywords and topics from YouTube video titles and descriptions. Return ONLY a valid JSON object with two arrays: "keywords" (important keywords) and "topics" (main topics discussed).`
        },
        {
          role: 'user',
          content: `Extract keywords and topics from these YouTube video titles and descriptions:\n\n${combinedText}\n\nReturn JSON format: {"keywords": ["keyword1", "keyword2", ...], "topics": ["topic1", "topic2", ...]}`
        }
      ],
      temperature: 0.3,
      max_tokens: 500,
    })

    const content = response.choices[0]?.message?.content || '{}'
    const parsed = JSON.parse(content)

    return {
      keywords: parsed.keywords || [],
      topics: parsed.topics || [],
    }
  } catch (error) {
    console.error('Error extracting keywords:', error)
    return { keywords: [], topics: [] }
  }
}

/**
 * Classify channel topic and style using GPT-3.5
 */
export async function classifyChannel(
  channelTitle: string,
  channelDescription: string,
  videoTitles: string[],
  keywords: string[]
): Promise<TopicClassificationResult> {
  try {
    const videoSample = videoTitles.slice(0, 10).join('\n')

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a YouTube channel classifier. Classify channels into:
Categories: Tech, Entertainment, Educational, Lifestyle
Styles: Funny, Serious, Motivational, Educational

Return ONLY a valid JSON object: {"category": "...", "style": "...", "confidence": 0.0-1.0}`
        },
        {
          role: 'user',
          content: `Classify this YouTube channel:

Channel: ${channelTitle}
Description: ${channelDescription}

Recent Videos:
${videoSample}

Keywords: ${keywords.join(', ')}

Return JSON format: {"category": "Tech|Entertainment|Educational|Lifestyle", "style": "Funny|Serious|Motivational|Educational", "confidence": 0.85}`
        }
      ],
      temperature: 0.2,
      max_tokens: 150,
    })

    const content = response.choices[0]?.message?.content || '{}'
    const parsed = JSON.parse(content)

    return {
      category: parsed.category || 'Entertainment',
      style: parsed.style || 'Serious',
      confidence: parsed.confidence || 0.5,
    }
  } catch (error) {
    console.error('Error classifying channel:', error)
    return {
      category: 'Entertainment',
      style: 'Serious',
      confidence: 0.5,
    }
  }
}

/**
 * Analyze sentiment from comments using GPT-3.5
 */
export async function analyzeSentiment(comments: string[]): Promise<SentimentAnalysisResult> {
  try {
    const sampleComments = comments.slice(0, 50).join('\n')

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a sentiment analyzer. Analyze the overall sentiment of YouTube comments.
Return ONLY a valid JSON object: {"score": -1.0 to 1.0, "label": "Positive|Negative|Neutral", "breakdown": {"positive": 0-100, "negative": 0-100, "neutral": 0-100}}`
        },
        {
          role: 'user',
          content: `Analyze sentiment of these YouTube comments:\n\n${sampleComments}\n\nReturn JSON format: {"score": 0.7, "label": "Positive", "breakdown": {"positive": 70, "negative": 10, "neutral": 20}}`
        }
      ],
      temperature: 0.2,
      max_tokens: 200,
    })

    const content = response.choices[0]?.message?.content || '{}'
    const parsed = JSON.parse(content)

    return {
      score: parsed.score || 0,
      label: parsed.label || 'Neutral',
      breakdown: parsed.breakdown || { positive: 33, negative: 33, neutral: 34 },
    }
  } catch (error) {
    console.error('Error analyzing sentiment:', error)
    return {
      score: 0,
      label: 'Neutral',
      breakdown: { positive: 33, negative: 33, neutral: 34 },
    }
  }
}

/**
 * Generate comprehensive personality report using GPT-4
 */
export async function generatePersonalityReport(data: {
  channelTitle: string
  channelDescription: string
  category: string
  style: string
  keywords: string[]
  topics: string[]
  sentimentLabel: string
  sentimentScore: number
  videosAnalyzed: number
  commentsAnalyzed: number
}): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: `أنت محلل خبير لقنوات اليوتيوب. قم بإنشاء تقرير شامل عن شخصية اليوتيوبر باللغة العربية الفصحى.
التقرير يجب أن يكون:
- مفصل وشامل (300-500 كلمة)
- مكتوب بلغة عربية احترافية
- يتضمن تحليل عميق للشخصية والمحتوى
- يحدد الجمهور المستهدف
- يذكر نقاط القوة والتميز`
        },
        {
          role: 'user',
          content: `اكتب تقريراً شاملاً عن شخصية هذا اليوتيوبر:

**معلومات القناة:**
- الاسم: ${data.channelTitle}
- الوصف: ${data.channelDescription}
- التصنيف: ${data.category}
- الأسلوب: ${data.style}

**تحليل المحتوى:**
- المواضيع الرئيسية: ${data.topics.join('، ')}
- الكلمات المفتاحية: ${data.keywords.slice(0, 10).join('، ')}

**تحليل التفاعل:**
- تحليل المشاعر: ${data.sentimentLabel} (${data.sentimentScore.toFixed(2)})
- عدد الفيديوهات المحللة: ${data.videosAnalyzed}
- عدد التعليقات المحللة: ${data.commentsAnalyzed}

اكتب تقريراً مفصلاً يشمل:
1. نظرة عامة على القناة والمحتوى
2. تحليل شخصية اليوتيوبر (هل هو منفتح؟ فكاهي؟ جاد؟ محفز؟)
3. المواضيع التي يركز عليها
4. طريقة تفاعله مع الجمهور
5. الجمهور المستهدف المثالي
6. نقاط القوة والتميز`
        }
      ],
      temperature: 0.7,
      max_tokens: 1500,
    })

    return response.choices[0]?.message?.content || 'فشل في إنشاء التقرير'
  } catch (error) {
    console.error('Error generating personality report:', error)
    return `تقرير تحليل قناة ${data.channelTitle}

نظرة عامة: هذه قناة ${data.category} بأسلوب ${data.style}.

المحتوى: تركز القناة على مواضيع مثل ${data.topics.join('، ')}.

التفاعل: القناة تحظى بتفاعل ${data.sentimentLabel} من المتابعين.

الجمهور المستهدف: يناسب هذا المحتوى المهتمين بـ ${data.topics[0] || 'المواضيع المتنوعة'}.`
  }
}

/**
 * Extract personality traits from content
 */
export async function extractPersonalityTraits(
  channelData: {
    title: string
    description: string
    videoTitles: string[]
    style: string
  }
): Promise<{ outgoing: number; humor: number; professionalism: number; enthusiasm: number; authenticity: number }> {
  try {
    const videoSample = channelData.videoTitles.slice(0, 15).join('\n')

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a personality trait analyzer. Rate the YouTuber's personality traits from 0.0 to 1.0.
Return ONLY valid JSON: {"outgoing": 0.8, "humor": 0.7, "professionalism": 0.9, "enthusiasm": 0.85, "authenticity": 0.75}`
        },
        {
          role: 'user',
          content: `Analyze personality traits for this channel:

Channel: ${channelData.title}
Description: ${channelData.description}
Style: ${channelData.style}

Recent Videos:
${videoSample}

Rate these traits (0.0-1.0):
- outgoing (منفتح): How outgoing/extroverted
- humor (فكاهي): How humorous
- professionalism (احترافي): How professional
- enthusiasm (متحمس): How enthusiastic
- authenticity (أصيل): How authentic

Return JSON: {"outgoing": 0.0-1.0, "humor": 0.0-1.0, "professionalism": 0.0-1.0, "enthusiasm": 0.0-1.0, "authenticity": 0.0-1.0}`
        }
      ],
      temperature: 0.3,
      max_tokens: 150,
    })

    const content = response.choices[0]?.message?.content || '{}'
    const parsed = JSON.parse(content)

    return {
      outgoing: Math.min(Math.max(parsed.outgoing || 0.5, 0), 1),
      humor: Math.min(Math.max(parsed.humor || 0.5, 0), 1),
      professionalism: Math.min(Math.max(parsed.professionalism || 0.5, 0), 1),
      enthusiasm: Math.min(Math.max(parsed.enthusiasm || 0.5, 0), 1),
      authenticity: Math.min(Math.max(parsed.authenticity || 0.5, 0), 1),
    }
  } catch (error) {
    console.error('Error extracting personality traits:', error)
    return {
      outgoing: 0.5,
      humor: 0.5,
      professionalism: 0.5,
      enthusiasm: 0.5,
      authenticity: 0.5,
    }
  }
}

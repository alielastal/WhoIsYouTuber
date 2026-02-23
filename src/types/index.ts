// YouTube API Types
export interface YouTubeChannel {
  id: string
  title: string
  description: string | null
  customUrl: string | null
  subscriberCount: number | null
  videoCount: number | null
  viewCount: number | null
  thumbnailUrl: string | null
  publishedAt: Date | null
}

export interface YouTubeVideo {
  id: string
  channelId: string
  title: string
  description: string | null
  publishedAt: Date
  viewCount: number | null
  likeCount: number | null
  commentCount: number | null
  thumbnailUrl: string | null
}

export interface YouTubeComment {
  id: string
  videoId: string
  channelId: string
  text: string
  authorName: string
  likeCount: number | null
  publishedAt: Date
}

// Analysis Types
export type TopicCategory = 'Tech' | 'Entertainment' | 'Educational' | 'Lifestyle'
export type YouTuberStyle = 'Funny' | 'Serious' | 'Motivational' | 'Educational'
export type SentimentLabel = 'Positive' | 'Negative' | 'Neutral'

export interface PersonalityTraits {
  outgoing: number // 0-1
  humor: number // 0-1
  professionalism: number // 0-1
  enthusiasm: number // 0-1
  authenticity: number // 0-1
}

export interface AnalysisResult {
  channelInfo: YouTubeChannel
  analysis: {
    topicCategory: TopicCategory
    youtuberStyle: YouTuberStyle
    sentimentScore: number // -1.0 to 1.0
    sentimentLabel: SentimentLabel
    personalityTraits: PersonalityTraits
    mainTopics: string[]
    targetAudience: string
    fullReport: string
    videosAnalyzed: number
    commentsAnalyzed: number
  }
}

// API Response Types
export interface APIResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Cache Types
export interface CacheEntry<T> {
  data: T
  expiresAt: Date
}

// YouTube API Raw Response Types (from Google API)
export interface YouTubeAPIChannelResponse {
  items: Array<{
    id: string
    snippet: {
      title: string
      description: string
      customUrl?: string
      publishedAt: string
      thumbnails: {
        default?: { url: string }
        medium?: { url: string }
        high?: { url: string }
      }
    }
    statistics: {
      subscriberCount?: string
      videoCount?: string
      viewCount?: string
    }
  }>
}

export interface YouTubeAPIVideoResponse {
  items: Array<{
    id: string
    snippet: {
      title: string
      description: string
      publishedAt: string
      channelId: string
      thumbnails: {
        default?: { url: string }
        medium?: { url: string }
        high?: { url: string }
      }
    }
    statistics: {
      viewCount?: string
      likeCount?: string
      commentCount?: string
    }
  }>
}

export interface YouTubeAPICommentResponse {
  items: Array<{
    id: string
    snippet: {
      topLevelComment: {
        id: string
        snippet: {
          textDisplay: string
          authorDisplayName: string
          authorChannelId?: {
            value: string
          }
          likeCount: number
          publishedAt: string
        }
      }
    }
  }>
}

// OpenAI Types
export interface OpenAIAnalysisRequest {
  prompt: string
  temperature?: number
  maxTokens?: number
}

export interface KeywordExtractionResult {
  keywords: string[]
  topics: string[]
}

export interface TopicClassificationResult {
  category: TopicCategory
  style: YouTuberStyle
  confidence: number
}

export interface SentimentAnalysisResult {
  score: number
  label: SentimentLabel
  breakdown: {
    positive: number
    negative: number
    neutral: number
  }
}

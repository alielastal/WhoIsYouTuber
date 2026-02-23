import axios from 'axios'
import type {
  YouTubeChannel,
  YouTubeVideo,
  YouTubeComment,
  YouTubeAPIChannelResponse,
  YouTubeAPIVideoResponse,
  YouTubeAPICommentResponse,
} from '@/types'

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3'
const API_KEY = process.env.YOUTUBE_API_KEY

if (!API_KEY) {
  console.warn('⚠️  YOUTUBE_API_KEY is not set')
}

/**
 * Get channel information by ID or handle
 */
export async function getChannelInfo(channelInput: string): Promise<YouTubeChannel | null> {
  try {
    let channelData

    // Check if input is a handle (@username) or custom URL
    if (channelInput.startsWith('@') || !channelInput.startsWith('UC')) {
      const handle = channelInput.startsWith('@') ? channelInput : `@${channelInput}`

      // First, search for the channel by handle
      const searchResponse = await axios.get<{ items: Array<{ id: { channelId: string } }> }>(
        `${YOUTUBE_API_BASE}/search`,
        {
          params: {
            part: 'snippet',
            q: handle,
            type: 'channel',
            maxResults: 1,
            key: API_KEY,
          },
        }
      )

      if (searchResponse.data.items.length === 0) {
        console.error('Channel not found:', handle)
        return null
      }

      const channelId = searchResponse.data.items[0].id.channelId

      // Now get full channel info
      const channelResponse = await axios.get<YouTubeAPIChannelResponse>(
        `${YOUTUBE_API_BASE}/channels`,
        {
          params: {
            part: 'snippet,statistics',
            id: channelId,
            key: API_KEY,
          },
        }
      )

      channelData = channelResponse.data.items[0]
    } else {
      // Direct channel ID
      const response = await axios.get<YouTubeAPIChannelResponse>(
        `${YOUTUBE_API_BASE}/channels`,
        {
          params: {
            part: 'snippet,statistics',
            id: channelInput,
            key: API_KEY,
          },
        }
      )

      channelData = response.data.items[0]
    }

    if (!channelData) {
      return null
    }

    return {
      id: channelData.id,
      title: channelData.snippet.title,
      description: channelData.snippet.description || null,
      customUrl: channelData.snippet.customUrl || null,
      subscriberCount: channelData.statistics.subscriberCount
        ? parseInt(channelData.statistics.subscriberCount)
        : null,
      videoCount: channelData.statistics.videoCount
        ? parseInt(channelData.statistics.videoCount)
        : null,
      viewCount: channelData.statistics.viewCount
        ? parseInt(channelData.statistics.viewCount)
        : null,
      thumbnailUrl: channelData.snippet.thumbnails.high?.url || null,
      publishedAt: new Date(channelData.snippet.publishedAt),
    }
  } catch (error) {
    console.error('Error fetching channel info:', error)
    throw new Error('فشل في جلب معلومات القناة')
  }
}

/**
 * Get channel videos (limited to maxResults for quota management)
 */
export async function getChannelVideos(
  channelId: string,
  maxResults: number = 30
): Promise<YouTubeVideo[]> {
  try {
    // Get video IDs from channel
    const searchResponse = await axios.get<{ items: Array<{ id: { videoId: string } }> }>(
      `${YOUTUBE_API_BASE}/search`,
      {
        params: {
          part: 'id',
          channelId,
          type: 'video',
          order: 'date',
          maxResults,
          key: API_KEY,
        },
      }
    )

    const videoIds = searchResponse.data.items
      .map(item => item.id.videoId)
      .join(',')

    if (!videoIds) {
      return []
    }

    // Get detailed video info
    const videosResponse = await axios.get<YouTubeAPIVideoResponse>(
      `${YOUTUBE_API_BASE}/videos`,
      {
        params: {
          part: 'snippet,statistics',
          id: videoIds,
          key: API_KEY,
        },
      }
    )

    return videosResponse.data.items.map(video => ({
      id: video.id,
      channelId,
      title: video.snippet.title,
      description: video.snippet.description || null,
      publishedAt: new Date(video.snippet.publishedAt),
      viewCount: video.statistics.viewCount ? parseInt(video.statistics.viewCount) : null,
      likeCount: video.statistics.likeCount ? parseInt(video.statistics.likeCount) : null,
      commentCount: video.statistics.commentCount
        ? parseInt(video.statistics.commentCount)
        : null,
      thumbnailUrl: video.snippet.thumbnails.high?.url || null,
    }))
  } catch (error) {
    console.error('Error fetching channel videos:', error)
    throw new Error('فشل في جلب فيديوهات القناة')
  }
}

/**
 * Get comments from multiple videos (limited for quota management)
 */
export async function getVideoComments(
  videoId: string,
  maxResults: number = 20
): Promise<YouTubeComment[]> {
  try {
    const response = await axios.get<YouTubeAPICommentResponse>(
      `${YOUTUBE_API_BASE}/commentThreads`,
      {
        params: {
          part: 'snippet',
          videoId,
          maxResults,
          order: 'relevance',
          textFormat: 'plainText',
          key: API_KEY,
        },
      }
    )

    return response.data.items.map(item => {
      const comment = item.snippet.topLevelComment.snippet

      return {
        id: item.snippet.topLevelComment.id,
        videoId,
        channelId: comment.authorChannelId?.value || '',
        text: comment.textDisplay,
        authorName: comment.authorDisplayName,
        likeCount: comment.likeCount || 0,
        publishedAt: new Date(comment.publishedAt),
      }
    })
  } catch (error: any) {
    // Comments might be disabled
    if (error.response?.status === 403) {
      console.warn(`Comments disabled for video: ${videoId}`)
      return []
    }

    console.error('Error fetching comments:', error)
    return []
  }
}

/**
 * Get comments from multiple videos
 */
export async function getCommentsFromVideos(
  videos: YouTubeVideo[],
  maxCommentsPerVideo: number = 10,
  maxTotalComments: number = 200
): Promise<YouTubeComment[]> {
  const allComments: YouTubeComment[] = []

  for (const video of videos) {
    if (allComments.length >= maxTotalComments) {
      break
    }

    try {
      const comments = await getVideoComments(video.id, maxCommentsPerVideo)
      allComments.push(...comments)

      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100))
    } catch (error) {
      console.error(`Failed to get comments for video ${video.id}:`, error)
      continue
    }
  }

  return allComments.slice(0, maxTotalComments)
}

/**
 * Estimate quota usage
 * - channels.list: 1 unit
 * - search.list: 100 units
 * - videos.list: 1 unit
 * - commentThreads.list: 1 unit
 */
export function estimateQuotaUsage(
  videosCount: number = 30,
  commentsPerVideo: number = 10
): number {
  const channelInfo = 1 // channels.list
  const searchVideos = 100 // search.list
  const videoDetails = 1 // videos.list
  const comments = videosCount * 1 // commentThreads.list per video

  return channelInfo + searchVideos + videoDetails + comments
}

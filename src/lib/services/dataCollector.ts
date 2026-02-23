import prisma from '@/lib/prisma'
import { getChannelInfo, getChannelVideos, getCommentsFromVideos } from '@/lib/api/youtube'
import type { YouTubeChannel, YouTubeVideo, YouTubeComment } from '@/types'

/**
 * Collect all data from YouTube for a channel
 */
export async function collectChannelData(channelInput: string) {
  console.log('🔍 جمع بيانات القناة:', channelInput)

  // 1. Get channel information
  const channelInfo = await getChannelInfo(channelInput)

  if (!channelInfo) {
    throw new Error('لم يتم العثور على القناة')
  }

  console.log('✅ تم جلب معلومات القناة:', channelInfo.title)

  // 2. Save or update channel in database
  const channel = await prisma.channel.upsert({
    where: { youtubeId: channelInfo.id },
    create: {
      youtubeId: channelInfo.id,
      title: channelInfo.title,
      description: channelInfo.description,
      customUrl: channelInfo.customUrl,
      subscriberCount: channelInfo.subscriberCount,
      videoCount: channelInfo.videoCount,
      viewCount: channelInfo.viewCount,
      thumbnailUrl: channelInfo.thumbnailUrl,
      publishedAt: channelInfo.publishedAt,
      lastAnalyzedAt: new Date(),
    },
    update: {
      title: channelInfo.title,
      description: channelInfo.description,
      customUrl: channelInfo.customUrl,
      subscriberCount: channelInfo.subscriberCount,
      videoCount: channelInfo.videoCount,
      viewCount: channelInfo.viewCount,
      thumbnailUrl: channelInfo.thumbnailUrl,
      lastAnalyzedAt: new Date(),
    },
  })

  console.log('✅ تم حفظ القناة في قاعدة البيانات')

  // 3. Get videos (limit to 30 for MVP)
  console.log('🎥 جلب الفيديوهات...')
  const videos = await getChannelVideos(channelInfo.id, 30)
  console.log(`✅ تم جلب ${videos.length} فيديو`)

  // 4. Save videos to database
  for (const video of videos) {
    await prisma.video.upsert({
      where: { youtubeId: video.id },
      create: {
        youtubeId: video.id,
        channelId: channel.id,
        title: video.title,
        description: video.description,
        publishedAt: video.publishedAt,
        viewCount: video.viewCount,
        likeCount: video.likeCount,
        commentCount: video.commentCount,
        thumbnailUrl: video.thumbnailUrl,
      },
      update: {
        title: video.title,
        description: video.description,
        viewCount: video.viewCount,
        likeCount: video.likeCount,
        commentCount: video.commentCount,
      },
    })
  }

  console.log('✅ تم حفظ الفيديوهات في قاعدة البيانات')

  // 5. Get comments (limit to 200 total for MVP)
  console.log('💬 جلب التعليقات...')
  const comments = await getCommentsFromVideos(videos, 10, 200)
  console.log(`✅ تم جلب ${comments.length} تعليق`)

  // 6. Save comments to database
  for (const comment of comments) {
    const videoInDb = await prisma.video.findUnique({
      where: { youtubeId: comment.videoId },
    })

    if (videoInDb) {
      await prisma.comment.upsert({
        where: { id: comment.id },
        create: {
          id: comment.id,
          channelId: channel.id,
          videoId: videoInDb.id,
          text: comment.text,
          authorName: comment.authorName,
          likeCount: comment.likeCount,
          publishedAt: comment.publishedAt,
        },
        update: {
          text: comment.text,
          likeCount: comment.likeCount,
        },
      })
    }
  }

  console.log('✅ تم حفظ التعليقات في قاعدة البيانات')

  return {
    channel,
    videos,
    comments,
  }
}

/**
 * Get channel data from database (if exists and not expired)
 */
export async function getCachedChannelData(channelId: string) {
  const channel = await prisma.channel.findUnique({
    where: { youtubeId: channelId },
    include: {
      videos: {
        orderBy: { publishedAt: 'desc' },
        take: 30,
      },
      comments: {
        orderBy: { publishedAt: 'desc' },
        take: 200,
      },
      analyses: {
        where: {
          expiresAt: {
            gt: new Date(),
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  })

  if (!channel) {
    return null
  }

  // Check if we have a recent analysis (less than 7 days old)
  const recentAnalysis = channel.analyses[0]

  if (recentAnalysis) {
    console.log('✅ تم العثور على تحليل محفوظ')
    return {
      channel,
      analysis: recentAnalysis,
    }
  }

  return {
    channel,
    analysis: null,
  }
}

/**
 * Prepare text data for analysis
 */
export function prepareTextForAnalysis(data: {
  channel: any
  videos: YouTubeVideo[]
  comments: YouTubeComment[]
}) {
  // Combine video titles and descriptions
  const videoTexts = data.videos.map(v => `${v.title}\n${v.description || ''}`).filter(Boolean)

  // Get comment texts
  const commentTexts = data.comments.map(c => c.text).filter(Boolean)

  // Get channel description
  const channelDescription = data.channel.description || ''

  return {
    channelTitle: data.channel.title,
    channelDescription,
    videoTitles: data.videos.map(v => v.title),
    videoDescriptions: data.videos.map(v => v.description || ''),
    videoTexts,
    commentTexts,
    allTexts: [...videoTexts, channelDescription],
  }
}

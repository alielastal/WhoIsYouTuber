import type { AnalysisResult } from '@/types'

interface AnalysisResultsProps {
  result: AnalysisResult
}

export default function AnalysisResults({ result }: AnalysisResultsProps) {
  const { channelInfo, analysis } = result

  const getSentimentColor = (label: string) => {
    switch (label) {
      case 'Positive':
        return 'success'
      case 'Negative':
        return 'danger'
      default:
        return 'secondary'
    }
  }

  const getSentimentText = (label: string) => {
    switch (label) {
      case 'Positive':
        return 'إيجابي'
      case 'Negative':
        return 'سلبي'
      default:
        return 'محايد'
    }
  }

  const getCategoryText = (category: string) => {
    switch (category) {
      case 'Tech':
        return 'تقني'
      case 'Entertainment':
        return 'ترفيهي'
      case 'Educational':
        return 'تعليمي'
      case 'Lifestyle':
        return 'حياتي'
      default:
        return category
    }
  }

  const getStyleText = (style: string) => {
    switch (style) {
      case 'Funny':
        return 'فكاهي'
      case 'Serious':
        return 'جاد'
      case 'Motivational':
        return 'تحفيزي'
      case 'Educational':
        return 'تعليمي'
      default:
        return style
    }
  }

  return (
    <div className="mt-5 animate-fade-in">
      {/* Channel Header Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-2 text-center mb-3 mb-md-0">
              {channelInfo.thumbnailUrl && (
                <img
                  src={channelInfo.thumbnailUrl}
                  alt={channelInfo.title}
                  className="rounded-circle"
                  style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                />
              )}
            </div>
            <div className="col-md-10">
              <h3 className="h4 mb-2">{channelInfo.title}</h3>
              <p className="text-muted mb-2">{channelInfo.description?.slice(0, 150)}...</p>
              <div className="d-flex flex-wrap gap-3">
                {channelInfo.subscriberCount && (
                  <span className="badge bg-primary">
                    {channelInfo.subscriberCount.toLocaleString('ar-EG')} مشترك
                  </span>
                )}
                {channelInfo.videoCount && (
                  <span className="badge bg-secondary">
                    {channelInfo.videoCount.toLocaleString('ar-EG')} فيديو
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Classification Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">التصنيف</h5>
          <div className="row">
            <div className="col-md-6 mb-3">
              <div className="d-flex align-items-center">
                <span className="text-muted ms-2">الموضوع:</span>
                <span className="badge bg-info ms-2">{getCategoryText(analysis.topicCategory)}</span>
              </div>
            </div>
            <div className="col-md-6 mb-3">
              <div className="d-flex align-items-center">
                <span className="text-muted ms-2">الأسلوب:</span>
                <span className="badge bg-warning text-dark ms-2">{getStyleText(analysis.youtuberStyle)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sentiment Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">تحليل المشاعر</h5>
          <div className="d-flex align-items-center mb-2">
            <span className={`badge bg-${getSentimentColor(analysis.sentimentLabel)} fs-6`}>
              {getSentimentText(analysis.sentimentLabel)}
            </span>
            <span className="text-muted ms-3">
              ({(analysis.sentimentScore * 100).toFixed(0)}%)
            </span>
          </div>
          <small className="text-muted">
            بناءً على تحليل {analysis.commentsAnalyzed} تعليق
          </small>
        </div>
      </div>

      {/* Personality Traits Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">سمات الشخصية</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <div className="mb-2">منفتح</div>
              <div className="progress" style={{ height: '10px' }}>
                <div
                  className="progress-bar bg-primary"
                  style={{ width: `${analysis.personalityTraits.outgoing * 100}%` }}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-2">فكاهي</div>
              <div className="progress" style={{ height: '10px' }}>
                <div
                  className="progress-bar bg-success"
                  style={{ width: `${analysis.personalityTraits.humor * 100}%` }}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-2">احترافي</div>
              <div className="progress" style={{ height: '10px' }}>
                <div
                  className="progress-bar bg-info"
                  style={{ width: `${analysis.personalityTraits.professionalism * 100}%` }}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-2">متحمس</div>
              <div className="progress" style={{ height: '10px' }}>
                <div
                  className="progress-bar bg-warning"
                  style={{ width: `${analysis.personalityTraits.enthusiasm * 100}%` }}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-2">أصيل</div>
              <div className="progress" style={{ height: '10px' }}>
                <div
                  className="progress-bar bg-danger"
                  style={{ width: `${analysis.personalityTraits.authenticity * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Topics Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">المواضيع الرئيسية</h5>
          <div className="d-flex flex-wrap gap-2">
            {analysis.mainTopics.map((topic, index) => (
              <span key={index} className="badge bg-light text-dark border">
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Target Audience Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">الجمهور المستهدف</h5>
          <p className="mb-0">{analysis.targetAudience}</p>
        </div>
      </div>

      {/* Full Report Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">التقرير الكامل</h5>
          <div className="text-justify" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>
            {analysis.fullReport}
          </div>
        </div>
      </div>

      {/* Stats Footer */}
      <div className="text-center text-muted small mb-4">
        تم تحليل {analysis.videosAnalyzed} فيديو و {analysis.commentsAnalyzed} تعليق
      </div>
    </div>
  )
}

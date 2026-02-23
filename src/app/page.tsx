'use client'

import { useState } from 'react'
import AnalysisResults from '@/components/AnalysisResults'
import type { AnalysisResult, APIResponse } from '@/types'

export default function Home() {
  const [channelInput, setChannelInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!channelInput.trim()) {
      setError('الرجاء إدخال اسم القناة أو رابط يوتيوب')
      return
    }

    setError('')
    setIsLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ channelInput }),
      })

      const data: APIResponse<AnalysisResult> = await response.json()

      if (!data.success) {
        setError(data.error || 'حدث خطأ أثناء التحليل')
        return
      }

      setResult(data.data!)
    } catch (err: any) {
      console.error('Error:', err)
      setError('حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.')
    } finally {
      setIsLoading(false)
    }
  }

  const exampleChannels = [
    { name: '@MrBeast', url: 'https://www.youtube.com/@MrBeast' },
    { name: '@TechWithTim', url: 'https://www.youtube.com/@TechWithTim' },
    { name: '@veritasium', url: 'https://www.youtube.com/@veritasium' },
  ]

  return (
    <main className="d-flex flex-column min-vh-100">
      {/* Header */}
      <header className="py-4 px-3 border-bottom">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="h4 mb-0 fw-bold text-primary">WhoIsYouTuber.ai</h2>
            <nav className="d-none d-md-flex gap-4">
              <a href="#" className="text-decoration-none text-secondary">من نحن</a>
              <a href="#" className="text-decoration-none text-secondary">كيف يعمل</a>
              <a href="#" className="text-decoration-none text-secondary">سياسة الخصوصية</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-grow-1 py-5">
        <div className="container">
          {!result ? (
            <div className="row justify-content-center">
              <div className="col-lg-8 col-xl-7">
                <div className="text-center mb-5 fade-in">
                  <h1 className="hero-title mb-3">من هو اليوتيوبر؟</h1>
                  <p className="lead text-secondary mb-2">اكتشف شخصية قنوات اليوتيوب باستخدام الذكاء الاصطناعي</p>
                  <p className="text-muted">تحليل شامل للمحتوى، الأسلوب، والجمهور المستهدف</p>
                </div>

                <div className="search-box p-4 p-md-5 fade-in">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <input type="text" value={channelInput} onChange={(e) => { setChannelInput(e.target.value); setError(''); }} placeholder="أدخل اسم القناة أو رابط يوتيوب..." className="form-control form-control-lg text-end" disabled={isLoading} />
                    </div>

                    {error && (<div className="alert alert-danger text-center" role="alert">{error}</div>)}

                    <button type="submit" disabled={isLoading} className="btn btn-primary btn-lg w-100 py-3 fw-semibold">
                      {isLoading ? (<span className="d-flex align-items-center justify-content-center gap-2"><span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>جاري التحليل... (قد يستغرق 30-60 ثانية)</span>) : ('تحليل القناة')}
                    </button>
                  </form>

                  <div className="mt-4 text-center">
                    <p className="text-muted small mb-2">أمثلة:</p>
                    <div className="d-flex flex-wrap justify-content-center gap-2">
                      {exampleChannels.map((channel) => (<button key={channel.name} onClick={() => setChannelInput(channel.url)} className="btn btn-sm btn-outline-secondary" disabled={isLoading}>{channel.name}</button>))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="row justify-content-center">
              <div className="col-lg-10">
                <button onClick={() => { setResult(null); setChannelInput(''); }} className="btn btn-outline-primary mb-4">← تحليل قناة أخرى</button>
                <AnalysisResults result={result} />
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="py-4 border-top bg-light">
        <div className="container">
          <div className="text-center">
            <p className="text-muted small mb-2">مدعوم بـ YouTube Data API، OpenAI، و Claude AI</p>
            <p className="text-muted small mb-0">© 2024 WhoIsYouTuber.ai - جميع الحقوق محفوظة</p>
          </div>
        </div>
      </footer>
    </main>
  )
}

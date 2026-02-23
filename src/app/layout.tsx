import type { Metadata } from 'next'
import { Cairo } from 'next/font/google'
import 'bootstrap/dist/css/bootstrap.rtl.min.css'
import './globals.css'

const cairo = Cairo({
  subsets: ['arabic'],
  weight: ['300', '400', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'WhoIsYouTuber.ai - من هو اليوتيوبر؟',
  description: 'اكتشف شخصية قنوات اليوتيوب باستخدام الذكاء الاصطناعي',
  keywords: ['يوتيوب', 'تحليل قنوات', 'ذكاء اصطناعي', 'شخصية يوتيوبر'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className={cairo.className}>
        <div className="min-vh-100">
          {children}
        </div>
      </body>
    </html>
  )
}

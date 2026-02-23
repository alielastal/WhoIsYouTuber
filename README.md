<div align="center">

<img src="public/banner.svg" alt="WhoIsYouTuber.ai Banner" width="100%"/>

<br/>
<br/>

**تطبيق ويب يحلل قنوات اليوتيوب باستخدام الذكاء الاصطناعي ويقدم تقارير شاملة باللغة العربية**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-API-412991?logo=openai)](https://openai.com/)
[![Claude AI](https://img.shields.io/badge/Claude-AI-D97706?logo=anthropic)](https://anthropic.com/)
[![YouTube API](https://img.shields.io/badge/YouTube-Data_API_v3-FF0000?logo=youtube)](https://developers.google.com/youtube/v3)

</div>

---

## ما هو WhoIsYouTuber؟

WhoIsYouTuber.ai هو تطبيق ذكي يقوم بتحليل قنوات اليوتيوب وتقديم تقرير شامل عن شخصية صانع المحتوى. يكفي إدخال اسم القناة أو رابطها للحصول على:

- **تصنيف المحتوى** — تقني، ترفيهي، تعليمي، أو حياتي
- **أسلوب اليوتيوبر** — فكاهي، جاد، تحفيزي، أو تعليمي
- **تحليل المشاعر** — تحليل التعليقات لمعرفة ردود فعل الجمهور
- **سمات الشخصية** — مدى الانفتاح، الفكاهة، الاحترافية، الحماس، والأصالة
- **المواضيع الرئيسية** — أهم المواضيع التي تتناولها القناة
- **الجمهور المستهدف** — وصف تفصيلي للجمهور
- **تقرير كامل** — تقرير مفصل باللغة العربية

## التقنيات المستخدمة

| التقنية | الاستخدام |
|---------|-----------|
| **Next.js 16** | إطار العمل الأساسي (App Router) |
| **TypeScript** | لغة البرمجة |
| **Bootstrap 5** | واجهة المستخدم |
| **Prisma ORM** | إدارة قاعدة البيانات |
| **MySQL** | قاعدة البيانات |
| **YouTube Data API v3** | جلب بيانات القنوات والفيديوهات |
| **OpenAI API** | تحليل المحتوى وتوليد التقارير |
| **Claude AI API** | بديل احتياطي للتحليل |

## هيكل المشروع

```
WhoIsYouTuber/
├── src/
│   ├── app/
│   │   ├── api/analyze/     # API endpoint للتحليل
│   │   ├── page.tsx         # الصفحة الرئيسية
│   │   ├── layout.tsx       # التخطيط العام
│   │   └── globals.css      # الأنماط العامة
│   ├── components/
│   │   └── AnalysisResults  # عرض نتائج التحليل
│   ├── lib/
│   │   ├── api/             # YouTube & OpenAI API clients
│   │   ├── services/        # خدمات التحليل وجمع البيانات
│   │   ├── utils/           # أدوات مساعدة
│   │   └── prisma.ts        # Prisma client
│   └── types/               # TypeScript types
├── prisma/
│   └── schema.prisma        # مخطط قاعدة البيانات
└── public/                  # الملفات العامة
```

## التثبيت والتشغيل

### 1. استنساخ المشروع

```bash
git clone https://github.com/alielastal/WhoIsYouTuber.git
cd WhoIsYouTuber
```

### 2. تثبيت الحزم

```bash
npm install
```

### 3. إعداد المتغيرات البيئية

```bash
cp .env.example .env
```

ثم عدّل ملف `.env` وأضف مفاتيح API الخاصة بك:

```env
DATABASE_URL="mysql://username:password@localhost:3306/whoisyoutuber"
YOUTUBE_API_KEY="your_youtube_api_key"
OPENAI_API_KEY="your_openai_api_key"
ANTHROPIC_API_KEY="your_anthropic_api_key"   # اختياري
```

### 4. إعداد قاعدة البيانات

```bash
npm run db:push
```

### 5. تشغيل المشروع

```bash
npm run dev
```

افتح المتصفح على `http://localhost:3000`

## الحصول على مفاتيح API

| المفتاح | الرابط |
|---------|--------|
| YouTube Data API v3 | [Google Cloud Console](https://console.cloud.google.com/apis/library/youtube.googleapis.com) |
| OpenAI API | [OpenAI Platform](https://platform.openai.com/api-keys) |
| Anthropic API | [Anthropic Console](https://console.anthropic.com/) |

## الترخيص

هذا المشروع مرخص تحت رخصة MIT.

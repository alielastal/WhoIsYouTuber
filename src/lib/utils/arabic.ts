// Arabic text processing utilities

/**
 * Remove Arabic diacritics (Tashkeel) from text
 */
export function removeDiacritics(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670]/g, '')
}

/**
 * Normalize Arabic characters
 * - Replace different forms of Alef with standard Alef
 * - Replace different forms of Hamza
 */
export function normalizeArabic(text: string): string {
  return text
    // Normalize Alef
    .replace(/[إأآا]/g, 'ا')
    // Normalize Taa Marbuta
    .replace(/ة/g, 'ه')
    // Normalize Yaa
    .replace(/ى/g, 'ي')
}

/**
 * Clean Arabic text for analysis
 */
export function cleanArabicText(text: string): string {
  return text
    .trim()
    // Remove URLs
    .replace(/https?:\/\/[^\s]+/g, '')
    // Remove mentions
    .replace(/@\w+/g, '')
    // Remove hashtags (keep the text)
    .replace(/#(\w+)/g, '$1')
    // Remove extra whitespace
    .replace(/\s+/g, ' ')
    // Remove diacritics
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Remove special characters but keep Arabic, English, numbers, and basic punctuation
    .replace(/[^\u0600-\u06FFa-zA-Z0-9\s.,!؟،]/g, '')
    .trim()
}

/**
 * Check if text contains Arabic
 */
export function containsArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text)
}

/**
 * Get Arabic text percentage in a string
 */
export function getArabicPercentage(text: string): number {
  const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length
  const totalChars = text.replace(/\s/g, '').length

  if (totalChars === 0) return 0

  return (arabicChars / totalChars) * 100
}

/**
 * Extract Arabic keywords from text
 */
export function extractArabicKeywords(text: string, minLength: number = 3): string[] {
  const cleaned = cleanArabicText(text)
  const words = cleaned.split(/\s+/)

  return words
    .filter(word => {
      // Keep only Arabic words
      if (!containsArabic(word)) return false

      // Filter by length
      if (word.length < minLength) return false

      // Remove common Arabic stop words
      const stopWords = [
        'في', 'من', 'إلى', 'على', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'التي',
        'الذي', 'أن', 'إن', 'لا', 'ما', 'هو', 'هي', 'كان', 'يكون', 'ليس'
      ]

      return !stopWords.includes(word)
    })
    .map(word => normalizeArabic(word))
}

/**
 * Truncate Arabic text with proper handling
 */
export function truncateArabic(text: string, maxLength: number, suffix: string = '...'): string {
  if (text.length <= maxLength) return text

  const truncated = text.slice(0, maxLength - suffix.length)

  // Find last complete word
  const lastSpace = truncated.lastIndexOf(' ')

  if (lastSpace > 0) {
    return truncated.slice(0, lastSpace) + suffix
  }

  return truncated + suffix
}

/**
 * Format Arabic numbers (convert to Arabic-Indic numerals)
 */
export function toArabicNumerals(num: number): string {
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

  return num.toString().split('').map(digit => {
    const d = parseInt(digit)
    return isNaN(d) ? digit : arabicNumerals[d]
  }).join('')
}

/**
 * Count words in Arabic text
 */
export function countArabicWords(text: string): number {
  const cleaned = cleanArabicText(text)
  const words = cleaned.split(/\s+/).filter(word => word.length > 0)
  return words.length
}

/**
 * Detect text direction (RTL for Arabic, LTR for others)
 */
export function detectTextDirection(text: string): 'rtl' | 'ltr' {
  const arabicPercentage = getArabicPercentage(text)
  return arabicPercentage > 50 ? 'rtl' : 'ltr'
}

/**
 * Format large numbers in Arabic
 */
export function formatArabicNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)} مليون`
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)} ألف`
  }
  return num.toString()
}

/** Local-only menu matching. No network or customer data collection. */
export function suggestedCategory(minutes: number) {
  if (minutes >= 17 * 60 + 30 && minutes < 22 * 60) return "dinner"
  if (minutes >= 14 * 60 + 30 && minutes < 17 * 60 + 30) return "afternoon-tea"
  if (minutes >= 11 * 60 && minutes < 14 * 60 + 30) return "lunch"
  return "breakfast"
}
const aliases: Record<string, string[]> = {
  "焗豬扒飯": ["豬扒焗飯"], "焗豬排飯": ["豬扒焗飯"], "豬排": ["豬扒"],
  "char siu": ["叉燒", "bbq pork"], "roast duck": ["燒鴨", "bbq duck"],
  "bbq": ["b b q", "barbecue", "燒味"], "奶茶": ["milk tea"], "milk tea": ["奶茶"],
  "鸳鸯": ["鴛鴦"], "烧鸭": ["燒鴨"], "叉烧": ["叉燒"],
}
function normalize(s: string) {
  return s.normalize("NFKC").toLowerCase().replace(/[.]/g, "").replace(new RegExp("[^\\p{L}\\p{N}]+", "gu"), " ").trim()
}
export function menuMatches(text: string, query: string) {
  const haystack = normalize(text)
  const needle = normalize(query)
  if (!needle) return false
  if (/^\d+$/.test(needle)) return haystack.split(" ").includes(needle)
  const variants = [needle, ...(aliases[needle] || []).map(normalize)]
  return variants.some(v => haystack.includes(v) || v.split(" ").every(word => haystack.includes(word)))
}

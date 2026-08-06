// ============================================================================
// Speech evaluation: compares a spoken transcript against a target phrase
// and returns an accuracy score (0-100), using normalized Levenshtein
// distance at the word level plus a token-overlap bonus. This runs entirely
// client-side against the SpeechRecognition transcript.
// ============================================================================

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[.,!?;:"'’]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenize(text) {
  return normalize(text).split(' ').filter(Boolean)
}

/** Classic word-level Levenshtein edit distance. */
function wordLevenshtein(a, b) {
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
      }
    }
  }
  return dp[m][n]
}

/**
 * Returns { score: 0-100, tier: 'green'|'yellow'|'red', targetTokens, spokenTokens }
 */
export function scoreSpokenPhrase(targetPhrase, spokenTranscript) {
  const targetTokens = tokenize(targetPhrase)
  const spokenTokens = tokenize(spokenTranscript)

  if (targetTokens.length === 0) {
    return { score: 0, tier: 'red', targetTokens, spokenTokens }
  }
  if (spokenTokens.length === 0) {
    return { score: 0, tier: 'red', targetTokens, spokenTokens }
  }

  const distance = wordLevenshtein(targetTokens, spokenTokens)
  const maxLen = Math.max(targetTokens.length, spokenTokens.length)
  const similarity = 1 - distance / maxLen

  // Small bonus for exact-token overlap ratio, rewards correct-but-reordered speech
  const overlap = targetTokens.filter((t) => spokenTokens.includes(t)).length
  const overlapRatio = overlap / targetTokens.length

  const rawScore = similarity * 0.75 + overlapRatio * 0.25
  const score = Math.max(0, Math.min(100, Math.round(rawScore * 100)))

  let tier = 'red'
  if (score >= 80) tier = 'green'
  else if (score >= 50) tier = 'yellow'

  return { score, tier, targetTokens, spokenTokens }
}

/** Converts an average accuracy score across a lesson into a 1-3 star rating. */
export function scoreToStars(avgScore) {
  if (avgScore >= 90) return 3
  if (avgScore >= 70) return 2
  if (avgScore > 0) return 1
  return 0
}

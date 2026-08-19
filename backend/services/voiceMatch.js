const CONFIDENCE_THRESHOLD = 0.34;

function normalize(text) {
  return text.toLowerCase().replace(/[^\w\s]/g, '').trim();
}

/**
 * Scores a transcript against every active VoiceQA entry by keyword overlap
 * and returns the best match if it clears the confidence threshold.
 */
function matchVoiceQuery(transcript, qaList) {
  const words = new Set(normalize(transcript).split(/\s+/).filter(Boolean));
  if (words.size === 0) return null;

  let best = null;
  let bestScore = 0;

  for (const qa of qaList) {
    const keywordHits = qa.keywords.filter(k => words.has(k.toLowerCase())).length;
    const score = keywordHits / qa.keywords.length;
    if (score > bestScore) {
      bestScore = score;
      best = qa;
    }
  }

  if (best && bestScore >= CONFIDENCE_THRESHOLD) {
    return { qa: best, confidence: bestScore };
  }
  return null;
}

module.exports = { matchVoiceQuery, CONFIDENCE_THRESHOLD };

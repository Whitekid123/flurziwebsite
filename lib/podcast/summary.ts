/** Prefer complete editorial sentences over feed promotions or cut-off words. */
export function episodeSummary(title: string, description: string, limit = 160): string {
  const paragraphs = description.replace(/\r/g, '').split(/\n\s*\n/).map(p => p.trim())
    .filter(p => p && !/^(got something to say|send a voicemail|🎧|https?:)/i.test(p)
      && p.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() !== title.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase());
  const text = paragraphs.join(' ').replace(/\s+/g, ' ').trim();
  const sentences = text.match(/[^.!?]+[.!?]+(?:[”"']|$|\s)/g) || [];
  let summary = '';
  for (const sentence of sentences) {
    const candidate = (summary + ' ' + sentence).trim();
    if (candidate.length > limit) break;
    summary = candidate;
  }
  if (summary) return summary;
  if (text && text.length <= limit) return text;
  const fallback = 'Listen to “' + title + '” on The Part They Skip, the Flurzi podcast.';
  return fallback.length <= limit ? fallback : 'Listen to this episode of The Part They Skip, the Flurzi podcast.';
}

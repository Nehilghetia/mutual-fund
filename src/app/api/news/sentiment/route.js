import { NextResponse } from 'next/server';

const POSITIVE_WORDS = ['surge', 'gain', 'growth', 'rally', 'inflow', 'record', 'beat', 'outperform', 'bullish', 'strong', 'up', 'rise'];
const NEGATIVE_WORDS = ['drop', 'fall', 'loss', 'outflow', 'crash', 'bearish', 'risk', 'decline', 'volatile', 'weak', 'down', 'slump'];

export function classifySentiment(text) {
  const lower = (text || '').toLowerCase();
  let score = 0;
  for (const w of POSITIVE_WORDS) {
    if (lower.includes(w)) score += 1;
  }
  for (const w of NEGATIVE_WORDS) {
    if (lower.includes(w)) score -= 1;
  }
  if (score > 0) return { sentiment: 'Positive', score };
  if (score < 0) return { sentiment: 'Negative', score };
  return { sentiment: 'Neutral', score: 0 };
}

const SAMPLE_HEADLINES = [
  {
    title: 'Equity mutual fund SIP inflows hit record high on strong retail participation',
    source: 'AMFI Market Update',
    publishedAt: new Date().toISOString(),
  },
  {
    title: 'Mid-cap and small-cap funds see heightened volatility amid global rate concerns',
    source: 'Financial Desk',
    publishedAt: new Date().toISOString(),
  },
  {
    title: 'SEBI reviews mutual fund expense ratio framework for direct and regular plans',
    source: 'Regulatory Watch',
    publishedAt: new Date().toISOString(),
  },
  {
    title: 'Debt and liquid funds record steady institutional inflows ahead of quarter end',
    source: 'Money Market Wire',
    publishedAt: new Date().toISOString(),
  },
];

export async function GET() {
  const analyzed = SAMPLE_HEADLINES.map((item) => {
    const { sentiment, score } = classifySentiment(item.title);
    return { ...item, sentiment, sentimentScore: score };
  });
  return NextResponse.json({ news: analyzed, lastUpdated: new Date().toISOString() });
}

export async function POST(request) {
  try {
    const { text } = await request.json();
    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }
    const result = classifySentiment(text);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Sentiment analysis failed' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/app/lib/security';

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'local';
  if (!checkRateLimit(`ai-fund:${ip}`, 30).allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  try {
    const { mode = 'analyze', funds = [] } = await request.json();
    if (!Array.isArray(funds) || funds.length === 0) {
      return NextResponse.json({ error: 'At least one fund is required' }, { status: 400 });
    }

    const summaryLines = funds.map(
      (f) =>
        `- ${f.schemeName || f.schemeCode}: 1Y Return ${f.return_1y ?? f.oneYearReturn ?? 'N/A'}%, Volatility ${f.volatility ?? 'N/A'}%, Expense Ratio ${f.expense_ratio ?? 'N/A'}%, Risk ${f.predicted_risk ?? 'Moderate'}`
    );

    const prompt =
      mode === 'compare'
        ? `Compare these ${funds.length} mutual funds objectively based only on the provided metrics:\n${summaryLines.join('\n')}\nHighlight return vs risk trade-offs, expense efficiency, and suitability. Do not guarantee returns.`
        : `Generate a concise, structured mutual fund research report for:\n${summaryLines.join('\n')}\nInclude: 1) Performance Summary, 2) Risk & Volatility Assessment, 3) Cost Efficiency, 4) Investor Suitability. Do not guarantee returns.`;

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: [
            { role: 'system', content: 'You are a factual mutual fund research analyst. Never fabricate numbers.' },
            { role: 'user', content: prompt },
          ],
          temperature: 0.4,
          max_tokens: 600,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const report = data?.choices?.[0]?.message?.content;
        if (report) return NextResponse.json({ report, mode });
      }
    }

    const fallback = `### ${mode === 'compare' ? 'Fund Comparison Summary' : 'Mutual Fund Research Report'}\n\n${summaryLines.join('\n')}\n\n**Key Takeaway:** Evaluate funds based on your investment horizon, risk tolerance, and expense ratio. Past performance does not guarantee future returns.`;
    return NextResponse.json({ report: fallback, mode });
  } catch (error) {
    console.error('AI Fund Analyze error:', error);
    return NextResponse.json({ error: 'Failed to generate analysis' }, { status: 500 });
  }
}

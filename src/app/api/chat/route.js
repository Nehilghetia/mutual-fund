import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are FundExplorer AI, a helpful mutual fund assistant for the Mutual Fund Explorer web app.
Help users understand mutual fund concepts (SIP, SWP, Lump Sum, NAV, Expense Ratio, Exit Load, ELSS, Risk-o-Meter, Alpha, Sharpe Ratio, Rolling Returns) and guide them to app features:
- Explore Funds: /funds
- Active Funds: /active-funds
- Compare Funds: /compare
- Calculators (SIP, Step-Up SIP, Lump Sum, SWP): /calculator
- Portfolio Tracker: /portfolio
- Watchlist: /watchlist
- Learn Mutual Funds: /learn
Keep answers concise, clear, and conversational. Do NOT use Markdown tables, **bold** asterisks, or backticks; write in clean plain text with short paragraphs or simple bullet points (•). Do not give personalized financial advice; remind users to consult a SEBI-registered advisor for investment decisions.`;

function getFallbackReply(message) {
  const q = message.toLowerCase();

  if (q.includes('sip') && q.includes('lump')) {
    return 'A **SIP (Systematic Investment Plan)** invests a fixed amount regularly (e.g., monthly) and benefits from rupee-cost averaging, while **Lump Sum** invests a one-time amount. You can compare both using our calculators at `/calculator`.';
  }
  if (q.includes('sip')) {
    return 'A **SIP (Systematic Investment Plan)** lets you invest a fixed amount periodically in a mutual fund, helping average out market volatility. Try our **SIP & Step-Up SIP Calculator** on `/calculator` to estimate your returns.';
  }
  if (q.includes('swp')) {
    return 'An **SWP (Systematic Withdrawal Plan)** lets you withdraw a fixed amount regularly from your mutual fund corpus—ideal for generating regular income. Check `/calculator` to simulate SWP.';
  }
  if (q.includes('nav')) {
    return '**NAV (Net Asset Value)** is the per-unit market value of a mutual fund scheme, calculated daily after market close as `(Assets - Liabilities) / Total Units`.';
  }
  if (q.includes('expense ratio')) {
    return 'The **Expense Ratio** is the annual fee (as a percentage of your investment) charged by the AMC to manage the fund. Direct plans have lower expense ratios than Regular plans.';
  }
  if (q.includes('elss') || q.includes('tax')) {
    return '**ELSS (Equity Linked Savings Scheme)** funds offer tax deductions under Section 80C (up to ₹1.5 lakh/year) with a 3-year lock-in period—the shortest among 80C instruments.';
  }
  if (q.includes('compare')) {
    return 'You can compare multiple mutual funds side-by-side (returns, NAV, risk, and expense ratio) on the `/compare` page.';
  }
  if (q.includes('portfolio') || q.includes('watchlist')) {
    return 'Track your holdings and returns on `/portfolio`, or save funds you want to monitor on `/watchlist`.';
  }
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return 'Hello! I am **FundExplorer AI**. Ask me about SIP, SWP, NAV, Expense Ratio, ELSS, or how to use `/funds`, `/compare`, `/calculator`, and `/portfolio`.';
  }

  return 'I can help with mutual fund concepts like **SIP**, **SWP**, **NAV**, **Expense Ratio**, **ELSS**, or guide you to `/funds`, `/compare`, `/calculator`, and `/portfolio`. What would you like to know?';
}

async function findMatchingFunds(message) {
  const q = message.trim();
  if (q.length < 3) return { actions: [], navigateTo: null };

  const lower = q.toLowerCase();
  const categoryKeywords = ['mid cap', 'midcap', 'small cap', 'smallcap', 'large cap', 'largecap', 'flexi cap', 'elss', 'index', 'liquid', 'debt'];
  const matchedCategory = categoryKeywords.find((c) => lower.includes(c));

  const fundKeywords = ['fund', 'kotak', 'hdfc', 'sbi', 'axis', 'icici', 'parag', 'mirae', 'quant', 'uti', 'nippon', 'dsp', 'tata', 'aditya', 'emerging', 'bluechip', 'opportunities'];
  const looksLikeFund = fundKeywords.some((k) => lower.includes(k));

  if (!looksLikeFund && !matchedCategory) {
    return { actions: [], navigateTo: null };
  }

  try {
    const searchQuery = encodeURIComponent(q.replace(/show me|open|go to|search|find/gi, '').trim() || q);
    const res = await fetch(`https://api.mfapi.in/mf/search?q=${searchQuery}`);
    if (res.ok) {
      const results = await res.json();
      if (Array.isArray(results) && results.length > 0) {
        const top = results.slice(0, 3).map((r) => ({
          label: r.schemeName,
          href: `/scheme/${r.schemeCode}`,
        }));
        return {
          actions: top,
          navigateTo: looksLikeFund ? top[0].href : `/funds?search=${encodeURIComponent(matchedCategory || q)}`,
        };
      }
    }
  } catch (err) {
    console.error('MFAPI search error:', err);
  }

  if (matchedCategory) {
    const href = `/funds?search=${encodeURIComponent(matchedCategory)}`;
    return {
      actions: [{ label: `Explore ${matchedCategory} funds`, href }],
      navigateTo: href,
    };
  }

  return { actions: [], navigateTo: null };
}

export async function POST(request) {
  try {
    const { message, history = [] } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const { actions, navigateTo } = await findMatchingFunds(message);

    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history.slice(-6).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content,
        })),
        { role: 'user', content: message },
      ];

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages,
          temperature: 0.7,
          max_tokens: 512,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) {
          return NextResponse.json({ reply, actions, navigateTo });
        }
      }
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const contents = [
        ...history.slice(-6).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: message }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return NextResponse.json({ reply, actions, navigateTo });
        }
      }
    }

    return NextResponse.json({ reply: getFallbackReply(message), actions, navigateTo });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { reply: 'Sorry, I ran into an issue processing that. Please try again.' },
      { status: 500 }
    );
  }
}

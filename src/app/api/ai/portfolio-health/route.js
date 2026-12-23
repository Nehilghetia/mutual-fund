import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { portfolio = [] } = await request.json();
    if (!Array.isArray(portfolio) || portfolio.length === 0) {
      return NextResponse.json({
        diversificationScore: 0,
        riskLevel: 'N/A',
        strengths: [],
        weaknesses: ['No holdings found in portfolio.'],
        suggestions: ['Add mutual fund holdings to generate a portfolio health report.'],
      });
    }

    const totalInvested = portfolio.reduce((sum, item) => sum + Number(item.invested || 0), 0);
    const uniqueFunds = new Set(portfolio.map((p) => p.schemeCode)).size;
    const maxWeight =
      totalInvested > 0
        ? Math.max(...portfolio.map((p) => (Number(p.invested || 0) / totalInvested) * 100))
        : 0;

    const diversificationScore = Math.min(
      100,
      Math.round(uniqueFunds * 18 + (100 - maxWeight) * 0.4)
    );

    const strengths = [];
    const weaknesses = [];
    const suggestions = [];

    if (uniqueFunds >= 3) {
      strengths.push(`Good fund count (${uniqueFunds} distinct schemes) spreading scheme-specific risk.`);
    } else {
      weaknesses.push(`Low diversification with only ${uniqueFunds} scheme(s).`);
      suggestions.push('Consider diversifying across Large Cap, Flexi Cap, and Debt categories.');
    }

    if (maxWeight > 50) {
      weaknesses.push(`High concentration: single holding accounts for ${maxWeight.toFixed(1)}% of invested capital.`);
      suggestions.push('Rebalance new SIPs toward underrepresented categories to reduce concentration risk.');
    } else {
      strengths.push(`Balanced allocation: largest holding is ${maxWeight.toFixed(1)}% of portfolio.`);
    }

    const riskLevel = maxWeight > 60 ? 'High' : uniqueFunds >= 3 ? 'Moderate' : 'Moderate-High';

    return NextResponse.json({
      totalInvested,
      uniqueFunds,
      maxConcentrationPercent: Number(maxWeight.toFixed(1)),
      diversificationScore,
      riskLevel,
      strengths,
      weaknesses,
      suggestions,
      disclaimer: 'For research and educational tracking only. Not investment advice.',
    });
  } catch (error) {
    console.error('Portfolio Health API error:', error);
    return NextResponse.json({ error: 'Failed to analyze portfolio health' }, { status: 500 });
  }
}

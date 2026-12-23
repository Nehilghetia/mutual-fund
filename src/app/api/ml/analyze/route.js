import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const risk = searchParams.get('risk'); // Low | Moderate | High
    const horizon = Number(searchParams.get('horizon') || 5);

    const filePath = path.join(process.cwd(), 'ml', 'model_results.json');
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: 'ML model results not found. Run python ml/pipeline.py first.' },
        { status: 404 }
      );
    }

    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);

    let recommendations = [...data.funds];
    if (risk && ['Low', 'Moderate', 'High'].includes(risk)) {
      recommendations = recommendations.filter((f) => f.predicted_risk === risk);
    }
    if (horizon < 3) {
      recommendations.sort((a, b) => a.volatility - b.volatility);
    } else {
      recommendations.sort((a, b) => b.sharpe_ratio - a.sharpe_ratio);
    }

    return NextResponse.json({
      evaluation: data.evaluation,
      funds: data.funds,
      recommendations: recommendations.slice(0, 4),
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error('ML Analyze API error:', error);
    return NextResponse.json({ error: 'Failed to load ML analysis' }, { status: 500 });
  }
}

import mongoose from 'mongoose';

const PortfolioAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: String, default: 'guest', index: true },
    totalInvested: { type: Number, required: true },
    currentValue: { type: Number, required: true },
    diversificationScore: { type: Number, default: 0 },
    riskLevel: { type: String, default: 'Moderate' },
    healthReport: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.models.PortfolioAnalysis ||
  mongoose.model('PortfolioAnalysis', PortfolioAnalysisSchema);

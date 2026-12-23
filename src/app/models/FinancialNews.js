import mongoose from 'mongoose';

const FinancialNewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    source: { type: String, default: 'Market Feed' },
    url: { type: String },
    publishedAt: { type: Date, default: Date.now },
    sentiment: {
      type: String,
      enum: ['Positive', 'Negative', 'Neutral'],
      default: 'Neutral',
    },
    sentimentScore: { type: Number, default: 0 },
    summary: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.FinancialNews ||
  mongoose.model('FinancialNews', FinancialNewsSchema);

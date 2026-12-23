import mongoose from 'mongoose';

const AIResearchReportSchema = new mongoose.Schema(
  {
    schemeCode: { type: String, required: true, index: true },
    schemeName: { type: String, required: true },
    reportMarkdown: { type: String, required: true },
    metricsSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.AIResearchReport ||
  mongoose.model('AIResearchReport', AIResearchReportSchema);

import mongoose from 'mongoose';

const MLModelMetadataSchema = new mongoose.Schema(
  {
    modelName: { type: String, required: true, unique: true },
    algorithm: { type: String, required: true },
    metrics: { type: mongoose.Schema.Types.Mixed, default: {} },
    trainedAt: { type: Date, default: Date.now },
    datasetSize: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.MLModelMetadata ||
  mongoose.model('MLModelMetadata', MLModelMetadataSchema);

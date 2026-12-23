import mongoose from 'mongoose';

const UserPreferenceSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    riskTolerance: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      default: 'Moderate',
    },
    investmentHorizonYears: { type: Number, default: 5 },
    preferredCategories: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.UserPreference ||
  mongoose.model('UserPreference', UserPreferenceSchema);

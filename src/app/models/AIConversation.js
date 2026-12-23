import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const AIConversationSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    userId: { type: String, default: 'guest' },
    messages: [MessageSchema],
  },
  { timestamps: true }
);

export default mongoose.models.AIConversation ||
  mongoose.model('AIConversation', AIConversationSchema);

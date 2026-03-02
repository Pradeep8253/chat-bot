import mongoose, { Schema } from 'mongoose';

const LeadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    requirement: { type: String, required: true },
    source: { type: String, default: 'chatbot' },
    sessionId: { type: String, required: true },
    status: { type: String, enum: ['new', 'contacted', 'converted'], default: 'new' },
  },
  { timestamps: true }
);

export const Lead = mongoose.models.Lead || mongoose.model('Lead', LeadSchema);

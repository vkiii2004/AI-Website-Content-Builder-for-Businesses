import mongoose from 'mongoose';

const businessInputSchema = new mongoose.Schema(
  {
    businessName: String,
    category: String,
    services: [String],
    targetAudience: String,
    tone: String,
  },
  { _id: false }
);

const assistantMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const sectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['hero', 'about', 'services', 'faq', 'cta', 'testimonials', 'contact', 'seo'],
      required: true,
    },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
    props: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Untitled site' },
    business: businessInputSchema,
    theme: {
      primary: String,
      secondary: String,
      accent: String,
      fontHeading: String,
      fontBody: String,
    },
    sections: [sectionSchema],
    seo: {
      pageTitle: String,
      metaDescription: String,
      keywords: [String],
    },
    assets: {
      heroImageUrl: String,
      bannerPrompt: String,
      logoUrl: String,
    },
    assistantConversation: { type: [assistantMessageSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);

import mongoose, { Schema, Document } from 'mongoose';

export interface ILead extends Document {
  name: string;
  email: string;
  phoneNumber: string;
  propertyInterest: string;
  budget: number; // in PKR
  status: 'new' | 'contacted' | 'in-progress' | 'qualified' | 'closed' | 'rejected';
  priority: 'low' | 'medium' | 'high';
  score: number;
  notes: string;
  assignedTo?: mongoose.Types.ObjectId; // Reference to User (Agent)
  source: 'facebook' | 'walk-in' | 'website' | 'referral' | 'other';
  city?: string;
  propertyType?: string;
  lastActivityDate?: Date;
  nextFollowUpDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  calculateScore(): void;
}

const leadSchema = new Schema<ILead>(
  {
    name: {
      type: String,
      required: [true, 'Please provide lead name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide email'],
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
    },
    phoneNumber: {
      type: String,
      required: [true, 'Please provide phone number'],
      trim: true,
    },
    propertyInterest: {
      type: String,
      required: [true, 'Please specify property interest'],
      trim: true,
    },
    budget: {
      type: Number,
      required: [true, 'Please provide budget in PKR'],
      min: 0,
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'in-progress', 'qualified', 'closed', 'rejected'],
      default: 'new',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    score: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    source: {
      type: String,
      enum: ['facebook', 'walk-in', 'website', 'referral', 'other'],
      default: 'other',
    },
    city: {
      type: String,
      trim: true,
    },
    propertyType: {
      type: String,
      trim: true,
    },
    lastActivityDate: {
      type: Date,
      default: null,
    },
    nextFollowUpDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to calculate score
leadSchema.pre('save', function (next) {
  this.calculateScore();
  next();
});

// Method to calculate lead score
leadSchema.methods.calculateScore = function () {
  let score = 0;

  // Budget-based scoring
  if (this.budget > 20000000) {
    score += 50; // High priority
    this.priority = 'high';
  } else if (this.budget >= 10000000) {
    score += 30; // Medium priority
    this.priority = 'medium';
  } else {
    score += 10; // Low priority
    this.priority = 'low';
  }

  // Source-based scoring
  switch (this.source) {
    case 'facebook':
      score += 15;
      break;
    case 'website':
      score += 20;
      break;
    case 'referral':
      score += 25;
      break;
    case 'walk-in':
      score += 10;
      break;
    default:
      score += 5;
  }

  // Status-based adjustments
  if (this.status === 'new') {
    score += 5;
  }

  this.score = Math.min(score, 100); // Cap at 100
};

export default mongoose.models.Lead || mongoose.model<ILead>('Lead', leadSchema);

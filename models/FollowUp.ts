import mongoose, { Schema, Document } from 'mongoose';

export interface IFollowUp extends Document {
  leadId: mongoose.Types.ObjectId;
  agentId: mongoose.Types.ObjectId;
  scheduledDate: Date;
  status: 'pending' | 'completed' | 'overdue';
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const followUpSchema = new Schema<IFollowUp>(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
    },
    agentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Please provide scheduled date'],
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'overdue'],
      default: 'pending',
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
followUpSchema.index({ agentId: 1, status: 1 });
followUpSchema.index({ leadId: 1 });
followUpSchema.index({ scheduledDate: 1 });

export default mongoose.models.FollowUp || mongoose.model<IFollowUp>('FollowUp', followUpSchema);

import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['applied', 'assessment', 'interview', 'offer', 'rejected'];

const statusChangeSchema = new mongoose.Schema(
  {
    status: { type: String, enum: APPLICATION_STATUSES, required: true },
    changedAt: { type: Date, required: true },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true },
    role: { type: String, required: true },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'applied' },
    // Oldest first. The last entry always matches `status`.
    statusHistory: [statusChangeSchema],
    // Calendar dates are kept as YYYY-MM-DD text so that they never shift by a
    // day between time zones. This format also sorts correctly.
    appliedDate: { type: String, required: true },
    followUpDate: { type: String, default: null },
    location: { type: String, default: '' },
    jobUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, { _id, __v, user: _user, ...application }) {
        return { id: _id.toString(), ...application };
      },
    },
  },
);

// Every query is limited to one user and the list is sorted by date by default.
applicationSchema.index({ user: 1, appliedDate: -1 });

export const Application = mongoose.model('Application', applicationSchema);

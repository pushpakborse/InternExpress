// The stops of a successful application, in order. "Rejected" can follow any of them.
export const STAGES = ['applied', 'assessment', 'interview', 'offer'];

// Keep in step with APPLICATION_STATUSES in the server's application model.
export const STATUS_LABELS = {
  applied: 'Applied',
  assessment: 'Assessment',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

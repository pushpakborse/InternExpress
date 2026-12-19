import { z } from 'zod';
import { APPLICATION_STATUSES } from '../models/application.model.js';

const requiredText = (label, max) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

const optionalText = (label, max) =>
  z
    .string(`${label} must be text`)
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .optional();

const status = z.enum(APPLICATION_STATUSES, 'Choose a valid status');

const editableFields = {
  company: requiredText('Company', 100),
  role: requiredText('Role', 100),
  appliedDate: z.iso.date('Enter a valid applied date'),
  // Forms send an empty string when the date is cleared.
  followUpDate: z
    .union([z.literal(''), z.null(), z.iso.date('Enter a valid follow-up date')])
    .transform((value) => value || null)
    .optional(),
  location: optionalText('Location', 100),
  // Only web links are allowed, because the link is clickable in the app.
  jobUrl: z
    .union([
      z.literal(''),
      z
        .url({ protocol: /^https?$/, error: 'Enter a link starting with http:// or https://' })
        .max(2000, 'Job link is too long'),
    ])
    .optional(),
  notes: optionalText('Notes', 2000),
};

export const createApplicationSchema = z.object({
  ...editableFields,
  status: status.optional(),
});

export const updateApplicationSchema = z
  .strictObject(editableFields)
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Send at least one field to update');

export const changeStatusSchema = z.object({ status });

const SORT_OPTIONS = ['newest', 'oldest', 'company', 'followUp'];

export const listApplicationsSchema = z.object({
  search: z.string('Search must be text').trim().max(100, 'Search is too long').optional(),
  status: status.optional(),
  sort: z.enum(SORT_OPTIONS, 'Choose a valid sort order').default('newest'),
});

import { Application, APPLICATION_STATUSES } from '../models/application.model.js';
import { AppError } from '../utils/AppError.js';

const SORT_ORDERS = {
  newest: { appliedDate: -1, createdAt: -1 },
  oldest: { appliedDate: 1, createdAt: 1 },
  company: { company: 1, appliedDate: -1 },
  followUp: { followUpDate: 1, appliedDate: -1 },
};

// Makes sorting by company ignore upper and lower case.
const CASE_INSENSITIVE = { locale: 'en', strength: 2 };

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertFound(application) {
  if (!application) {
    throw new AppError(404, 'Application not found');
  }
  return application;
}

// Including the owner means another user's application is simply "not found".
function ownedBy(req) {
  return { _id: req.params.id, user: req.user._id };
}

export async function listApplications(req, res) {
  const { search, status, sort } = req.validatedQuery;

  const filter = { user: req.user._id };
  if (status) {
    filter.status = status;
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }, { location: pattern }];
  }

  let applications = await Application.find(filter)
    .sort(SORT_ORDERS[sort])
    .collation(CASE_INSENSITIVE);

  if (sort === 'followUp') {
    // MongoDB puts empty dates first, but they are the least urgent.
    applications = [
      ...applications.filter((application) => application.followUpDate),
      ...applications.filter((application) => !application.followUpDate),
    ];
  }

  res.json({ applications });
}

export async function getSummary(req, res) {
  const groups = await Application.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  let total = 0;
  for (const { _id: status, count } of groups) {
    byStatus[status] = count;
    total += count;
  }

  res.json({ total, byStatus });
}

export async function createApplication(req, res) {
  const status = req.body.status ?? APPLICATION_STATUSES[0];
  const application = await Application.create({
    ...req.body,
    status,
    statusHistory: [{ status, changedAt: new Date() }],
    user: req.user._id,
  });
  res.status(201).json({ application });
}

export async function getApplication(req, res) {
  const application = assertFound(await Application.findOne(ownedBy(req)));
  res.json({ application });
}

export async function updateApplication(req, res) {
  const application = assertFound(
    await Application.findOneAndUpdate(ownedBy(req), req.body, {
      returnDocument: 'after',
      runValidators: true,
    }),
  );
  res.json({ application });
}

export async function changeStatus(req, res) {
  const { status } = req.body;

  // Matching on the old status makes the check and the change a single operation,
  // so two requests at the same moment cannot record the same change twice.
  const application = await Application.findOneAndUpdate(
    { ...ownedBy(req), status: { $ne: status } },
    { $set: { status }, $push: { statusHistory: { status, changedAt: new Date() } } },
    { returnDocument: 'after', runValidators: true },
  );

  if (!application) {
    assertFound(await Application.exists(ownedBy(req)));
    const message = 'The application already has this status';
    throw new AppError(400, message, { status: message });
  }
  res.json({ application });
}

export async function deleteApplication(req, res) {
  assertFound(await Application.findOneAndDelete(ownedBy(req)));
  res.status(204).end();
}

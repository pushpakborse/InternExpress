import { Router } from 'express';
import mongoose from 'mongoose';
import {
  changeStatus,
  createApplication,
  deleteApplication,
  getApplication,
  getSummary,
  listApplications,
  updateApplication,
} from '../controllers/application.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import {
  changeStatusSchema,
  createApplicationSchema,
  listApplicationsSchema,
  updateApplicationSchema,
} from '../validators/application.validator.js';

const router = Router();

router.use(requireAuth);

router.param('id', (req, res, next, id) => {
  next(mongoose.isValidObjectId(id) ? undefined : new AppError(404, 'Application not found'));
});

router.get('/', validateQuery(listApplicationsSchema), listApplications);
router.post('/', validateBody(createApplicationSchema), createApplication);
// Must stay above "/:id", otherwise "summary" would be read as an id.
router.get('/summary', getSummary);
router.get('/:id', getApplication);
router.patch('/:id', validateBody(updateApplicationSchema), updateApplication);
router.patch('/:id/status', validateBody(changeStatusSchema), changeStatus);
router.delete('/:id', deleteApplication);

export default router;

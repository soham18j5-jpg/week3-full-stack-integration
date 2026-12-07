import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTaskStats,
  getTasks,
  updateTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createAttachmentUpload } from '../middleware/uploadMiddleware.js';

const router = Router();
const upload = createAttachmentUpload();

router.use(protect);
router.get('/stats', getTaskStats);
router.route('/').get(getTasks).post(upload.single('attachment'), createTask);
router
  .route('/:id')
  .get(getTaskById)
  .put(upload.single('attachment'), updateTask)
  .patch(upload.single('attachment'), updateTask)
  .delete(deleteTask);

export default router;

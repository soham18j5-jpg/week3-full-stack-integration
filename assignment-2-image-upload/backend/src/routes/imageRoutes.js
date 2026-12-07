import { Router } from 'express';
import { deleteImage, listImages, uploadImage } from '../controllers/imageController.js';
import { createUploadMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();
const upload = createUploadMiddleware();

router.get('/', listImages);
router.post('/', upload.single('image'), uploadImage);
router.delete('/:id', deleteImage);

export default router;

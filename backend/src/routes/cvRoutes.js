import { Router } from 'express';
import { param, body } from 'express-validator';
import { getMyCv, uploadCv, deleteCv, downloadCv, getExtract, screenCvForJob, uploadIjazah } from '../controllers/cvController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadCv as handleUpload, uploadIjazah as handleIjazahUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const idRule = param('id').isInt({ min: 1 }).withMessage('ID CV tidak valid');

router.get('/', authenticate, authorize('candidate'), getMyCv);
router.post('/', authenticate, authorize('candidate'), handleUpload, uploadCv);
router.delete('/:id', authenticate, authorize('candidate'), [idRule, validate], deleteCv);

// Kandidat (CV sendiri) dan HR (CV pelamar) boleh mengunduh
router.get('/:id/download', authenticate, [idRule, validate], downloadCv);

// Data ekstraksi dari CV aktif kandidat (skill, ijazah, sertifikat)
router.get('/extract', authenticate, authorize('candidate'), getExtract);

// AI Screening: Screen CV against a specific job
router.post('/screen', authenticate, authorize('candidate'), [
  body('jobId').isInt({ min: 1 }).withMessage('Job ID tidak valid'),
  validate,
], screenCvForJob);

// Upload ijazah (diploma/sertifikat)
router.post('/ijazah', authenticate, authorize('candidate'), handleIjazahUpload, uploadIjazah);

export default router;

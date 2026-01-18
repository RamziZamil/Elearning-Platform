import express from 'express';
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getClasses,
  createClass,
  updateClass,
  deleteClass,
  importUsers,
  getPromptTemplates,
  createPromptTemplate,
  getResourceMaterials,
  uploadResourceMaterial,
  updateResourceMaterial,
  deleteResourceMaterial,
  getAnalytics,
  getSubjects,
} from '../controllers/adminController';
import { protect, authorize } from '../middleware/auth';
import { UserRole } from '../types';
import { upload, handleMulterError } from '../utils/upload';

// All routes require admin role
router.use(protect);
router.use(authorize(UserRole.ADMIN));

router.get('/users', getUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

router.get('/classes', getClasses);
router.post('/classes', createClass);
router.put('/classes/:id', updateClass);
router.delete('/classes/:id', deleteClass);

router.post('/import-users', upload.single('file'), importUsers);

router.get('/prompts', getPromptTemplates);
router.post('/prompts', createPromptTemplate);

router.get('/resources', getResourceMaterials);
// Test endpoint for file upload
router.post('/resources/test', upload.single('file'), (req, res) => {
  console.log('Test upload - File received:', req.file);
  res.json({ success: true, file: req.file ? req.file.originalname : 'No file' });
});

router.post('/resources', 
  upload.single('file'),
  (err: any, req: any, res: any, next: any) => {
    if (err) {
      console.error('❌ Multer error:', err);
      return handleMulterError(err, req, res, next);
    }
    next();
  },
  uploadResourceMaterial
);
router.put('/resources/:id', upload.single('file'), handleMulterError, updateResourceMaterial);
router.delete('/resources/:id', deleteResourceMaterial);

router.get('/analytics', getAnalytics);
router.get('/subjects', getSubjects);

export default router;

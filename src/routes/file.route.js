const express = require('express');
const multer = require('../utils/multer');
const router = express.Router();
const { fileController } = require('../controller');
const auth = require('../middleware/auth');

// File upload routes
router.post(
  '/upload-file',
  auth,
  multer.single('file'),
  fileController.uploadFile,
);
router.get('/files', auth, fileController.getFiles);
router.get('/file/:filename', auth, fileController.getFile);
router.delete('/file/:filename', auth, fileController.deleteFile);

module.exports = router;


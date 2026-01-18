import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      console.log('Multer destination - checking uploads directory:', uploadsDir);
      if (!fs.existsSync(uploadsDir)) {
        console.log('Creating uploads directory...');
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      console.log('✓ Uploads directory ready');
      cb(null, uploadsDir);
    } catch (error: any) {
      console.error('Error setting destination:', error);
      cb(new Error(`Failed to create upload directory: ${error.message}`));
    }
  },
  filename: (req, file, cb) => {
    try {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname) || '';
      const filename = `file-${uniqueSuffix}${ext}`;
      console.log('Generated filename:', filename);
      cb(null, filename);
    } catch (error: any) {
      console.error('Error generating filename:', error);
      cb(new Error(`Failed to generate filename: ${error.message}`));
    }
  },
});

// File filter - simplified and more permissive
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  try {
    const extname = path.extname(file.originalname).toLowerCase();
    console.log('File filter - checking file:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      extension: extname,
      size: file.size
    });

    // Allow common document types by extension (case-insensitive)
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.txt', '.ppt', '.pptx', '.xls', '.xlsx', 
                              '.zip', '.rar', '.jpg', '.jpeg', '.png', '.gif'];
    const isExtensionAllowed = allowedExtensions.includes(extname);

    // Accept PDFs by extension or MIME type (be very permissive)
    const isPDF = extname === '.pdf' || 
                  file.mimetype === 'application/pdf' || 
                  file.mimetype.includes('pdf') ||
                  file.originalname.toLowerCase().endsWith('.pdf');

    // Accept if extension is allowed or it's a PDF
    if (isExtensionAllowed || isPDF) {
      console.log('✓ File accepted:', file.originalname);
      return cb(null, true);
    } else {
      console.log('✗ File rejected:', file.originalname, 'Extension:', extname, 'MIME:', file.mimetype);
      return cb(new Error(`Invalid file type: ${extname || file.mimetype}. Only documents, images, and archives are allowed.`));
    }
  } catch (error: any) {
    console.error('Error in file filter:', error);
    // On error, reject the file but don't crash
    return cb(new Error(`File filter error: ${error.message}`));
  }
};

// Simplified upload configuration - file filter disabled temporarily for testing
export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  // File filter temporarily disabled to isolate the connection reset issue
  // fileFilter,
});

// Error handler for multer
export const handleMulterError = (err: any, req: any, res: any, next: any) => {
  console.error('=== handleMulterError ===');
  console.error('Error:', err);
  console.error('Error name:', err?.name);
  console.error('Error code:', err?.code);
  console.error('Error message:', err?.message);
  console.error('=======================');
  
  // Don't send response if headers already sent
  if (res.headersSent) {
    console.warn('⚠️ Headers already sent in handleMulterError');
    return next(err);
  }
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        success: false,
        message: 'File too large. Maximum size is 10MB.' 
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ 
        success: false,
        message: 'Unexpected file field.' 
      });
    }
    return res.status(400).json({ 
      success: false,
      message: err.message || 'File upload error' 
    });
  }
  if (err) {
    return res.status(400).json({ 
      success: false,
      message: err.message || 'File upload error' 
    });
  }
  next();
};

// Serve uploaded files
export const getFilePath = (filename: string): string => {
  return path.join(uploadsDir, filename);
};

export const getFileUrl = (filename: string): string => {
  return `/uploads/${filename}`;
};

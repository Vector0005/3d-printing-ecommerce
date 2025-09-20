import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request, Response } from 'express';

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, extension);
    cb(null, `${baseName}-${uniqueSuffix}${extension}`);
  }
});

// File filter for allowed file types
const fileFilter = (req: any, file: any, cb: any) => {
  // Allowed file types for 3D printing
  const allowedTypes = {
    // 3D model files
    '.stl': 'model/stl',
    '.obj': 'model/obj',
    '.ply': 'model/ply',
    '.3mf': 'model/3mf',
    '.amf': 'model/amf',
    // Image files for textures/references
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.bmp': 'image/bmp',
    '.svg': 'image/svg+xml',
    // Design files
    '.dwg': 'application/dwg',
    '.dxf': 'application/dxf',
    '.step': 'application/step',
    '.stp': 'application/step',
    '.iges': 'application/iges',
    '.igs': 'application/iges'
  };

  const extension = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes[extension as keyof typeof allowedTypes]) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${extension} is not allowed. Supported types: ${Object.keys(allowedTypes).join(', ')}`), false);
  }
};

// Configure multer with limits
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
    files: 5 // Maximum 5 files per request
  }
});

// POST /api/upload/design - Upload design files
router.post('/design', upload.array('files', 5), (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({ 
        error: 'No files uploaded',
        message: 'Please select at least one file to upload'
      });
    }

    // Process uploaded files
    const uploadedFiles = files.map(file => {
      const fileInfo = {
        id: Date.now() + Math.random(),
        originalName: file.originalname,
        filename: file.filename,
        size: file.size,
        mimetype: file.mimetype,
        path: `/api/uploads/${file.filename}`,
        uploadedAt: new Date(),
        fileType: getFileType(file.originalname)
      };
      
      return fileInfo;
    });

    // In a real application, you would save file info to database
    // For now, we'll just return the file information
    
    return res.status(201).json({
      message: 'Files uploaded successfully',
      files: uploadedFiles,
      totalFiles: uploadedFiles.length,
      totalSize: uploadedFiles.reduce((sum, file) => sum + file.size, 0)
    });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({ 
      error: 'Upload failed',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

// POST /api/upload/avatar - Upload user avatar
router.post('/avatar', upload.single('avatar'), (req: Request, res: Response) => {
  try {
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({ 
        error: 'No file uploaded',
        message: 'Please select an image file'
      });
    }

    // Validate that it's an image
    if (!file.mimetype.startsWith('image/')) {
      // Delete the uploaded file if it's not an image
      fs.unlinkSync(file.path);
      return res.status(400).json({ 
        error: 'Invalid file type',
        message: 'Only image files are allowed for avatars'
      });
    }

    const avatarInfo = {
      id: Date.now(),
      originalName: file.originalname,
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype,
      path: `/api/uploads/${file.filename}`,
      uploadedAt: new Date()
    };

    return res.status(201).json({
      message: 'Avatar uploaded successfully',
      avatar: avatarInfo
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return res.status(500).json({ 
      error: 'Avatar upload failed',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

// GET /api/upload/files/:userId - Get user's uploaded files
router.get('/files/:userId', (req: Request, res: Response) => {
  try {
    const userId = req.params.userId;
    
    // In a real application, you would fetch from database
    // For now, return mock data
    const userFiles = [
      {
        id: 1,
        originalName: 'custom-phone-case.stl',
        filename: 'custom-phone-case-1642345678901.stl',
        size: 2048576,
        mimetype: 'model/stl',
        path: '/api/uploads/custom-phone-case-1642345678901.stl',
        uploadedAt: new Date('2024-01-15'),
        fileType: '3D Model'
      }
    ];

    return res.json({
      files: userFiles,
      totalFiles: userFiles.length,
      totalSize: userFiles.reduce((sum, file) => sum + file.size, 0)
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch files' });
  }
});

// DELETE /api/upload/files/:fileId - Delete uploaded file
router.delete('/files/:fileId', (req: Request, res: Response) => {
  try {
    const fileId = req.params.fileId;
    
    // In a real application, you would:
    // 1. Verify user owns the file
    // 2. Delete from database
    // 3. Delete physical file
    
    // For now, just return success
    return res.json({ message: 'File deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete file' });
  }
});

// GET /api/upload/analyze/:filename - Analyze 3D model file
router.get('/analyze/:filename', (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    // In a real application, you would use a 3D model analysis library
    // For now, return mock analysis data
    const mockAnalysis = {
      filename,
      fileSize: fs.statSync(filePath).size,
      estimatedPrintTime: '2-4 hours',
      materialUsage: '25-30g',
      complexity: 'Medium',
      printability: 'Good',
      recommendedSettings: {
        layerHeight: '0.2mm',
        infill: '20%',
        supports: 'Required',
        temperature: '210°C'
      },
      estimatedCost: {
        material: 8.50,
        printing: 15.00,
        total: 23.50
      },
      warnings: [],
      suggestions: [
        'Consider adding supports for overhanging parts',
        'Recommended orientation: flat side down'
      ]
    };
    
    return res.json(mockAnalysis);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to analyze file' });
  }
});

// Helper function to determine file type
function getFileType(filename: string): string {
  const extension = path.extname(filename).toLowerCase();
  
  const typeMap: { [key: string]: string } = {
    '.stl': '3D Model',
    '.obj': '3D Model',
    '.ply': '3D Model',
    '.3mf': '3D Model',
    '.amf': '3D Model',
    '.jpg': 'Image',
    '.jpeg': 'Image',
    '.png': 'Image',
    '.gif': 'Image',
    '.bmp': 'Image',
    '.svg': 'Vector Image',
    '.dwg': 'CAD Drawing',
    '.dxf': 'CAD Drawing',
    '.step': 'CAD Model',
    '.stp': 'CAD Model',
    '.iges': 'CAD Model',
    '.igs': 'CAD Model'
  };
  
  return typeMap[extension] || 'Unknown';
}

// Error handling middleware for multer
router.use((error: any, req: Request, res: Response, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large',
        message: 'File size must be less than 50MB'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        error: 'Too many files',
        message: 'Maximum 5 files allowed per upload'
      });
    }
  }
  
  return res.status(400).json({
    error: 'Upload error',
    message: error.message || 'Unknown upload error'
  });
});

export default router;
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { ProjectFile } from '../models/ProjectFile.js';
import { getDBStatus, memoryStore } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '../uploads');

// Ensure uploads folder exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Supported MIME types map to extensions
const MIME_EXT_MAP = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg'
};

/**
 * Upload a project file (Base64 data or raw buffer)
 */
export const uploadFile = async (req, res) => {
  try {
    const projectId = req.params.projectId || req.body.projectId;
    if (!projectId) {
      return res.status(400).json({ success: false, message: 'projectId is required' });
    }

    const {
      data,
      originalName = 'image.png',
      mimeType: clientMime,
      category = 'Scene References',
      caption = '',
      description = '',
      width = 0,
      height = 0,
      screenplayId = null
    } = req.body;

    if (!data) {
      return res.status(400).json({ success: false, message: 'File data is required' });
    }

    // Parse base64
    let buffer;
    let mimeType = clientMime || 'image/png';

    const matches = typeof data === 'string' && data.match(/^data:([A-Za-z0-9-+/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      mimeType = matches[1].toLowerCase();
      buffer = Buffer.from(matches[2], 'base64');
    } else if (typeof data === 'string') {
      buffer = Buffer.from(data, 'base64');
    } else {
      buffer = Buffer.from(data);
    }

    // Validate MIME type
    if (!MIME_EXT_MAP[mimeType]) {
      // Check fallback by file extension
      const ext = path.extname(originalName).replace('.', '').toLowerCase();
      if (ext === 'jpg' || ext === 'jpeg') mimeType = 'image/jpeg';
      else if (ext === 'png') mimeType = 'image/png';
      else if (ext === 'webp') mimeType = 'image/webp';
      else if (ext === 'gif') mimeType = 'image/gif';
      else if (ext === 'svg') mimeType = 'image/svg+xml';
      else {
        return res.status(400).json({
          success: false,
          message: 'Unsupported file type. Please upload a JPEG, PNG, WebP, GIF, or SVG.'
        });
      }
    }

    // Size limit: 25MB
    const maxSizeBytes = 25 * 1024 * 1024;
    if (buffer.length > maxSizeBytes) {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds 25MB limit.'
      });
    }

    // Generate safe unique filename
    const ext = MIME_EXT_MAP[mimeType] || 'png';
    const randomHex = crypto.randomBytes(6).toString('hex');
    const safeBaseName = originalName
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 30);
    const filename = `file_${Date.now()}_${safeBaseName}_${randomHex}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, filename);

    // Save to disk
    fs.writeFileSync(filePath, buffer);

    const relativeUrl = `/uploads/${filename}`;
    const userId = req.user?._id || (mongoose.isValidObjectId(req.user?.id) ? req.user.id : null);
    const validProjectId = mongoose.isValidObjectId(projectId) ? projectId : new mongoose.Types.ObjectId();

    let fileRecord;
    if (getDBStatus()) {
      fileRecord = await ProjectFile.create({
        projectId: validProjectId,
        screenplayId: mongoose.isValidObjectId(screenplayId) ? screenplayId : null,
        originalName,
        filename,
        url: relativeUrl,
        mimeType,
        fileSize: buffer.length,
        width: Number(width) || 0,
        height: Number(height) || 0,
        category,
        caption,
        description,
        uploadedBy: userId
      });
    } else {
      // In-memory fallback
      fileRecord = {
        _id: 'file_' + Date.now() + '_' + randomHex,
        projectId: projectId.toString(),
        screenplayId: screenplayId ? screenplayId.toString() : null,
        originalName,
        filename,
        url: relativeUrl,
        mimeType,
        fileSize: buffer.length,
        width: Number(width) || 0,
        height: Number(height) || 0,
        category,
        caption,
        description,
        uploadedBy: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      if (!memoryStore.files) memoryStore.files = [];
      memoryStore.files.push(fileRecord);
    }

    return res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      file: {
        ...fileRecord.toObject ? fileRecord.toObject() : fileRecord,
        fileId: fileRecord._id
      }
    });
  } catch (error) {
    console.error('[FileUpload Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to upload file',
      error: error.message
    });
  }
};

/**
 * Get all files for a project
 */
export const getProjectFiles = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { category, search } = req.query;

    if (!projectId) {
      return res.status(400).json({ success: false, message: 'projectId is required' });
    }

    let files = [];
    if (getDBStatus()) {
      const query = {};
      if (mongoose.isValidObjectId(projectId)) {
        query.projectId = projectId;
      }

      if (category && category !== 'All') {
        query.category = category;
      }

      if (search) {
        query.$or = [
          { originalName: { $regex: search, $options: 'i' } },
          { caption: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      files = await ProjectFile.find(query).sort({ createdAt: -1 });
    } else {
      files = (memoryStore.files || []).filter((f) => {
        const matchesProject = !projectId || f.projectId === projectId || f.projectId?.toString() === projectId;
        const matchesCategory = !category || category === 'All' || f.category === category;
        const matchesSearch = !search ||
          f.originalName?.toLowerCase().includes(search.toLowerCase()) ||
          f.caption?.toLowerCase().includes(search.toLowerCase());
        return matchesProject && matchesCategory && matchesSearch;
      });
    }

    return res.json({
      success: true,
      count: files.length,
      files: files.map((f) => ({
        ...f.toObject ? f.toObject() : f,
        fileId: f._id
      }))
    });
  } catch (error) {
    console.error('[GetFiles Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve project files',
      error: error.message
    });
  }
};

/**
 * Get single file metadata
 */
export const getFileById = async (req, res) => {
  try {
    const { fileId } = req.params;

    let file = null;
    if (getDBStatus() && mongoose.isValidObjectId(fileId)) {
      file = await ProjectFile.findById(fileId);
    } else {
      file = (memoryStore.files || []).find((f) => f._id === fileId || f.fileId === fileId);
    }

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    return res.json({
      success: true,
      file: {
        ...file.toObject ? file.toObject() : file,
        fileId: file._id
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update file details (caption, description, category)
 */
export const updateFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const { caption, description, category } = req.body;

    let updated = null;
    if (getDBStatus() && mongoose.isValidObjectId(fileId)) {
      updated = await ProjectFile.findByIdAndUpdate(
        fileId,
        {
          ...(caption !== undefined ? { caption } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(category ? { category } : {})
        },
        { new: true }
      );
    } else {
      const idx = (memoryStore.files || []).findIndex((f) => f._id === fileId);
      if (idx !== -1) {
        memoryStore.files[idx] = {
          ...memoryStore.files[idx],
          ...(caption !== undefined ? { caption } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(category ? { category } : {}),
          updatedAt: new Date()
        };
        updated = memoryStore.files[idx];
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    return res.json({
      success: true,
      message: 'File updated successfully',
      file: {
        ...updated.toObject ? updated.toObject() : updated,
        fileId: updated._id
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Delete a file record and local file
 */
export const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    let file = null;
    if (getDBStatus() && mongoose.isValidObjectId(fileId)) {
      file = await ProjectFile.findByIdAndDelete(fileId);
    } else {
      const idx = (memoryStore.files || []).findIndex((f) => f._id === fileId);
      if (idx !== -1) {
        file = memoryStore.files.splice(idx, 1)[0];
      }
    }

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    // Try to remove from disk
    if (file.filename) {
      const p = path.join(UPLOADS_DIR, file.filename);
      if (fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
        } catch (e) {
          console.warn('Could not remove file from disk:', e.message);
        }
      }
    }

    return res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Serve raw image binary directly (fail-safe for proxy)
 */
export const serveRawFile = async (req, res) => {
  try {
    const { filename } = req.params;
    // Prevent path traversal
    const safeFilename = path.basename(filename);
    const filePath = path.join(UPLOADS_DIR, safeFilename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).send('File not found');
    }

    const ext = path.extname(safeFilename).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml'
    };

    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    return res.status(500).send('Error streaming file');
  }
};

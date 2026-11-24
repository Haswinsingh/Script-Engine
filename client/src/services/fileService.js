import { api, API_BASE_URL } from './api';

/**
 * Resolves a backend image path to a full accessible URL
 */
export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  // If Vite proxy is running, relative path '/uploads/...' works directly
  // Otherwise prefix with host if needed
  return url;
};

/**
 * Upload a file for a project
 */
export const uploadProjectFile = async (projectId, {
  file,
  data,
  originalName,
  mimeType,
  category = 'Scene References',
  caption = '',
  description = '',
  width = 0,
  height = 0,
  screenplayId = null
}) => {
  let fileData = data;
  let fileName = originalName || 'image.png';
  let detectedMime = mimeType || 'image/png';

  // If a File object was passed, convert to Base64
  if (file && (!data || !fileData)) {
    fileName = file.name;
    detectedMime = file.type || 'image/png';
    fileData = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  }

  const payload = {
    projectId,
    screenplayId,
    data: fileData,
    originalName: fileName,
    mimeType: detectedMime,
    category,
    caption,
    description,
    width,
    height
  };

  const response = await api.post(`/projects/${projectId}/files/upload`, payload);
  return response.file;
};

/**
 * Retrieve files for a project
 */
export const getProjectFiles = async (projectId, params = {}) => {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params.search) {
    query.set('search', params.search);
  }

  const qs = query.toString();
  const endpoint = `/projects/${projectId}/files${qs ? `?${qs}` : ''}`;
  const response = await api.get(endpoint);
  return response.files || [];
};

/**
 * Update file metadata
 */
export const updateProjectFile = async (fileId, updates) => {
  const response = await api.put(`/files/${fileId}`, updates);
  return response.file;
};

/**
 * Delete a file
 */
export const deleteProjectFile = async (fileId) => {
  return await api.delete(`/files/${fileId}`);
};

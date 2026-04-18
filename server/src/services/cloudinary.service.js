const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

/**
 * Upload a single image buffer to Cloudinary.
 * @param {Buffer} buffer - Image buffer from multer
 * @param {string} folder - Cloudinary folder name
 * @returns {Promise<{public_id: string, url: string}>}
 */
const uploadImage = (buffer, folder = 'ecommerce') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) {
          reject(new ApiError(500, `Image upload failed: ${error.message}`));
        } else {
          resolve({
            public_id: result.public_id,
            url: result.secure_url,
          });
        }
      }
    );
    stream.end(buffer);
  });
};

/**
 * Upload multiple image buffers to Cloudinary in parallel.
 * @param {Buffer[]} buffers - Array of image buffers
 * @param {string} folder - Cloudinary folder name
 * @returns {Promise<Array<{public_id: string, url: string}>>}
 */
const uploadMultiple = async (buffers, folder = 'ecommerce') => {
  const uploads = buffers.map((buffer) => uploadImage(buffer, folder));
  return Promise.all(uploads);
};

/**
 * Delete an image from Cloudinary by public_id.
 * @param {string} publicId - Cloudinary public_id
 */
const deleteImage = async (publicId) => {
  if (!publicId || publicId === 'google_avatar') return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Failed to delete image ${publicId}: ${error.message}`);
  }
};

/**
 * Delete multiple images from Cloudinary.
 * @param {string[]} publicIds - Array of Cloudinary public_ids
 */
const deleteMultiple = async (publicIds) => {
  const deletions = publicIds
    .filter((id) => id && id !== 'google_avatar')
    .map((id) => deleteImage(id));
  await Promise.all(deletions);
};

module.exports = {
  uploadImage,
  uploadMultiple,
  deleteImage,
  deleteMultiple,
};

import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, storage } from '../firebase';

const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_BASE64_BYTES = 300 * 1024; // 300 KB cap for Firestore fallback
const MAX_IMAGE_WIDTH = 800;

let lastUploadMethod = null;
let storageUnavailable = false;

export function getLastUploadMethod() {
  return lastUploadMethod;
}

export function validateImageFile(file) {
  if (!file) {
    return 'Please select an image file.';
  }
  if (!file.type || !file.type.startsWith('image/')) {
    return 'Only image files are allowed (JPG, PNG, WebP, or GIF).';
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return 'This photo is larger than 5MB. Please choose a smaller image.';
  }
  return '';
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function approxDataUrlBytes(dataUrl) {
  const base64Part = dataUrl.split(',')[1] || '';
  return Math.ceil((base64Part.length * 3) / 4);
}

/**
 * Compresses an image client-side to max 800px wide, JPEG quality 0.7,
 * stepping down if needed so the resulting base64 data URL stays under 300KB.
 */
export async function compressImageToBase64(file) {
  const img = await loadImageFromFile(file);
  let targetWidth = Math.min(img.naturalWidth || MAX_IMAGE_WIDTH, MAX_IMAGE_WIDTH);
  let targetHeight = Math.round(
    ((img.naturalHeight || targetWidth) * targetWidth) / (img.naturalWidth || targetWidth)
  );

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser does not support image compression.');
  }

  let quality = 0.7;
  let dataUrl = '';

  for (let attempt = 0; attempt < 5; attempt += 1) {
    canvas.width = Math.max(1, targetWidth);
    canvas.height = Math.max(1, targetHeight);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (approxDataUrlBytes(dataUrl) <= MAX_BASE64_BYTES) {
      return dataUrl;
    }

    if (quality > 0.45) {
      quality = Number((quality - 0.12).toFixed(2));
    } else {
      targetWidth = Math.round(targetWidth * 0.78);
      targetHeight = Math.round(targetHeight * 0.78);
    }
  }

  if (approxDataUrlBytes(dataUrl) > MAX_BASE64_BYTES) {
    throw new Error('Image could not be compressed under 300KB. Please choose a simpler photo.');
  }

  return dataUrl;
}

/**
 * Uploads an image via a single entry point:
 * 1. Tries Firebase Storage first (if configured and reachable).
 * 2. Falls back to client-side JPEG compression (<= 800px, quality 0.7, < 300KB)
 *    stored as a base64 string in the Firestore document if Storage is unavailable.
 */
export async function uploadImage(file) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const uid = auth.currentUser?.uid || 'anonymous';

  if (storage && !storageUnavailable) {
    try {
      const safeName = (file.name || 'photo.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileRef = ref(storage, `items/${uid}/${Date.now()}_${safeName}`);

      // Guard against projects where Storage is not provisioned (avoid hanging on CORS/retry)
      const uploadPromise = uploadBytes(fileRef, file, { contentType: file.type }).then(
        (snapshot) => getDownloadURL(snapshot.ref)
      );
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('storage-timeout')), 4500)
      );

      const downloadUrl = await Promise.race([uploadPromise, timeoutPromise]);
      lastUploadMethod = 'storage';
      return downloadUrl;
    } catch {
      // Cache unavailability for this session so subsequent uploads skip the wait
      storageUnavailable = true;
    }
  }

  const base64DataUrl = await compressImageToBase64(file);
  lastUploadMethod = 'base64';
  return base64DataUrl;
}

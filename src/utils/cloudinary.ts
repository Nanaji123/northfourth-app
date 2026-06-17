// src/utils/cloudinary.ts
// Cloudinary REST API upload utility

// IMPORTANT: Replace 'YOUR_CLOUD_NAME' with your actual Cloudinary cloud name.
// It is recommended to use unsigned 'upload_presets' for frontend uploads,
// but since you have an API key/secret, you can generate a signature if doing it from backend.
// For direct frontend uploads without a backend signature, you MUST use an unsigned upload preset.
const CLOUD_NAME = 'dtwqmhzlh';
const UPLOAD_PRESET = 'nothfouth_preset'; // Create this in Cloudinary Dashboard -> Settings -> Upload

export const uploadImageToCloudinary = async (imageUri: string): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'upload.jpg',
    } as any);
    
    // Using unsigned upload preset for secure frontend uploads
    formData.append('upload_preset', UPLOAD_PRESET);
    
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });
    
    const data = await response.json();
    if (data.secure_url) {
      return data.secure_url;
    } else {
      throw new Error(data.error?.message || 'Failed to upload image');
    }
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};

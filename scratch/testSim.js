import fs from 'fs';

let formData = { image_url: 'URL0' };

async function uploadImage(file, folder) {
  return 'URL' + file;
}

async function deleteImage(url) {
  console.log('DELETING:', url);
}

const onSuccess = (newUrl) => {
  formData = { ...formData, image_url: newUrl };
  console.log('State updated to:', formData);
};

const handleImageUpload = async (file, folder, oldUrl, onSuccess) => {
  const newUrl = await uploadImage(file, folder);
  onSuccess(newUrl);
  if (oldUrl && oldUrl !== newUrl) {
    await deleteImage(oldUrl).catch(console.error);
  }
};

async function simulate() {
  console.log('Initial state:', formData);
  
  // User uploads 1
  let currentOldUrl = formData.image_url;
  await handleImageUpload(1, 'folder', currentOldUrl, onSuccess);
  
  // User uploads 2 without saving
  currentOldUrl = formData.image_url;
  await handleImageUpload(2, 'folder', currentOldUrl, onSuccess);
}

simulate().catch(console.error);

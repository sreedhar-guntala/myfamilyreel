export const processImageToBlob = (
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality: number
): Promise<File> => {
  return new Promise(async (resolve, reject) => {
    try {
      const img = await createImageFromFile(file);
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round(height * (maxWidth / width));
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round(width * (maxHeight / height));
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Could not get canvas context'));

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Canvas toBlob failed.'));
          const newFile = new File([blob], file.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(newFile);
        },
        'image/jpeg',
        quality
      );
    } catch (error) {
      reject(error);
    }
  });
};

export const blobToDataURL = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

export const createImageFromFile = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result !== 'string') {
        return reject(new Error('FileReader did not return a string.'));
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const generateVideoThumbnail = (videoFile: File): Promise<File> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const reader = new FileReader();

    reader.onload = (event) => {
      if (typeof event.target?.result !== 'string') {
        return reject(new Error('FileReader did not return a string.'));
      }
      video.src = event.target.result;
    };
    reader.onerror = reject;

    video.onloadedmetadata = () => {
      video.currentTime = 1; // Seek to 1 second into the video
    };

    video.onseeked = () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Could not get canvas context'));
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Canvas toBlob for video thumbnail failed.'));
          const thumbnailFile = new File([blob], `${videoFile.name}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(thumbnailFile);
        },
        'image/jpeg',
        0.8 // Quality
      );
    };

    video.onerror = (e) => {
      reject(new Error(`Video error: ${video.error?.message || 'Unknown error'}`));
    };

    reader.readAsDataURL(videoFile);
  });
};

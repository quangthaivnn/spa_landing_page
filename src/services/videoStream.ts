
/**
 * Dịch vụ upload video lên Cloudflare Stream
 * Kết hợp API backend để lấy upload URL bảo mật
 */

export async function uploadVideo(file: File, folder: string = 'landing/videos'): Promise<{ url: string; uid: string }> {
  if (!file) throw new Error('Chưa chọn file video.');

  const WORKER_BASE = import.meta.env.VITE_R2_UPLOAD_BASE_URL;

  try {
    // Tải trực tiếp lên R2 thông qua Worker (Giống như cách làm với ảnh)
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const res = await fetch(`${WORKER_BASE}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      throw new Error('Lỗi khi tải video lên R2.');
    }

    const data = await res.json();
    
    // Trả về URL của file trên R2
    return { 
      url: data.url, 
      uid: data.key // Dùng key làm UID tạm thời
    };
  } catch (err: any) {
    console.error('Video Upload Error:', err);
    throw new Error(err.message || 'Có lỗi xảy ra khi xử lý video.');
  }
}

/**
 * Kiểm tra xem một URL có phải là Cloudflare Stream không
 */
export function isCloudflareStream(url: string): boolean {
  return url.includes('videodelivery.net') || url.includes('cloudflarestream.com');
}

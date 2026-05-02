const DEFAULT_R2_BASE_URL = import.meta.env.VITE_R2_UPLOAD_BASE_URL || 'https://spa-management-system-cloudflare-r2.quangthaivnn.workers.dev';
const UPLOAD_PATH = import.meta.env.VITE_R2_UPLOAD_PATH || '/upload';

export async function uploadImage(file: File, folder: string = 'landing'): Promise<string> {
  if (!file) throw new Error('Chưa có file ảnh.');
  
  const baseUrl = DEFAULT_R2_BASE_URL;
  const url = `${baseUrl}${UPLOAD_PATH}`;

  const form = new FormData();
  form.append('file', file, file.name || 'image');
  form.append('folder', folder);

  const res = await fetch(url, {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Upload file thất bại (${res.status}). ${text}`.trim());
  }

  const data = await res.json();
  const uploadedUrl = data?.url || data?.result?.url || data?.data?.url;
  
  if (!uploadedUrl) {
    throw new Error('Không tìm thấy URL file trong kết quả trả về.');
  }

  return uploadedUrl;
}

function extractR2KeyFromUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const pathname = u.pathname || '';
    const keyPath = pathname.startsWith('/r2/') ? pathname.replace(/^\/r2\//, '') : pathname.replace(/^\/+/, '');
    if (!keyPath) return null;
    return keyPath
      .split('/')
      .map((s) => decodeURIComponent(s))
      .join('/');
  } catch {
    return null;
  }
}

export async function deleteImage(url: string): Promise<boolean> {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) return false;
  
  const key = extractR2KeyFromUrl(url);
  const targets: string[] = [];

  // Mục tiêu 1: Theo cấu hình mặc định
  const base = DEFAULT_R2_BASE_URL.replace(/\/+$/, '');
  targets.push(`${base}/delete-image`);

  // Mục tiêu 2: Theo chính domain của bức ảnh
  try {
    const byImageOrigin = new URL(url);
    const byImageOriginTarget = `${byImageOrigin.origin}/delete-image`;
    if (!targets.includes(byImageOriginTarget)) targets.push(byImageOriginTarget);
  } catch (e) { /* noop */ }

  let lastError = '';
  for (const deleteUrl of targets) {
    try {
      const payload = key ? { key } : { url };
      const res = await fetch(deleteUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        console.log(`Đã xóa ảnh thành công tại ${deleteUrl}:`, key || url);
        return true;
      }
      
      const body = await res.text().catch(() => '');
      lastError = body || `HTTP ${res.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  console.error(`Xóa file R2 thất bại sau khi thử ${targets.length} endpoints. Lỗi cuối: ${lastError}`);
  throw new Error(`Không thể xóa file cũ trên R2. Lỗi: ${lastError}`);
}

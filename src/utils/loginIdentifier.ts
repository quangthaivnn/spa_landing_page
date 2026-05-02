/**
 * Supabase Auth dùng Email/Password. SĐT / username được ánh xạ sang email kỹ thuật.
 * Đồng bộ logic từ Spa-Management-System.
 */
const envPhoneDomain = import.meta.env.VITE_PHONE_EMAIL_DOMAIN?.trim().toLowerCase();
const envUsernameDomain = import.meta.env.VITE_USERNAME_EMAIL_DOMAIN?.trim().toLowerCase();

export const PHONE_EMAIL_DOMAIN = (envPhoneDomain || 'phone.spa.local').replace(/^@+/, '');
export const USERNAME_EMAIL_DOMAIN = (envUsernameDomain || 'username.spa.local').replace(/^@+/, '');

/** Chuẩn hóa dãy số VN (84...) hoặc null nếu không hợp lệ. */
export function normalizeVnPhoneDigits(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 9) return null;

  if (digits.startsWith('84')) {
    if (digits.length >= 11 && digits.length <= 12) return digits;
    return null;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `84${digits.slice(1)}`;
  }
  if (digits.length === 9 && /^[3-9]/.test(digits)) {
    return `84${digits}`;
  }
  return null;
}

export function formatVnPhoneDisplay(normalized: string): string {
  if (!normalized.startsWith('84') || normalized.length < 11) return normalized;
  return `0${normalized.slice(2)}`;
}

/** Tên đăng nhập: chữ thường, số, gạch dưới, 2–32 ký tự. */
export function normalizeLoginUsername(raw: string): string | null {
  const s = raw.trim().toLowerCase().replace(/\s+/g, '');
  if (!/^[a-z0-9_]{2,32}$/.test(s)) return null;
  return s;
}

export function usernameToAuthEmail(loginUsername: string): string {
  return `${normalizeLoginUsername(loginUsername) ?? loginUsername}@${USERNAME_EMAIL_DOMAIN}`;
}

export type ResolvedLogin =
  | {
      ok: true;
      authEmail: string;
      displayLogin: string;
      phoneNormalized?: string;
      /** Chỉ khi đăng nhập bằng username (không phải email/SĐT). */
      loginUsername?: string;
    }
  | { ok: false; message: string };

/**
 * Email (có @) / SĐT VN / hoặc username (chữ, số, _) → email dùng cho Supabase Auth.
 * Thứ tự: email → SĐT hợp lệ → username.
 */
export function resolveLoginIdentifier(raw: string): ResolvedLogin {
  const s = raw.trim();
  if (!s) {
    return { ok: false, message: 'Nhập email, số điện thoại hoặc tên đăng nhập.' };
  }

  if (s.includes('@')) {
    const email = s.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, message: 'Email không hợp lệ.' };
    }
    return { ok: true, authEmail: email, displayLogin: s.trim() };
  }

  const phone = normalizeVnPhoneDigits(s);
  if (phone) {
    return {
      ok: true,
      authEmail: `${phone}@${PHONE_EMAIL_DOMAIN}`,
      displayLogin: formatVnPhoneDisplay(phone),
      phoneNormalized: phone,
    };
  }

  const loginUsername = normalizeLoginUsername(s);
  if (loginUsername) {
    return {
      ok: true,
      authEmail: `${loginUsername}@${USERNAME_EMAIL_DOMAIN}`,
      displayLogin: loginUsername,
      loginUsername,
    };
  }

  return {
    ok: false,
    message: 'Không đúng định dạng email, số điện thoại (VD: 0901234567) hoặc tên đăng nhập (VD: admin, lan_recep).',
  };
}

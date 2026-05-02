/**
 * Cấu hình tên các bảng trong Database Supabase
 * Có thể thay đổi prefix hoặc tên bảng tại đây
 */

const PREFIX = 'landing_';

export const TABLES = {
  PREFIX: PREFIX,
  HERO: `${PREFIX}hero`,
  ROADMAP: `${PREFIX}roadmap`,
  TESTIMONIALS: `${PREFIX}testimonials`,
  CONTACTS: `${PREFIX}contacts`,
  COMBOS: `${PREFIX}combos`,
  RESULTS: `${PREFIX}results`,
  
  // Các bảng lõi từ hệ thống quản lý Spa (không dùng prefix landing_)
  SERVICES: 'services',
  APP_SETTINGS: 'app_settings',
  USERS: 'users',
  STAFF: 'staff',
  CUSTOMERS: 'customers',
};

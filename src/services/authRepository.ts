import { AdminUserRecord } from '../types/auth';
import { computePasswordDigest } from '../utils/authLogic';

const USERS_STORAGE_KEY = 'demirtas_aydinlatma_users_v1';

export interface DemoCredentialHint {
  fullName: string;
  roleLabel: string;
  username: string;
  demoPass: string;
  summary: string;
}

export const DEMO_LOGIN_HINTS: DemoCredentialHint[] = [
  {
    fullName: 'Ceyhun Demirtaş',
    roleLabel: 'Süper Admin',
    username: 'admin',
    demoPass: 'demirtas2026',
    summary: 'Tam yetki (Katalog, SEO, Kullanıcılar)',
  },
  {
    fullName: 'Mağaza Ekibi',
    roleLabel: 'Mağaza / Katalog',
    username: 'katalog',
    demoPass: 'katalog123',
    summary: 'Ürün ve kategori yönetimi (SEO kapalı)',
  },
  {
    fullName: 'Ali Yılmaz',
    roleLabel: 'Çırak / Ürün Girişi',
    username: 'cirak',
    demoPass: 'cirak123',
    summary: 'Yalnızca ürün ekleme ve silme',
  },
];

function getDefaultUsers(): AdminUserRecord[] {
  return [
    {
      id: 'usr-super-admin',
      fullName: 'Ceyhun Demirtaş',
      username: 'admin',
      email: 'admin@demirtasaydinlatma.com',
      passwordDigest: computePasswordDigest('demirtas2026'),
      roleLabel: 'Süper Admin',
      isSuperAdmin: true,
      permissions: {
        manageProducts: true,
        deleteProducts: true,
        manageCategories: true,
        manageSeo: true,
      },
      createdAt: '2026-01-01',
    },
    {
      id: 'usr-store-catalog',
      fullName: 'Mağaza Ekibi',
      username: 'katalog',
      email: 'katalog@demirtasaydinlatma.com',
      passwordDigest: computePasswordDigest('katalog123'),
      roleLabel: 'Mağaza / Katalog',
      isSuperAdmin: false,
      permissions: {
        manageProducts: true,
        deleteProducts: true,
        manageCategories: true,
        manageSeo: false,
      },
      createdAt: '2026-01-12',
    },
    {
      id: 'usr-apprentice',
      fullName: 'Ali Yılmaz',
      username: 'cirak',
      email: 'cirak@demirtasaydinlatma.com',
      passwordDigest: computePasswordDigest('cirak123'),
      roleLabel: 'Çırak / Ürün Girişi',
      isSuperAdmin: false,
      permissions: {
        manageProducts: true,
        deleteProducts: true,
        manageCategories: false,
        manageSeo: false,
      },
      createdAt: '2026-02-04',
    },
  ];
}

/**
 * Clean auth/user store interface structured so local mock accounts can be
 * replaced directly with Supabase Auth & user_roles table later.
 */
export const authRepository = {
  loadUsers(): AdminUserRecord[] {
    if (typeof window === 'undefined') return getDefaultUsers();
    try {
      const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
      if (!raw) return getDefaultUsers();
      const parsed = JSON.parse(raw) as AdminUserRecord[];
      if (!Array.isArray(parsed) || parsed.length === 0) return getDefaultUsers();
      return parsed;
    } catch {
      return getDefaultUsers();
    }
  },

  saveUsers(users: AdminUserRecord[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // Ignore storage quota errors
    }
  },

  resetUsers(): AdminUserRecord[] {
    const fresh = getDefaultUsers();
    this.saveUsers(fresh);
    return fresh;
  },
};

import {
  AdminSection,
  AdminSessionUser,
  AdminUserRecord,
  PermissionKey,
  UserPermissions,
} from '../types/auth';
import { ValidationResult } from '../types/catalog';

const DEMO_SALT = 'da_rbac_v1:';

/**
 * Deterministic lightweight digest used strictly for client-side preview data.
 * Replace with Supabase Auth (server-side password hashing) in production.
 */
export function computePasswordDigest(rawPassword: string): string {
  const input = `${DEMO_SALT}${rawPassword}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (
    (h2 >>> 0).toString(16).padStart(8, '0') +
    (h1 >>> 0).toString(16).padStart(8, '0')
  );
}

export function toSessionUser(record: AdminUserRecord): AdminSessionUser {
  const { passwordDigest: _ignored, ...safeUser } = record;
  return {
    ...safeUser,
    permissions: { ...safeUser.permissions },
  };
}

export function hasPermission(
  user: AdminSessionUser | AdminUserRecord | null | undefined,
  permission: PermissionKey
): boolean {
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return Boolean(user.permissions[permission]);
}

export function canAccessSection(
  user: AdminSessionUser | null | undefined,
  section: AdminSection
): boolean {
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  switch (section) {
    case 'overview':
    case 'products':
      return true;
    case 'categories':
      return hasPermission(user, 'manageCategories');
    case 'seo':
      return hasPermission(user, 'manageSeo');
    case 'users':
      return false;
  }
}

export function authenticateDemoUser(
  users: AdminUserRecord[],
  identifier: string,
  password: string
): AdminSessionUser | null {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId || !password) return null;

  const matched = users.find(
    (u) =>
      u.username.toLowerCase() === cleanId ||
      u.email.toLowerCase() === cleanId
  );
  if (!matched) return null;

  const digest = computePasswordDigest(password);
  if (matched.passwordDigest !== digest) return null;

  return toSessionUser(matched);
}

export function getShortUserName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first || fullName.trim();
}

export function formatProfilePill(user: AdminSessionUser): string {
  return `${getShortUserName(user.fullName)} • ${user.roleLabel}`;
}

export function validateUserInput(
  input: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    roleLabel: string;
  },
  existingUsers: AdminUserRecord[],
  editingId?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.fullName.trim()) {
    errors.fullName = 'Ad soyad alanı zorunludur.';
  }

  const cleanUsername = input.username.trim().toLowerCase();
  if (!cleanUsername) {
    errors.username = 'Kullanıcı adı zorunludur.';
  } else if (!/^[a-z0-9._-]+$/.test(cleanUsername)) {
    errors.username = 'Kullanıcı adı yalnızca harf, rakam, nokta, tire ve alt çizgi içerebilir.';
  } else {
    const duplicate = existingUsers.find(
      (u) => u.username.toLowerCase() === cleanUsername && u.id !== editingId
    );
    if (duplicate) {
      errors.username = 'Bu kullanıcı adı başka bir hesapta kullanılıyor.';
    }
  }

  if (!input.roleLabel.trim()) {
    errors.roleLabel = 'Rol etiketi zorunludur.';
  }

  if (input.email.trim()) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(input.email.trim())) {
      errors.email = 'Geçerli bir e-posta adresi girin.';
    } else {
      const dupEmail = existingUsers.find(
        (u) => u.email.toLowerCase() === input.email.trim().toLowerCase() && u.id !== editingId
      );
      if (dupEmail) {
        errors.email = 'Bu e-posta adresi başka bir hesapta kullanılıyor.';
      }
    }
  }

  if (!editingId && input.password.trim().length < 4) {
    errors.password = 'Şifre en az 4 karakter olmalıdır.';
  } else if (editingId && input.password.length > 0 && input.password.length < 4) {
    errors.password = 'Yeni şifre en az 4 karakter olmalıdır.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function countActivePermissions(
  permissions: UserPermissions,
  isSuperAdmin: boolean
): number {
  if (isSuperAdmin) return 4;
  return Object.values(permissions).filter(Boolean).length;
}

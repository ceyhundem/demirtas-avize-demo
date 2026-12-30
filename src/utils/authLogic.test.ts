import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateDemoUser,
  canAccessSection,
  computePasswordDigest,
  formatProfilePill,
  hasPermission,
  validateUserInput,
} from './authLogic';
import type { AdminUserRecord } from '../types/auth';

const demoUsers: AdminUserRecord[] = [
  {
    id: 'u-super',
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
    id: 'u-catalog',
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
    createdAt: '2026-01-05',
  },
  {
    id: 'u-apprentice',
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
    createdAt: '2026-01-10',
  },
];

test('authenticateDemoUser accepts username or email and omits passwordDigest from session', () => {
  const byUsername = authenticateDemoUser(demoUsers, 'admin', 'demirtas2026');
  assert.ok(byUsername);
  assert.equal(byUsername.fullName, 'Ceyhun Demirtaş');
  assert.equal('passwordDigest' in byUsername, false);

  const byEmail = authenticateDemoUser(demoUsers, 'katalog@demirtasaydinlatma.com', 'katalog123');
  assert.ok(byEmail);
  assert.equal(byEmail.username, 'katalog');

  assert.equal(authenticateDemoUser(demoUsers, 'admin', 'wrongpass'), null);
  assert.equal(authenticateDemoUser(demoUsers, 'unknown', 'demirtas2026'), null);
});

test('permission matrix enforces exact rules for all 3 demo roles', () => {
  const superAdmin = authenticateDemoUser(demoUsers, 'admin', 'demirtas2026')!;
  const catalog = authenticateDemoUser(demoUsers, 'katalog', 'katalog123')!;
  const apprentice = authenticateDemoUser(demoUsers, 'cirak', 'cirak123')!;

  // Süper Admin
  assert.equal(canAccessSection(superAdmin, 'users'), true);
  assert.equal(canAccessSection(superAdmin, 'seo'), true);
  assert.equal(canAccessSection(superAdmin, 'categories'), true);
  assert.equal(hasPermission(superAdmin, 'deleteProducts'), true);

  // Mağaza / Katalog (no SEO, no users)
  assert.equal(canAccessSection(catalog, 'categories'), true);
  assert.equal(canAccessSection(catalog, 'seo'), false);
  assert.equal(canAccessSection(catalog, 'users'), false);
  assert.equal(hasPermission(catalog, 'manageSeo'), false);

  // Çırak / Ürün Girişi (products add/delete only, no categories, no SEO, no users)
  assert.equal(hasPermission(apprentice, 'manageProducts'), true);
  assert.equal(hasPermission(apprentice, 'deleteProducts'), true);
  assert.equal(canAccessSection(apprentice, 'categories'), false);
  assert.equal(canAccessSection(apprentice, 'seo'), false);
  assert.equal(canAccessSection(apprentice, 'users'), false);
});

test('formatProfilePill formats first name and role label', () => {
  const superAdmin = authenticateDemoUser(demoUsers, 'admin', 'demirtas2026')!;
  assert.equal(formatProfilePill(superAdmin), 'Ceyhun • Süper Admin');
});

test('validateUserInput rejects duplicates and short passwords on create', () => {
  const invalid = validateUserInput(
    {
      fullName: '',
      username: 'admin',
      email: 'not-an-email',
      password: '12',
      roleLabel: '',
    },
    demoUsers
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.username);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);
  assert.ok(invalid.errors.roleLabel);

  const editWithoutPassword = validateUserInput(
    {
      fullName: 'Ceyhun Demirtaş',
      username: 'admin',
      email: 'admin@demirtasaydinlatma.com',
      password: '',
      roleLabel: 'Süper Admin',
    },
    demoUsers,
    'u-super'
  );
  assert.equal(editWithoutPassword.valid, true);
});

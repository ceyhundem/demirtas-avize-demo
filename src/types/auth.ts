export interface UserPermissions {
  /** Ürün Ekleme & Düzenleme */
  manageProducts: boolean;
  /** Ürün Silme */
  deleteProducts: boolean;
  /** Kategori Yönetimi */
  manageCategories: boolean;
  /** SEO Ayarları & SEO Merkezi */
  manageSeo: boolean;
}

export type PermissionKey = keyof UserPermissions;

export interface AdminUserRecord {
  id: string;
  fullName: string;
  username: string;
  email: string;
  passwordDigest: string;
  roleLabel: string;
  isSuperAdmin: boolean;
  permissions: UserPermissions;
  createdAt: string;
}

/** Public session representation — omits credential digest */
export type AdminSessionUser = Omit<AdminUserRecord, 'passwordDigest'>;

export const PERMISSION_DEFINITIONS: Array<{
  key: PermissionKey;
  label: string;
  description: string;
}> = [
  {
    key: 'manageProducts',
    label: 'Ürün Ekleme & Düzenleme',
    description: 'Yeni ürün ekleyebilir ve mevcut ürün bilgilerini güncelleyebilir.',
  },
  {
    key: 'deleteProducts',
    label: 'Ürün Silme',
    description: 'Ürün tablosundan model silebilir.',
  },
  {
    key: 'manageCategories',
    label: 'Kategori Yönetimi',
    description: 'Kategoriler sayfasına erişebilir; kategori ekleyip düzenleyip silebilir.',
  },
  {
    key: 'manageSeo',
    label: 'SEO Ayarları',
    description: 'SEO Merkezi ekranını ve ürün/kategori SEO sekmesini yönetebilir.',
  },
];

export type AdminSection = 'overview' | 'products' | 'categories' | 'seo' | 'users';

import React, { useState } from 'react';
import { Edit3, Plus, Shield, Trash2, X } from 'lucide-react';
import {
  AdminSessionUser,
  AdminUserRecord,
  PERMISSION_DEFINITIONS,
  UserPermissions,
} from '../../types/auth';
import {
  computePasswordDigest,
  countActivePermissions,
  validateUserInput,
} from '../../utils/authLogic';

interface UsersViewProps {
  users: AdminUserRecord[];
  currentUser: AdminSessionUser;
  onSaveUsers: (nextUsers: AdminUserRecord[]) => void;
  onLogActivity: (label: string, detail?: string, action?: 'category_updated' | 'category_added' | 'category_deleted') => void;
  onNotify: (msg: string) => void;
}

interface UserDraft {
  id?: string;
  fullName: string;
  username: string;
  email: string;
  password: string;
  roleLabel: string;
  isSuperAdmin: boolean;
  permissions: UserPermissions;
}

function createEmptyUserDraft(): UserDraft {
  return {
    fullName: '',
    username: '',
    email: '',
    password: '',
    roleLabel: 'Katalog Editörü',
    isSuperAdmin: false,
    permissions: {
      manageProducts: true,
      deleteProducts: false,
      manageCategories: false,
      manageSeo: false,
    },
  };
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  currentUser,
  onSaveUsers,
  onLogActivity,
  onNotify,
}) => {
  const [draft, setDraft] = useState<UserDraft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNewUser = () => {
    setDraft(createEmptyUserDraft());
    setErrors({});
  };

  const openEditUser = (record: AdminUserRecord) => {
    setDraft({
      id: record.id,
      fullName: record.fullName,
      username: record.username,
      email: record.email,
      password: '',
      roleLabel: record.roleLabel,
      isSuperAdmin: record.isSuperAdmin,
      permissions: { ...record.permissions },
    });
    setErrors({});
  };

  const handleTogglePermission = (key: keyof UserPermissions) => {
    if (!draft) return;
    setDraft({
      ...draft,
      permissions: {
        ...draft.permissions,
        [key]: !draft.permissions[key],
      },
    });
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft) return;

    const validation = validateUserInput(
      {
        fullName: draft.fullName,
        username: draft.username,
        email: draft.email,
        password: draft.password,
        roleLabel: draft.roleLabel,
      },
      users,
      draft.id
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const effectivePermissions: UserPermissions = draft.isSuperAdmin
      ? {
          manageProducts: true,
          deleteProducts: true,
          manageCategories: true,
          manageSeo: true,
        }
      : { ...draft.permissions };

    if (draft.id) {
      const next = users.map((u) => {
        if (u.id !== draft.id) return u;
        return {
          ...u,
          fullName: draft.fullName.trim(),
          username: draft.username.trim().toLowerCase(),
          email: draft.email.trim().toLowerCase(),
          passwordDigest: draft.password
            ? computePasswordDigest(draft.password)
            : u.passwordDigest,
          roleLabel: draft.roleLabel.trim(),
          isSuperAdmin: u.id === currentUser.id ? u.isSuperAdmin : draft.isSuperAdmin,
          permissions: effectivePermissions,
        };
      });
      onSaveUsers(next);
      onLogActivity(
        `${draft.fullName.trim()} kullanıcı yetkileri güncellendi`,
        draft.roleLabel.trim()
      );
      onNotify('Kullanıcı bilgileri güncellendi.');
    } else {
      const created: AdminUserRecord = {
        id: `usr-${Date.now()}`,
        fullName: draft.fullName.trim(),
        username: draft.username.trim().toLowerCase(),
        email: draft.email.trim().toLowerCase(),
        passwordDigest: computePasswordDigest(draft.password),
        roleLabel: draft.roleLabel.trim(),
        isSuperAdmin: draft.isSuperAdmin,
        permissions: effectivePermissions,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onSaveUsers([...users, created]);
      onLogActivity(
        `${created.fullName} hesabı oluşturuldu`,
        created.roleLabel,
        'category_added'
      );
      onNotify('Yeni kullanıcı hesabı eklendi.');
    }

    setDraft(null);
    setErrors({});
  };

  const handleDelete = (id: string) => {
    if (id === currentUser.id) return;
    const target = users.find((u) => u.id === id);
    onSaveUsers(users.filter((u) => u.id !== id));
    setConfirmDeleteId(null);
    if (target) {
      onLogActivity(`${target.fullName} hesabı silindi`, target.username, 'category_deleted');
    }
    onNotify('Kullanıcı hesabı silindi.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#1C1D1F]/62">
          Ekip üyeleri için hesap tanımlayın ve hangi bölümlere erişebileceklerini belirleyin.
        </p>

        <button
          type="button"
          onClick={openNewUser}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#161616] bg-[#161616] px-4 text-xs font-medium uppercase tracking-[0.06em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Yeni Kullanıcı</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#E4DFD6] bg-[#FCFBFA]">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E4DFD6] bg-[#F5F3EF]/85 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1C1D1F]/58">
              <th className="px-5 py-3.5">Kullanıcı</th>
              <th className="px-4 py-3.5">Kullanıcı Adı</th>
              <th className="px-4 py-3.5">Rol</th>
              <th className="px-4 py-3.5">Aktif Yetkiler</th>
              <th className="w-48 px-5 py-3.5 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE8E0] text-sm">
            {users.map((record) => {
              const isSelf = record.id === currentUser.id;
              const isConfirming = confirmDeleteId === record.id;
              const activeCount = countActivePermissions(record.permissions, record.isSuperAdmin);
              const initial = record.fullName.trim().charAt(0).toUpperCase() || 'K';

              return (
                <tr key={record.id} className="transition-colors hover:bg-[#F5F3EF]/60">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-xs font-medium ${
                          record.isSuperAdmin
                            ? 'border-[#C9A25E]/40 bg-[#C9A25E]/12 text-[#8E6F3A]'
                            : 'border-[#E4DFD6] bg-[#F5F3EF] text-[#1C1D1F]/75'
                        }`}
                      >
                        {initial}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#1C1D1F]">{record.fullName}</span>
                          {isSelf && (
                            <span className="rounded-sm border border-[#C9A25E]/35 bg-[#C9A25E]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#8E6F3A]">
                              Siz
                            </span>
                          )}
                        </div>
                        {record.email && (
                          <p className="mt-0.5 text-xs text-[#1C1D1F]/48">{record.email}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-[#1C1D1F]/70">
                    {record.username}
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2.5 py-0.5 text-[11px] font-medium text-[#1C1D1F]/80">
                      {record.isSuperAdmin && (
                        <Shield className="h-3 w-3 text-[#8E6F3A]" strokeWidth={1.75} />
                      )}
                      <span>{record.roleLabel}</span>
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {record.isSuperAdmin ? (
                        <span className="inline-flex items-center rounded-sm border border-[#C9A25E]/35 bg-[#C9A25E]/10 px-2 py-0.5 text-[10px] font-medium text-[#8E6F3A]">
                          Tüm yetkiler açık (4/4)
                        </span>
                      ) : activeCount === 0 ? (
                        <span className="inline-flex items-center rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2 py-0.5 text-[10px] text-[#1C1D1F]/50">
                          Salt okunur
                        </span>
                      ) : (
                        PERMISSION_DEFINITIONS.filter((def) => record.permissions[def.key]).map(
                          (def) => (
                            <span
                              key={def.key}
                              className="inline-flex items-center rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2 py-0.5 text-[10px] font-medium text-[#1C1D1F]/75"
                            >
                              {def.label}
                            </span>
                          )
                        )
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {isConfirming ? (
                      <div className="inline-flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => handleDelete(record.id)}
                          className="font-semibold text-[#8B3A3A] hover:underline"
                        >
                          Silmeyi Onayla
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[#1C1D1F]/55 hover:underline"
                        >
                          İptal
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditUser(record)}
                          aria-label={`${record.fullName} düzenle`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD6] bg-white px-3 text-xs font-medium text-[#1C1D1F]/80 transition-colors hover:border-[#C9A25E] hover:text-[#1C1D1F]"
                        >
                          <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} />
                          <span>Düzenle</span>
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(record.id)}
                            aria-label={`${record.fullName} sil`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DFD6] bg-white text-[#1C1D1F]/55 transition-colors hover:border-[#8B3A3A]/50 hover:text-[#8B3A3A]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit User Modal */}
      {draft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={draft.id ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı Oluştur'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161616]/65 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handleSave}
            className="admin-modal-in flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] text-[#1C1D1F] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4DFD6] px-6 py-5">
              <h2 className="admin-serif text-2xl font-normal text-[#1C1D1F]">
                {draft.id ? 'Kullanıcı ve Yetkileri Düzenle' : 'Yeni Kullanıcı Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Kullanıcı formunu kapat"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#1C1D1F]/55 transition-colors hover:bg-[#F5F3EF] hover:text-[#1C1D1F]"
              >
                <X className="h-4.5 w-4.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="usr-fullname" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/78">
                    Ad Soyad *
                  </label>
                  <input
                    id="usr-fullname"
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                    className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 text-sm transition-colors focus:border-[#C9A25E] focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#8B3A3A]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="usr-role" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/78">
                    Rol Etiketi *
                  </label>
                  <input
                    id="usr-role"
                    type="text"
                    value={draft.roleLabel}
                    onChange={(e) => setDraft({ ...draft, roleLabel: e.target.value })}
                    placeholder="Örn: Mağaza / Katalog"
                    className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 text-sm transition-colors focus:border-[#C9A25E] focus:outline-none"
                  />
                  {errors.roleLabel && (
                    <p className="mt-1 text-xs text-[#8B3A3A]">{errors.roleLabel}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="usr-username" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/78">
                    Kullanıcı Adı *
                  </label>
                  <input
                    id="usr-username"
                    type="text"
                    value={draft.username}
                    onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                    placeholder="ornek.kullanici"
                    className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 font-mono text-sm transition-colors focus:border-[#C9A25E] focus:outline-none"
                  />
                  {errors.username && (
                    <p className="mt-1 text-xs text-[#8B3A3A]">{errors.username}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="usr-email" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/78">
                    E-posta (Opsiyonel)
                  </label>
                  <input
                    id="usr-email"
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    placeholder="ekip@demirtasaydinlatma.com"
                    className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 text-sm transition-colors focus:border-[#C9A25E] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#8B3A3A]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="usr-password" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/78">
                  {draft.id ? 'Yeni Şifre (Değiştirmek istemiyorsanız boş bırakın)' : 'Şifre *'}
                </label>
                <input
                  id="usr-password"
                  type="password"
                  value={draft.password}
                  onChange={(e) => setDraft({ ...draft, password: e.target.value })}
                  placeholder={draft.id ? '••••••••' : 'En az 4 karakter'}
                  className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 text-sm transition-colors focus:border-[#C9A25E] focus:outline-none"
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-[#8B3A3A]">{errors.password}</p>
                )}
              </div>

              {/* Granular Permission Checkboxes */}
              <div className="border-t border-[#E4DFD6] pt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1C1D1F]">
                    Erişim Yetkileri
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#1C1D1F]/72">
                    <input
                      type="checkbox"
                      checked={draft.isSuperAdmin}
                      disabled={draft.id === currentUser.id && currentUser.isSuperAdmin}
                      onChange={(e) => setDraft({ ...draft, isSuperAdmin: e.target.checked })}
                      className="h-3.5 w-3.5 accent-[#C9A25E]"
                    />
                    <span>Süper Admin (Tüm yetkiler)</span>
                  </label>
                </div>

                <div className="space-y-2">
                  {PERMISSION_DEFINITIONS.map((def) => {
                    const checked = draft.isSuperAdmin || draft.permissions[def.key];
                    return (
                      <label
                        key={def.key}
                        className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors ${
                          checked
                            ? 'border-[#C9A25E]/60 bg-[#C9A25E]/8'
                            : 'border-[#E4DFD6] bg-[#F5F3EF]/60 hover:border-[#C9A25E]/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={draft.isSuperAdmin}
                          onChange={() => handleTogglePermission(def.key)}
                          className="mt-0.5 h-4 w-4 accent-[#C9A25E]"
                        />
                        <div>
                          <p className="text-xs font-medium text-[#1C1D1F]">{def.label}</p>
                          <p className="mt-0.5 text-[11px] text-[#1C1D1F]/55">
                            {def.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E4DFD6] bg-[#F5F3EF]/70 px-6 py-4">
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="min-h-[38px] rounded-md border border-[#E4DFD6] bg-white px-4 text-xs font-medium text-[#1C1D1F]/80 transition-colors hover:border-[#1C1D1F]/40"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-md border border-[#161616] bg-[#161616] px-5 text-xs font-medium uppercase tracking-[0.08em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

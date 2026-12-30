import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { AdminSessionUser, AdminUserRecord } from '../../types/auth';
import { BRAND_CONTACT } from '../../types/catalog';
import { authenticateDemoUser } from '../../utils/authLogic';
import { DEMO_LOGIN_HINTS } from '../../services/authRepository';

interface AdminLoginScreenProps {
  users: AdminUserRecord[];
  onAuthenticated: (sessionUser: AdminSessionUser) => void;
  onNavigateHome: () => void;
}

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  users,
  onAuthenticated,
  onNavigateHome,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!identifier.trim() || !password) {
      setErrorMessage('Lütfen kullanıcı adı/e-posta ve şifre alanlarını doldurun.');
      return;
    }

    const sessionUser = authenticateDemoUser(users, identifier, password);
    if (!sessionUser) {
      setErrorMessage('Kullanıcı adı veya şifre hatalı. Lütfen bilgilerinizi kontrol edin.');
      return;
    }

    onAuthenticated(sessionUser);
  };

  const applyDemoCredentials = (username: string, demoPass: string) => {
    setIdentifier(username);
    setPassword(demoPass);
    setErrorMessage(null);
  };

  return (
    <div className="admin-modern relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#161616] px-5 py-12 font-sans text-[#EDEBE6]">
      {/* Restrained warm brass gallery glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[380px] w-[680px] -translate-x-1/2 opacity-30 blur-3xl bg-[radial-gradient(ellipse_at_center,rgba(201,162,94,0.48)_0%,rgba(201,162,94,0.1)_48%,rgba(22,22,22,0)_76%)]"
      />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Architectural Brand Lockup */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-[#C9A25E]/60 bg-[#1C1D1F] admin-serif text-lg font-medium tracking-[0.06em] text-[#C9A25E]">
            DA
          </div>
          <p className="admin-serif text-2xl font-normal tracking-[0.14em] text-[#EDEBE6]">
            {BRAND_CONTACT.wordmark}
          </p>
          <span className="mt-2 inline-flex items-center rounded-sm border border-[#C9A25E]/35 bg-[#C9A25E]/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#C9A25E]">
            Yönetim Girişi
          </span>
        </div>

        {/* Refined Warm Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-[#EDEBE6]/12 bg-[#1C1D1F]/95 p-7 shadow-2xl shadow-black/40 sm:p-8"
        >
          <div className="mb-6 flex items-center gap-3 border-b border-[#EDEBE6]/10 pb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C9A25E]/30 bg-[#C9A25E]/10 text-[#C9A25E]">
              <Lock className="h-3.5 w-3.5" strokeWidth={1.6} />
            </span>
            <div>
              <h1 className="admin-serif text-xl font-normal leading-snug text-[#EDEBE6]">
                Yetkili Oturum Açma
              </h1>
              <p className="text-xs text-[#EDEBE6]/55">
                Showroom yönetim merkezine devam edin
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.1em] text-[#EDEBE6]/72"
              >
                Kullanıcı Adı veya E-posta
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin"
                className="w-full rounded-md border border-[#EDEBE6]/15 bg-[#161616] px-3.5 py-2.5 text-sm text-[#EDEBE6] placeholder:text-[#EDEBE6]/30 transition-colors focus:border-[#C9A25E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.1em] text-[#EDEBE6]/72"
              >
                Şifre
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-[#EDEBE6]/15 bg-[#161616] py-2.5 pl-3.5 pr-11 text-sm text-[#EDEBE6] placeholder:text-[#EDEBE6]/30 transition-colors focus:border-[#C9A25E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#EDEBE6]/50 transition-colors hover:text-[#C9A25E]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-md border border-[#9B2C2C]/40 bg-[#9B2C2C]/15 px-3.5 py-2.5 text-xs text-[#F5C2C2]"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#C9A25E] bg-[#C9A25E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#161616] transition-colors duration-200 hover:bg-[#D5B272]"
            >
              Giriş Yap
            </button>
          </div>
        </form>

        {/* Demo Accounts Helper */}
        <div className="mt-5 rounded-lg border border-[#EDEBE6]/10 bg-[#1C1D1F]/70 p-4">
          <p className="mb-3 px-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EDEBE6]/50">
            Test Hesapları · Hızlı Doldur
          </p>
          <div className="space-y-2">
            {DEMO_LOGIN_HINTS.map((hint) => (
              <button
                key={hint.username}
                type="button"
                onClick={() => applyDemoCredentials(hint.username, hint.demoPass)}
                className="flex w-full items-center justify-between gap-3 rounded-md border border-[#EDEBE6]/10 bg-[#161616]/85 px-3.5 py-2.5 text-left transition-colors hover:border-[#C9A25E]/60 hover:bg-[#222325]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#EDEBE6]">
                    {hint.roleLabel}
                  </p>
                  <p className="truncate text-[11px] text-[#EDEBE6]/50">
                    {hint.summary}
                  </p>
                </div>
                <span className="shrink-0 rounded-sm border border-[#C9A25E]/25 bg-[#C9A25E]/10 px-2 py-0.5 font-mono text-[10px] text-[#C9A25E]">
                  {hint.username} / {hint.demoPass}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Return to Public Website */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-[#EDEBE6]/60 transition-colors hover:text-[#C9A25E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Ana Sayfaya Dön</span>
          </button>
        </div>
      </div>
    </div>
  );
};

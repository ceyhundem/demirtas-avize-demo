import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Sparkles } from 'lucide-react';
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
    <div className="admin-modern relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0F1115] px-5 py-12 font-sans text-slate-100">
      {/* Subtle modern ambient mesh glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-25 blur-3xl bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.55)_0%,rgba(217,119,6,0.12)_45%,rgba(15,17,21,0)_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_90%,rgba(99,102,241,0.08)_0%,transparent_42%)]"
      />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Modern Brand Lockup */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-sm font-bold tracking-tight text-[#0F1115] shadow-lg shadow-amber-500/20">
            DA
          </div>
          <p className="text-xl font-semibold tracking-tight text-white">
            {BRAND_CONTACT.brandName}
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-amber-400">
            <Sparkles className="h-3 w-3" strokeWidth={1.75} />
            <span>Yönetim Paneli</span>
          </span>
        </div>

        {/* Modern Glass Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-[#161920]/90 p-7 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8"
        >
          <div className="mb-6 flex items-center gap-2.5 border-b border-white/8 pb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/12 text-amber-400">
              <Lock className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <h1 className="text-sm font-semibold text-white">
                Hesabınızla Oturum Açın
              </h1>
              <p className="text-xs text-slate-400">
                Yetkili hesabınızla devam edin
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="mb-1.5 block text-xs font-medium text-slate-300"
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
                className="w-full rounded-lg border border-white/12 bg-[#0F1115] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-slate-300"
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
                  className="w-full rounded-lg border border-white/12 bg-[#0F1115] py-2.5 pl-3.5 pr-11 text-sm text-white placeholder:text-slate-500 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-[#0F1115] shadow-sm shadow-amber-500/20 transition-all duration-150 hover:bg-amber-400 active:scale-[0.99]"
            >
              Giriş Yap
            </button>
          </div>
        </form>

        {/* Demo Accounts Helper */}
        <div className="mt-5 rounded-2xl border border-white/8 bg-[#161920]/70 p-4 backdrop-blur-md">
          <p className="mb-3 px-1 text-[11px] font-medium tracking-[0.04em] text-slate-400">
            Test Hesapları · Hızlı Doldur
          </p>
          <div className="space-y-2">
            {DEMO_LOGIN_HINTS.map((hint) => (
              <button
                key={hint.username}
                type="button"
                onClick={() => applyDemoCredentials(hint.username, hint.demoPass)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#0F1115]/80 px-3.5 py-2.5 text-left transition-all hover:border-amber-500/50 hover:bg-white/[0.04]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white">
                    {hint.roleLabel}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {hint.summary}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-amber-500/12 px-2.5 py-1 font-mono text-[10px] font-medium text-amber-300">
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
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Ana Sayfaya Dön</span>
          </button>
        </div>
      </div>
    </div>
  );
};

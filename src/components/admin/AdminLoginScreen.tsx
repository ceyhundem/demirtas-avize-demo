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
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#161616] px-5 py-12 text-[#EDEBE6]">
      {/* Restrained warm daylight radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 42% at 50% 24%, rgba(201,162,94,0.14) 0%, rgba(22,22,22,0) 75%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Brand lockup */}
        <div className="mb-8 text-center">
          <p className="font-serif text-2xl font-medium tracking-[0.18em] text-[#EDEBE6] sm:text-[26px]">
            {BRAND_CONTACT.wordmark}
          </p>
          <p className="mt-2 text-xs tracking-[0.18em] text-[#C9A25E]">
            YÖNETİM GİRİŞİ
          </p>
        </div>

        {/* Login Card */}
        <form
          onSubmit={handleSubmit}
          className="border border-[#EDEBE6]/14 bg-[#1C1D1F] p-7 sm:p-9"
        >
          <div className="mb-6 flex items-center gap-2.5 border-b border-[#EDEBE6]/10 pb-4">
            <Lock className="h-4 w-4 text-[#C9A25E]" strokeWidth={1.35} />
            <h1 className="font-sans text-sm font-medium tracking-[0.06em] text-[#EDEBE6]">
              Hesabınızla Oturum Açın
            </h1>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="login-identifier"
                className="mb-1.5 block text-xs tracking-[0.08em] text-[#EDEBE6]/72"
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
                className="w-full border border-[#EDEBE6]/18 bg-[#161616] px-4 py-3 text-sm text-[#EDEBE6] placeholder:text-[#EDEBE6]/30 transition-colors focus:border-[#C9A25E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs tracking-[0.08em] text-[#EDEBE6]/72"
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
                  className="w-full border border-[#EDEBE6]/18 bg-[#161616] py-3 pl-4 pr-11 text-sm text-[#EDEBE6] placeholder:text-[#EDEBE6]/30 transition-colors focus:border-[#C9A25E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#EDEBE6]/45 transition-colors hover:text-[#C9A25E]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.35} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.35} />
                  )}
                </button>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="border border-[#C95C5C]/40 bg-[#C95C5C]/10 px-3.5 py-2.5 text-xs text-[#F5B8B8]"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 flex min-h-[48px] w-full items-center justify-center border border-[#C9A25E] bg-[#C9A25E] px-6 py-3 text-xs font-medium tracking-[0.14em] text-[#161616] transition-colors duration-200 hover:bg-transparent hover:text-[#EDEBE6]"
            >
              GİRİŞ YAP
            </button>
          </div>
        </form>

        {/* Subtle Demo Accounts Helper */}
        <div className="mt-6 border border-[#EDEBE6]/10 bg-[#1C1D1F]/65 p-5">
          <p className="mb-3 text-[11px] tracking-[0.12em] text-[#C9A25E]">
            TEST HESAPLARI (HIZLI DOLDUR)
          </p>
          <div className="space-y-2">
            {DEMO_LOGIN_HINTS.map((hint) => (
              <button
                key={hint.username}
                type="button"
                onClick={() => applyDemoCredentials(hint.username, hint.demoPass)}
                className="flex w-full items-center justify-between gap-3 border border-[#EDEBE6]/10 bg-[#161616]/75 px-3.5 py-2.5 text-left transition-colors hover:border-[#C9A25E]/60"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#EDEBE6]">
                    {hint.roleLabel}
                  </p>
                  <p className="truncate text-[11px] text-[#EDEBE6]/50">
                    {hint.summary}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#C9A25E]/90">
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
            className="inline-flex items-center gap-2 text-xs tracking-[0.08em] text-[#EDEBE6]/55 transition-colors hover:text-[#C9A25E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.35} />
            <span>Ana Sayfaya Dön</span>
          </button>
        </div>
      </div>
    </div>
  );
};

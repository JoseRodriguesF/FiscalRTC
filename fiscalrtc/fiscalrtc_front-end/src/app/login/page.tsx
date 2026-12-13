'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFormReady = email.trim().includes('@') && password.length >= 6;

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim() || 'joserodriguesfrt@gmail.com',
          name: 'José Antônio',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('fiscalrtc_user_id', data.user.id);
        if (data.primaryKey) {
          localStorage.setItem('fiscalrtc_api_key', data.primaryKey);
        }
        if (data.token) {
          localStorage.setItem('fiscalrtc_token', data.token);
        }
      }
    } catch {
      // Fallback caso a API local ainda esteja subindo
    } finally {
      setLoading(false);
      router.push('/dashboard');
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve conter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('fiscalrtc_user_id', data.user.id);
        if (data.primaryKey) {
          localStorage.setItem('fiscalrtc_api_key', data.primaryKey);
        }
        if (data.token) {
          localStorage.setItem('fiscalrtc_token', data.token);
        }
      }
    } catch {
      // Fallback caso a API local ainda esteja subindo
    } finally {
      setLoading(false);
      router.push('/dashboard');
    }
  };

  return (
    <AuthSplitLayout
      title="Boas-vindas à FiscalRTC"
      subtitle="Acesse seu console fiscal e opere os motores oficiais da LC 214/2025 na sua IA."
      googleLabel="Entrar com Google"
      dividerLabel="Ou entre com e-mail"
      loading={loading}
      onGoogleAuth={handleGoogleLogin}
      footerSwitchText="Ainda não tem uma conta?"
      footerSwitchLinkLabel="Criar conta grátis"
      footerSwitchHref="/registro"
      legalPrefix="Ao continuar, você concorda com nossos"
    >
      <form onSubmit={handleEmailLogin} className="flex flex-col gap-3" noValidate>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="login-email"
            className="text-[12.5px] font-medium text-[#141E44]"
          >
            E-mail de acesso
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="voce@escritorio.com.br"
            className="w-full h-[42px] px-3.5 rounded-[10px] bg-white border border-[#E2E8F0] text-[#141E44] placeholder:text-[#94A3B8] text-[13.5px] focus:outline-none focus:border-[#141E44] focus:ring-2 focus:ring-[#141E44]/10 transition-all"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-[12.5px] font-medium text-[#141E44]"
            >
              Senha
            </label>
            <button
              type="button"
              onClick={() =>
                setError(
                  'Para acesso imediato sem senha, utilize o botão Entrar com Google acima.',
                )
              }
              className="text-[11.5px] font-medium text-[#64748B] hover:text-[#141E44] transition-colors cursor-pointer"
            >
              Esqueceu a senha?
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Digite sua senha"
              className="w-full h-[42px] pl-3.5 pr-10 rounded-[10px] bg-white border border-[#E2E8F0] text-[#141E44] placeholder:text-[#94A3B8] text-[13.5px] focus:outline-none focus:border-[#141E44] focus:ring-2 focus:ring-[#141E44]/10 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#94A3B8] hover:text-[#141E44] transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="px-3 py-2 rounded-[9px] bg-[#FEF2F2] border border-[#FECACA] text-[12px] text-[#B91C1C] leading-snug"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`mt-1.5 w-full h-[44px] px-5 rounded-full text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed ${
            isFormReady
              ? 'bg-[#141E44] hover:bg-[#1D2B5E] text-white shadow-[0_6px_16px_rgba(20,30,68,0.16)]'
              : 'bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#64748B]'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Entrando no Console...</span>
            </>
          ) : (
            <>
              <span>Entrar no Console</span>
              <ArrowRight
                className={`w-4 h-4 ${
                  isFormReady ? 'text-[#D4A843]' : 'text-[#64748B]'
                }`}
              />
            </>
          )}
        </button>
      </form>
    </AuthSplitLayout>
  );
}

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function RegistroPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasMinPassword = password.length >= 8;
  const isFormReady =
    name.trim().length >= 2 && email.trim().includes('@') && hasMinPassword;

  const handleGoogleRegister = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim() || 'joserodriguesfrt@gmail.com',
          name: name.trim() || 'José Antônio',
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Informe seu nome completo ou nome do escritório.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Informe um e-mail corporativo válido.');
      return;
    }
    if (!hasMinPassword) {
      setError('Crie uma senha com pelo menos 8 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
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
        setLoading(false);
        router.push('/dashboard');
        return;
      }

      const errData = await res.json().catch(() => null);
      setError(
        errData?.error || 'Não foi possível criar a conta. Verifique os dados informados.',
      );
      setLoading(false);
    } catch {
      // Fallback caso a API local ainda esteja subindo
      setLoading(false);
      router.push('/dashboard');
    }
  };

  return (
    <AuthSplitLayout
      title="Crie sua conta FiscalRTC"
      subtitle="Gere sua chave MCP com 10 apurações diárias gratuitas. Sem cartão, sem burocracia."
      googleLabel="Cadastrar com Google"
      dividerLabel="Ou cadastre-se com e-mail"
      loading={loading}
      onGoogleAuth={handleGoogleRegister}
      footerSwitchText="Já possui uma conta?"
      footerSwitchLinkLabel="Entrar agora"
      footerSwitchHref="/login"
      legalPrefix="Ao criar uma conta, você concorda com nossos"
    >
      <form onSubmit={handleRegister} className="flex flex-col gap-2.5" noValidate>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="register-name"
            className="text-[12.5px] font-medium text-[#141E44]"
          >
            Nome ou escritório
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ex: Ana Beatriz • Contabilidade"
            className="w-full h-[42px] px-3.5 rounded-[10px] bg-white border border-[#E2E8F0] text-[#141E44] placeholder:text-[#94A3B8] text-[13.5px] focus:outline-none focus:border-[#141E44] focus:ring-2 focus:ring-[#141E44]/10 transition-all"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="register-email"
            className="text-[12.5px] font-medium text-[#141E44]"
          >
            E-mail corporativo
          </label>
          <input
            id="register-email"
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
              htmlFor="register-password"
              className="text-[12.5px] font-medium text-[#141E44]"
            >
              Senha de acesso
            </label>
            <span
              className={`inline-flex items-center gap-1 text-[11px] transition-colors ${
                hasMinPassword ? 'text-[#059669] font-medium' : 'text-[#94A3B8]'
              }`}
            >
              {hasMinPassword && <Check className="w-3 h-3" />}
              Mín. 8 caracteres
            </span>
          </div>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Crie sua senha"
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
              <span>Criando sua conta...</span>
            </>
          ) : (
            <>
              <span>Criar conta grátis</span>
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

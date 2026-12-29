"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Language } from "@/types/career";
import { useWijhaPreferences } from "@/state/preferences";

type Mode = "sign-in" | "sign-up" | "forgot" | "reset";

function getAuthRedirectUrl(path: string) {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || window.location.origin
  ).replace(/\/+$/, "");
  return `${siteUrl}${path}`;
}

const copy = {
  fr: {
    signIn: "Se connecter", signUp: "Créer un compte", forgot: "Mot de passe oublié",
    reset: "Réinitialiser le mot de passe", email: "Adresse e-mail", password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe", name: "Nom complet", role: "Type de compte",
    child: "Élève", parent: "Parent", age: "Âge", consent: "J’ai l’autorisation d’un parent ou tuteur.",
    send: "Envoyer", loading: "Chargement…", verify: "Vérifie ton adresse e-mail.",
    signinLink: "Déjà un compte ? Se connecter", signupLink: "Créer un compte",
    forgotLink: "Mot de passe oublié ?", noMatch: "Les mots de passe ne correspondent pas.",
    weak: "Le mot de passe doit contenir au moins 8 caractères.", successReset: "Mot de passe mis à jour.",
    unavailable: "La connexion est temporairement indisponible. Réessaie plus tard.",
    showPassword: "Afficher le mot de passe", hidePassword: "Masquer le mot de passe",
  },
  en: {
    signIn: "Sign in", signUp: "Create account", forgot: "Forgot password",
    reset: "Reset password", email: "Email address", password: "Password",
    confirmPassword: "Confirm password", name: "Full name", role: "Account type",
    child: "Student", parent: "Parent", age: "Age", consent: "I have permission from a parent or guardian.",
    send: "Send", loading: "Loading…", verify: "Check your email to verify your account.",
    signinLink: "Already have an account? Sign in", signupLink: "Create account",
    forgotLink: "Forgot password?", noMatch: "Passwords do not match.",
    weak: "Password must contain at least 8 characters.", successReset: "Password updated.",
    unavailable: "Sign-in is temporarily unavailable. Please try again later.",
    showPassword: "Show password", hidePassword: "Hide password",
  },
  ar: {
    signIn: "تسجيل الدخول", signUp: "إنشاء حساب", forgot: "نسيت كلمة المرور",
    reset: "إعادة تعيين كلمة المرور", email: "البريد الإلكتروني", password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور", name: "الاسم الكامل", role: "نوع الحساب",
    child: "تلميذ", parent: "ولي أمر", age: "العمر", consent: "لدي إذن من ولي أمر أو وصي.",
    send: "إرسال", loading: "جارٍ التحميل…", verify: "تحقق من بريدك الإلكتروني لتأكيد الحساب.",
    signinLink: "لديك حساب؟ تسجيل الدخول", signupLink: "إنشاء حساب",
    forgotLink: "نسيت كلمة المرور؟", noMatch: "كلمتا المرور غير متطابقتين.",
    weak: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.", successReset: "تم تحديث كلمة المرور.",
    unavailable: "تسجيل الدخول غير متاح مؤقتاً. حاول مرة أخرى لاحقاً.",
    showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور",
  },
} satisfies Record<Language, Record<string, string>>;

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="18"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width="18"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {off ? <line x1="4" x2="20" y1="20" y2="4" /> : null}
    </svg>
  );
}

function PasswordField({
  name,
  label,
  autoComplete,
  showLabel,
  hideLabel,
}: {
  name: string;
  label: string;
  autoComplete: string;
  showLabel: string;
  hideLabel: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="auth-password-field">
      <label>
        {label}
        <input
          autoComplete={autoComplete}
          minLength={8}
          name={name}
          required
          type={visible ? "text" : "password"}
        />
      </label>
      <button
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        className="auth-password-toggle"
        onClick={() => setVisible((current) => !current)}
        type="button"
      >
        <EyeIcon off={visible} />
      </button>
    </div>
  );
}

export function AuthForm({ mode, language: providedLanguage }: { mode: Mode; language?: Language }) {
  const preferences = useWijhaPreferences();
  const language = providedLanguage ?? preferences.language;
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = copy[language];
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    try {
      if (
        !process.env.NEXT_PUBLIC_SUPABASE_URL ||
        !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      ) {
        throw new Error(t.unavailable);
      }
      const supabase = createClient();

      if (mode === "forgot") {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: getAuthRedirectUrl(
            "/auth/callback?next=/reset-password",
          ),
        });
        if (authError) throw authError;
        setMessage(t.verify);
        return;
      }

      if (mode === "reset") {
        if (password.length < 8) throw new Error(t.weak);
        if (password !== String(form.get("confirmPassword") ?? "")) throw new Error(t.noMatch);
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setMessage(t.successReset);
        window.setTimeout(() => router.replace("/spaces"), 800);
        return;
      }

      if (password.length < 8) throw new Error(t.weak);
      if (mode === "sign-in") {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        router.replace(searchParams.get("next") || "/spaces");
        router.refresh();
        return;
      }

      const role = String(form.get("role") ?? "child");
      const age = Number(form.get("age") ?? 0);
      const consent = form.get("consent") === "on";
      if (role === "child" && age > 0 && age < 18 && !consent) {
        throw new Error(t.consent);
      }
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl(
            "/auth/callback?next=/sign-in",
          ),
          data: {
            full_name: String(form.get("name") ?? "").trim(),
            role,
            age: age || null,
            preferred_language: language,
            parental_consent: consent,
          },
        },
      });
      if (authError) throw authError;
      if (data.session) router.replace("/spaces");
      else setMessage(t.verify);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.loading);
    } finally {
      setPending(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={submit}>
      {mode === "sign-up" ? (
        <label>{t.name}<input name="name" required minLength={2} autoComplete="name" /></label>
      ) : null}
      {mode !== "reset" ? (
        <label>{t.email}<input name="email" type="email" required autoComplete="email" /></label>
      ) : null}
      {mode !== "forgot" ? (
        <PasswordField
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          hideLabel={t.hidePassword}
          label={t.password}
          name="password"
          showLabel={t.showPassword}
        />
      ) : null}
      {mode === "reset" ? (
        <PasswordField
          autoComplete="new-password"
          hideLabel={t.hidePassword}
          label={t.confirmPassword}
          name="confirmPassword"
          showLabel={t.showPassword}
        />
      ) : null}
      {mode === "sign-up" ? (
        <>
          <label>{t.role}
            <select name="role" defaultValue="child"><option value="child">{t.child}</option><option value="parent">{t.parent}</option></select>
          </label>
          <label>{t.age}<input name="age" type="number" min={6} max={99} required /></label>
          <label className="auth-check"><input name="consent" type="checkbox" /> {t.consent}</label>
        </>
      ) : null}
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
      {message ? <p className="auth-success" role="status">{message}</p> : null}
      <button className="auth-submit" disabled={pending} type="submit">
        {pending ? t.loading : mode === "sign-in" ? t.signIn : mode === "sign-up" ? t.signUp : mode === "forgot" ? t.send : t.reset}
      </button>
      {mode === "sign-in" ? (
        <div className="auth-links"><Link href="/forgot-password">{t.forgotLink}</Link><Link href="/sign-up">{t.signupLink}</Link></div>
      ) : null}
      {mode === "sign-up" ? <div className="auth-links"><Link href="/sign-in">{t.signinLink}</Link></div> : null}
      {mode === "forgot" ? <div className="auth-links"><Link href="/sign-in">{t.signinLink}</Link></div> : null}
    </form>
  );
}

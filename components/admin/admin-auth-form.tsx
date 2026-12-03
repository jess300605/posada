"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/browser";

type Mode = "login" | "signup";
type Message = { tone: "err" | "info"; text: string };

export function AdminAuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setMessage({
          tone: "err",
          text:
            error.code === "email_not_confirmed"
              ? "Confirma tu correo antes de entrar. Revisa tu bandeja de entrada."
              : "Correo o contraseña incorrectos.",
        });
        setBusy(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
      return;
    }

    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
      },
    });
    setBusy(false);
    if (error) {
      setMessage({
        tone: "err",
        text: error.code === "weak_password" ? error.message : "No pudimos crear la cuenta. Intenta de nuevo.",
      });
      return;
    }
    setMessage({
      tone: "info",
      text: "Te enviamos un correo para confirmar tu cuenta. Luego, el administrador debe darte acceso al panel.",
    });
  }

  return (
    <section className="adm-card" aria-labelledby="adm-auth-heading">
      <p className="adm-eyebrow">Posada El Hojuiste</p>
      <h1 id="adm-auth-heading">{isLogin ? "Ingresar al panel" : "Crear cuenta"}</h1>
      <p className="adm-lead">
        {isLogin ? "Solo personal autorizado de la posada." : "Después de confirmar tu correo, pide acceso al administrador."}
      </p>
      <form onSubmit={onSubmit} noValidate>
        <label className="adm-field">
          Correo electrónico
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label className="adm-field">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isLogin ? "current-password" : "new-password"}
            minLength={isLogin ? undefined : 8}
            required
          />
        </label>
        {message && (
          <p className={message.tone === "err" ? "adm-msg err" : "adm-msg info"} role={message.tone === "err" ? "alert" : "status"}>
            {message.text}
          </p>
        )}
        <button className="adm-submit" type="submit" disabled={busy}>
          {busy ? "Un momento…" : isLogin ? "Entrar" : "Crear cuenta"}
        </button>
      </form>
      <p className="adm-links">
        {isLogin ? (
          <>¿Primera vez? <Link href="/admin/registro">Crear cuenta</Link></>
        ) : (
          <>¿Ya tienes cuenta? <Link href="/admin/login">Ingresar</Link></>
        )}
      </p>
    </section>
  );
}

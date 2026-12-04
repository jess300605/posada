"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/browser";

export function AdminAuthForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrorMessage(null);

    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setErrorMessage(
        error.code === "email_not_confirmed"
          ? "Confirma tu correo antes de entrar. Revisa tu bandeja de entrada."
          : "Correo o contraseña incorrectos.",
      );
      setBusy(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <section className="adm-card" aria-labelledby="adm-auth-heading">
      <p className="adm-eyebrow">Posada El Hojuiste</p>
      <h1 id="adm-auth-heading">Ingresar al panel</h1>
      <p className="adm-lead">Solo personal autorizado de la posada.</p>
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
            autoComplete="current-password"
            required
          />
        </label>
        {errorMessage && (
          <p className="adm-msg err" role="alert">
            {errorMessage}
          </p>
        )}
        <button className="adm-submit" type="submit" disabled={busy}>
          {busy ? "Un momento…" : "Entrar"}
        </button>
      </form>
    </section>
  );
}

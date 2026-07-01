import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { CtaButton } from "../components/CtaButton";
import { loginAdmin, useAuth } from "../hooks/useAuth";

export function AdminLoginPage() {
  const { loading, session } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      window.location.assign("/admin");
    }
  }, [session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const { error: loginError } = await loginAdmin(email, password);

    if (loginError) {
      setError(loginError.message);
      setSubmitting(false);
      return;
    }

    window.location.assign("/admin");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-brand-mist px-4 py-10">
      <div className="w-full max-w-md rounded-md border border-neutral-200 bg-white p-6 shadow-soft">
        <a href="/" className="mb-8 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-md bg-brand-green text-sm font-black text-brand-yellow">
            TB
          </span>
          <span>
            <span className="block font-black text-brand-ink">TB Maju Bersama</span>
            <span className="block text-sm font-semibold text-neutral-600">Admin Catalog</span>
          </span>
        </a>

        <h1 className="text-2xl font-black text-brand-ink">Login Admin</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-600">
          Masuk dengan akun admin untuk mengelola katalog.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-bold text-brand-ink">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 h-12 w-full rounded-md border border-neutral-200 bg-neutral-50 px-4 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
            />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-brand-ink">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 h-12 w-full rounded-md border border-neutral-200 bg-neutral-50 px-4 text-sm font-semibold outline-none focus:border-brand-leaf focus:bg-white"
            />
          </label>

          {error ? (
            <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading || submitting}
            className="min-h-12 w-full rounded-md bg-brand-green px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-leaf disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {submitting ? "Memproses..." : "Masuk Dashboard"}
          </button>
        </form>

        <CtaButton href="/" variant="secondary" className="mt-4 w-full">
          Kembali ke Website
        </CtaButton>
      </div>
    </main>
  );
}

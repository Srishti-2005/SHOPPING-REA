"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}

function Login() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/";
  const [mode, setMode] = useState<"local" | "supabase">("local");
  const [email, setEmail] = useState("shopper@shopying.in");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/local")
      .then((r) => r.json())
      .then((d) => {
        if (d.mode === "supabase") setMode("supabase");
      })
      .catch(() => {});
  }, []);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    if (mode === "local") {
      setBusy(false);
      setCode("123456");
      setStep("code");
      return;
    }
    const { error } = await supabaseBrowser().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) return setError(error.message);
    setStep("code");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    if (mode === "local") {
      if (code.trim() !== "123456") {
        setBusy(false);
        return setError("Demo OTP is 123456");
      }
      const res = await fetch("/api/auth/local", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setBusy(false);
      if (!res.ok) return setError("Could not sign in");
      router.replace(next);
      router.refresh();
      return;
    }
    const { error } = await supabaseBrowser().auth.verifyOtp({ email, token: code.trim(), type: "email" });
    setBusy(false);
    if (error) return setError(error.message);
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-sm py-12">
      <h1 className="mb-1 text-2xl font-bold">Sign in to Shopying</h1>
      <p className="mb-6 text-sm text-zinc-600">
        {mode === "local" ? "Quick demo login to place COD/UPI orders and track deliveries." : "We'll email you a one-time code."}
      </p>
      {step === "email" ? (
        <form onSubmit={sendCode} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-12 w-full rounded-lg border border-zinc-300 bg-white px-3"
            aria-label="Email"
          />
          <button disabled={busy} className="h-12 w-full rounded-lg bg-brand font-semibold text-white disabled:opacity-60">
            {busy ? "Sending…" : "Continue"}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-3">
          <p className="text-sm">
            {mode === "local" ? (
              <>
                Demo OTP for <b>{email}</b> is <b>123456</b>.{" "}
              </>
            ) : (
              <>
                Code sent to <b>{email}</b>.{" "}
              </>
            )}
            <button type="button" className="text-brand-700 underline" onClick={() => setStep("email")}>
              Change
            </button>
          </p>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="6-digit code"
            className="h-12 w-full rounded-lg border border-zinc-300 bg-white px-3 tracking-widest"
            aria-label="Code"
          />
          <button disabled={busy} className="h-12 w-full rounded-lg bg-brand font-semibold text-white disabled:opacity-60">
            {busy ? "Checking…" : "Verify & Sign In"}
          </button>
        </form>
      )}
      {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MailCheck, MessageCircle } from "lucide-react";
import { safeRedirectPath } from "@/lib/safe-redirect";

type Channel = "EMAIL_VERIFY" | "PHONE_VERIFY";

// Registration/application flows stash this key right before redirecting here,
// since they already triggered a send server-side. Its presence (not just its
// value) is what tells us a code has already gone out — a login redirect
// never sets it, so without this check a user bounced here from /login would
// land with no code ever sent and no way to know that.
function readStashedDevEmailCode(userId: string): { alreadySent: boolean; code: string | null } {
  if (typeof window === "undefined") return { alreadySent: false, code: null };
  try {
    const raw = sessionStorage.getItem(`wira_dev_codes_${userId}`);
    if (raw === null) return { alreadySent: false, code: null };
    sessionStorage.removeItem(`wira_dev_codes_${userId}`);
    const parsed = JSON.parse(raw);
    return { alreadySent: true, code: parsed.devEmailCode ?? null };
  } catch {
    return { alreadySent: false, code: null };
  }
}

function hasAutoSent(userId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(`wira_verify_autosent_${userId}`) === "1";
  } catch {
    return false;
  }
}

function markAutoSent(userId: string) {
  try {
    sessionStorage.setItem(`wira_verify_autosent_${userId}`, "1");
  } catch {
    // sessionStorage unavailable — worst case the user just uses "Resend code" manually
  }
}

export function VerifyAccountForm({
  userId,
  email,
  phone,
  whatsappAvailable,
  redirect,
  label,
}: {
  userId: string;
  email?: string;
  phone?: string;
  whatsappAvailable: boolean;
  redirect?: string;
  label?: string;
}) {
  const router = useRouter();
  const safeRedirect = safeRedirectPath(redirect);
  const [channel, setChannel] = useState<Channel>("EMAIL_VERIFY");
  const [code, setCode] = useState("");
  const [stashed] = useState(() => readStashedDevEmailCode(userId));
  const [devEmailCode, setDevEmailCode] = useState<string | null>(stashed.code);
  const [devPhoneCode, setDevPhoneCode] = useState<string | null>(null);
  const devCode = channel === "EMAIL_VERIFY" ? devEmailCode : devPhoneCode;
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [switchMessage, setSwitchMessage] = useState("");
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  // A login redirect lands here with no code ever sent (only register/apply
  // send one up front). Without this, the user just sees an empty code box
  // with no indication anything was ever emailed.
  useEffect(() => {
    if (stashed.alreadySent || hasAutoSent(userId)) return;
    markAutoSent(userId);
    (async () => {
      setResending(true);
      try {
        const res = await fetch("/api/auth/resend-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, purpose: "EMAIL_VERIFY" }),
        });
        const data = await res.json();
        if (res.ok) {
          setDevEmailCode(data.devCode ?? null);
          setResendMessage(`A code has been sent to your email${email ? ` (${email})` : ""}.`);
        }
      } catch {
        // Silent — the user can still use the visible "Resend code" button.
      } finally {
        setResending(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  async function switchChannel(target: Channel) {
    setSwitchMessage("");
    setError("");
    setSwitching(true);
    try {
      const res = await fetch("/api/auth/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, purpose: target }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not send the code.");
      if (target === "PHONE_VERIFY") setDevPhoneCode(data.devCode ?? null);
      else setDevEmailCode(data.devCode ?? null);
      setChannel(target);
      setCode("");
      setSwitchMessage(
        target === "PHONE_VERIFY"
          ? `A new code has been sent to your WhatsApp${phone ? ` (${phone})` : ""}.`
          : `A new code has been sent to your email${email ? ` (${email})` : ""}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code.");
    } finally {
      setSwitching(false);
    }
  }

  async function handleResend() {
    setResendMessage("");
    setError("");
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, purpose: channel }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not resend code.");
      if (channel === "PHONE_VERIFY") setDevPhoneCode(data.devCode ?? null);
      else setDevEmailCode(data.devCode ?? null);
      setResendMessage("A new code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code.");
    } finally {
      setResending(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          emailCode: channel === "EMAIL_VERIFY" ? code : undefined,
          phoneCode: channel === "PHONE_VERIFY" ? code : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not verify your account.");
      const dest =
        safeRedirect ??
        (data.user.role === "ADMIN"
          ? "/admin"
          : data.user.role === "PROFESSIONAL"
          ? "/dashboard/professional"
          : data.user.role === "AFFILIATE"
          ? "/dashboard/affiliate"
          : "/dashboard/customer");
      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify your account.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-bold text-navy">Verify your account</h1>
      <p className="mt-1 text-sm text-navy/60">
        {channel === "EMAIL_VERIFY"
          ? `Enter the 6-digit code we sent to your email${email ? ` (${email})` : ""} to activate your account.`
          : `Enter the 6-digit code we sent to your WhatsApp${phone ? ` (${phone})` : ""} to activate your account.`}
      </p>
      {safeRedirect && (
        <p className="mt-3 rounded-xl bg-navy/5 px-4 py-2.5 text-sm text-navy/70">
          {label
            ? `Once verified, we'll take you straight to professionals matching "${label}".`
            : "Once verified, we'll take you straight to your matching professionals."}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-sm font-medium text-navy">
            {channel === "EMAIL_VERIFY" ? (
              <>
                <MailCheck size={15} /> Email code
              </>
            ) : (
              <>
                <MessageCircle size={15} /> WhatsApp code
              </>
            )}
          </label>
          <input
            required
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-center text-lg tracking-[0.3em] outline-none focus:border-orange"
            placeholder="123456"
          />
          {devCode && (
            <p className="mt-1 text-xs text-amber-700">
              Development mode (no {channel === "EMAIL_VERIFY" ? "email" : "WhatsApp"} provider configured) — your
              code is <strong>{devCode}</strong>.
            </p>
          )}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="mt-1 text-xs font-semibold text-orange hover:underline disabled:opacity-60"
          >
            {resending ? "Sending…" : "Resend code"}
          </button>
        </div>

        {resendMessage && <p className="text-sm text-green-600">{resendMessage}</p>}
        {switchMessage && <p className="text-sm text-green-600">{switchMessage}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl wira-gradient-cta py-3 text-sm font-semibold text-navy shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {loading ? "Verifying…" : "Verify & activate account"}
        </button>
      </form>

      {whatsappAvailable && phone && (
        <button
          type="button"
          onClick={() => switchChannel(channel === "EMAIL_VERIFY" ? "PHONE_VERIFY" : "EMAIL_VERIFY")}
          disabled={switching}
          className="mt-4 w-full text-center text-sm font-semibold text-navy/60 hover:text-orange disabled:opacity-60"
        >
          {switching
            ? "Sending…"
            : channel === "EMAIL_VERIFY"
            ? `Didn't get the email? Send the code to WhatsApp instead (${phone})`
            : `Prefer email instead? Send the code to ${email}`}
        </button>
      )}
    </div>
  );
}

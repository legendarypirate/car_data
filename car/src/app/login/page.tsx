"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { pollVerify, startVerify } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { user, setSession } = useAuth();
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "verify">("phone");
  const [sessionId, setSessionId] = useState("");
  const [instruction, setInstruction] = useState("");
  const [smsUri, setSmsUri] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (user) router.replace("/profile");
  }, [user, router]);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  async function onStart(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await startVerify(phone);
      setSessionId(data.sessionId);
      setInstruction(data.displayInstruction);
      setSmsUri(data.smsUri);
      setStep("verify");
      setStatus("PENDING");

      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        try {
          const result = await pollVerify(data.sessionId);
          setStatus(result.sessionStatus);
          if (result.sessionStatus === "VERIFIED" && result.token && result.user) {
            if (pollRef.current) clearInterval(pollRef.current);
            setSession(result.token, result.user);
            router.push("/profile");
          }
        } catch (pollErr) {
          setError(pollErr instanceof Error ? pollErr.message : "Шалгахад алдаа");
        }
      }, 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Эхлүүлж чадсангүй");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-140px)] max-w-lg flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-[#e5eaf1] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#64748b]">
          Нэвтрэх
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#0f172a]">verify.mn баталгаажуулалт</h1>
        <p className="mt-2 text-sm text-[#64748b]">
          Утасны дугаараа баталгаажуулсны дараа профайл, дуудлагын түүх, үнэ тооцооллыг хадгална.
        </p>

        {step === "phone" ? (
          <form onSubmit={onStart} className="mt-6 space-y-4">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-[#475569]">Утас (8 орон)</span>
              <input
                required
                type="tel"
                inputMode="numeric"
                placeholder="99112233"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 8))}
                className="h-11 rounded-xl border border-[#e2e8f0] px-3 outline-none focus:border-[#0b3b24] focus:ring-1 focus:ring-[#0b3b24]"
              />
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-xl bg-[#0b3b24] text-sm font-semibold text-white hover:bg-[#082d1b] disabled:opacity-60"
            >
              {busy ? "Илгээж байна…" : "SMS баталгаажуулалт эхлүүлэх"}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-[#f8fafc] p-4 text-sm leading-7 text-[#334155]">
              {instruction}
            </p>
            {smsUri && (
              <a
                href={smsUri}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[#0b3b24] text-sm font-semibold text-[#0b3b24]"
              >
                SMS нээх
              </a>
            )}
            <p className="text-center text-xs text-[#94a3b8]">
              Төлөв: <span className="font-semibold text-[#64748b]">{status || "PENDING"}</span>
            </p>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="button"
              onClick={() => {
                if (pollRef.current) clearInterval(pollRef.current);
                setStep("phone");
              }}
              className="text-sm font-medium text-[#64748b] underline"
            >
              Буцах
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-[#94a3b8]">
          <Link href="/inventory" className="text-[#0b3b24] hover:underline">
            Машин үзэх
          </Link>
        </p>
      </div>
    </main>
  );
}
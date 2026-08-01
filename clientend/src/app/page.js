"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { HiOutlineAcademicCap, HiOutlineEye, HiOutlineEyeOff } from "react-icons/hi";

import { Button } from "@/components/ui/button";
import { fetchCurrentUser, login } from "@/lib/auth/studentAuth";

export default function StudentLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCurrentUser()
      .then(() => router.replace("/dashboard"))
      .catch(() => {});
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login({ email, password });
      toast.success(`Welcome, ${user.name || user.firstName}`);
      router.replace("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-lg shadow-teal-700/30">
            <HiOutlineAcademicCap className="h-6 w-6" />
          </div>
          <div>
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-slate-900">
              EduManage
            </p>
            <p className="text-sm text-slate-500">Student portal sign-in</p>
          </div>
        </div>

        <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-teal-700 to-teal-900 p-4 text-white">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 animate-floaty">
              <Image src="/student.png" alt="" fill className="object-contain" priority />
            </div>
            <div>
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold leading-snug">
                Your progress, fees, and results — in one place.
              </p>
              <p className="mt-1 text-sm text-teal-100/85">
                Use the email and password set by your coaching center.
              </p>
            </div>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              className="login-input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@email.com"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                className="login-input pr-11"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password"
              >
                {showPassword ? (
                  <HiOutlineEyeOff className="h-5 w-5" />
                ) : (
                  <HiOutlineEye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          ) : null}

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Signing in…" : "Enter portal"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Staff member?{" "}
          <Link
            href={process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3000"}
            className="font-semibold text-teal-700 hover:underline"
          >
            Admin / Teacher login
          </Link>
        </p>
      </div>
    </div>
  );
}

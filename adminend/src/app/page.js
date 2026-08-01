"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { fetchCurrentUser, login } from "@/lib/auth/adminAuth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin");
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
      const user = await login({ email, password, role });
      toast.success(`Welcome, ${user.name}`);
      router.replace("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-layout">
        <div className="login-brand-panel">
          <div className="login-brand-header">
            <div className="login-logo-box">
              <span className="material-symbols-outlined">school</span>
            </div>
            <h1 className="login-brand-title">Smart Coach</h1>
          </div>
          <div className="login-brand-content">
            <div>
              <h2 className="login-brand-heading">Empower your coaching journey.</h2>
              <p className="login-brand-text">
                The ultimate management system for teachers, students, and administrators to track
                progress and achieve excellence.
              </p>
            </div>
            <div className="login-brand-illustration">
              <Image
                src="/mentor_6854607.png"
                alt="Professional coaching illustration"
                width={420}
                height={420}
                priority
              />
            </div>
          </div>
          <div className="login-brand-footer">
            <span>© 2026 EduManage System. All rights reserved. Developed by Golam Azizul Hakim</span>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-container">
            <div className="login-mobile-logo">
              <span className="material-symbols-outlined">school</span>
              <span>Smart Coach</span>
            </div>
            <div className="login-form-header">
              <h2 className="login-form-title">Welcome Back</h2>
              <p className="login-form-subtitle">
                {role === "teacher"
                  ? "Sign in with the teacher email and password created by admin"
                  : "Please enter your details to access your account"}
              </p>
            </div>
            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-role-selector">
                <label>Select your role</label>
                <div className="login-role-tabs">
                  <label>
                    <input
                      type="radio"
                      name="role"
                      value="admin"
                      checked={role === "admin"}
                      onChange={() => setRole("admin")}
                    />
                    <span className="login-role-tab">Admin</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="role"
                      value="teacher"
                      checked={role === "teacher"}
                      onChange={() => setRole("teacher")}
                    />
                    <span className="login-role-tab">Teacher</span>
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="role"
                      value="student"
                      onChange={() => {
                        window.location.href =
                          process.env.NEXT_PUBLIC_CLIENT_URL || "http://localhost:3001";
                      }}
                    />
                    <span className="login-role-tab">Student</span>
                  </label>
                </div>
              </div>

              <div className="login-field-group">
                <label htmlFor="email">Email Address</label>
                <div className="login-input-wrapper">
                  <span className="material-symbols-outlined">mail</span>
                  <input
                    className="login-input"
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@company.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="login-field-group">
                <div className="login-field-row">
                  <label htmlFor="password">Password</label>
                  <a className="login-forgot-link" href="#">
                    Forgot password?
                  </a>
                </div>
                <div className="login-input-wrapper">
                  <span className="material-symbols-outlined">lock</span>
                  <input
                    className="login-input"
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    className="login-password-toggle"
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    <span className="material-symbols-outlined">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              {error ? (
                <p
                  style={{
                    display: "block",
                    background: "#fee2e2",
                    color: "#dc2626",
                    border: "1px solid #fca5a5",
                    borderRadius: "0.5rem",
                    padding: "0.75rem 1rem",
                    fontSize: "0.875rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  {error}
                </p>
              ) : null}

              <button className="login-btn-submit" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>

              <div className="login-divider">
                <span className="login-divider-line" />
                <div className="login-divider-text">
                  <span>Or continue with</span>
                </div>
              </div>

              <button
                className="login-btn-google"
                type="button"
                onClick={() => toast.message("Google sign-in will be added later")}
              >
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Google
              </button>
            </form>
            <p className="login-footer">
              Student?{" "}
              <Link href={process.env.NEXT_PUBLIC_CLIENT_URL || "http://localhost:3001"}>
                Log in to your portal
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

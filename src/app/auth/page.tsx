"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function AuthPage() {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("San Francisco");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (mode === "forgot") {
      setMessage(
        `If an account exists for ${email}, a password reset link has been dispatched.`
      );
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, phone, city, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
      } else {
        await refreshAuth();
        router.push(data.user?.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/renter");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPassword: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshAuth();
        router.push(data.user?.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/renter");
      } else {
        setError(data.error || "Demo login failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:px-8">
      <div className="flex-1 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
              setMessage("");
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
              mode === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
              setMessage("");
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
              mode === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Create Account
          </button>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">
          {mode === "login"
            ? "Welcome back to RentSphere"
            : mode === "register"
            ? "Join RentSphere as a Renter & Owner"
            : "Reset your password"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Use a single account to rent items or list your own assets for income.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
                  <User className="h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Taylor"
                    className="w-full text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1-415-555-0199"
                      className="w-full text-sm focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Primary City
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-transparent text-sm focus:outline-none"
                    >
                      <option value="San Francisco">San Francisco</option>
                      <option value="Austin">Austin</option>
                      <option value="New York">New York</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <Mail className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full text-sm focus:outline-none"
              />
            </div>
          </div>

          {mode !== "forgot" && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Password
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-xs font-medium text-emerald-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
                <Lock className="h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-sm focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : mode === "register"
              ? "Create Account"
              : "Send Reset Link"}
          </button>

          {mode === "forgot" && (
            <button
              type="button"
              onClick={() => setMode("login")}
              className="w-full text-center text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Back to Sign In
            </button>
          )}
        </form>
      </div>

      {/* Quick Demo Accounts */}
      <div className="w-full rounded-3xl border border-slate-200 bg-slate-950 p-7 text-white lg:w-96">
        <div className="flex items-center gap-2 text-emerald-400">
          <KeyRound className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Instant Demo Access
          </span>
        </div>
        <h2 className="mt-2 text-lg font-bold">Explore With Sample Accounts</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Test renter bookings, owner listing management, or platform admin
          controls in one click.
        </p>

        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={() => quickLogin("alex@rentsphere.io", "Demo123!")}
            className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-emerald-500/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Alex Rivera</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                Owner &amp; Renter
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              alex@rentsphere.io &bull; Cameras, Tesla, Sofa
            </p>
          </button>

          <button
            type="button"
            onClick={() => quickLogin("priya@rentsphere.io", "Demo123!")}
            className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-emerald-500/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Priya Nair</span>
              <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                Partner &amp; Renter
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              priya@rentsphere.io &bull; Events, Excavators, SUV
            </p>
          </button>

          <button
            type="button"
            onClick={() => quickLogin("admin@rentsphere.io", "Admin123!")}
            className="w-full rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-amber-500/50"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-bold">
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                Sarah Jenkins
              </span>
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                Platform Admin
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              admin@rentsphere.io &bull; Approvals &amp; Analytics
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}

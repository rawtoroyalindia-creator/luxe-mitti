"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        setStatus({
          type: "success",
          message: "Welcome back! Redirecting to Luxe Mitti...",
        });
        setTimeout(() => router.push("/"), 1000);
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
          },
        });
        if (error) throw error;

        setStatus({
          type: "success",
          message:
            "Account created! Check your email to verify (or sign in directly).",
        });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong. Try again.";
      setStatus({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setStatus({
        type: "error",
        message: "Pehle upar apna email address daalo.",
      });
      return;
    }
    setLoading(true);
    setStatus(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    setLoading(false);

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({
        type: "success",
        message: "Password reset link tumhare email par bhej diya gaya hai!",
      });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#faf6f0] text-[#2c241d] flex items-center justify-center px-6 py-16 overflow-hidden">
      {/* Soft Animated Background Blobs */}
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.35, 0.5, 0.35] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#e6d5b8] blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.25, 0.4, 0.25] }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
        className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#c6a15b]/30 blur-3xl pointer-events-none"
      />

      {/* Back to Home Link */}
      <Link
        href="/"
        className="absolute top-6 left-6 md:top-8 md:left-10 inline-flex items-center gap-2 text-sm font-medium text-[#6e5f52] hover:text-[#2c241d] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md rounded-[2rem] p-8 md:p-10 luxury-glass shadow-[0_20px_60px_rgba(44,36,29,0.08)] border border-[#c6a15b]/30"
      >
        {/* Brand Logo */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-11 h-11 rounded-full gold-gradient flex items-center justify-center shadow-md mb-3">
            <Sparkles className="w-5 h-5 text-[#fffdf9]" />
          </div>
          <h1
            className="text-3xl font-semibold tracking-wide text-[#2c241d]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Luxe <span className="text-[#c6a15b]">Mitti</span>
          </h1>
          <p className="text-sm text-[#6e5f52] mt-1">
            {isLogin
              ? "Sign in to access your saved 3D rooms"
              : "Create your account to start designing"}
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#f0e6d8]/80 border border-[#e6d9c6] mb-7">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setStatus(null);
            }}
            className={`py-2 text-sm font-medium rounded-full transition-all duration-300 ${
              isLogin
                ? "bg-[#fffdf9] text-[#2c241d] shadow-sm"
                : "text-[#6e5f52] hover:text-[#2c241d]"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setStatus(null);
            }}
            className={`py-2 text-sm font-medium rounded-full transition-all duration-300 ${
              !isLogin
                ? "bg-[#fffdf9] text-[#2c241d] shadow-sm"
                : "text-[#6e5f52] hover:text-[#2c241d]"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                key="name-field"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <label className="block text-xs font-medium uppercase tracking-wider text-[#6e5f52] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a6823f]" />
                  <input
                    type="text"
                    required={!isLogin}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Yash Prajapati"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#fffdf9]/90 border border-[#e6d9c6] text-sm text-[#2c241d] placeholder:text-[#6e5f52]/60 focus:outline-none focus:border-[#c6a15b] transition-colors"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6e5f52] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a6823f]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#fffdf9]/90 border border-[#e6d9c6] text-sm text-[#2c241d] placeholder:text-[#6e5f52]/60 focus:outline-none focus:border-[#c6a15b] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[#6e5f52] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a6823f]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-11 py-3 rounded-2xl bg-[#fffdf9]/90 border border-[#e6d9c6] text-sm text-[#2c241d] placeholder:text-[#6e5f52]/60 focus:outline-none focus:border-[#c6a15b] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle Password"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6e5f52] hover:text-[#2c241d]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {isLogin && (
            <div className="text-right">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-medium text-[#a6823f] hover:underline"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] disabled:opacity-70 transition-all duration-300"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {isLogin ? "Sign In" : "Create Account"}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Feedback Banner */}
        <AnimatePresence>
          {status && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mt-5 p-3 rounded-2xl border text-center text-xs font-medium ${
                status.type === "error"
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-[#f0e6d8] border-[#c6a15b]/40 text-[#2c241d]"
              }`}
            >
              {status.message}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
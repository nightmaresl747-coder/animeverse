
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [message, setMessage] = useState("");

  // خلفية الأنمي
  const backgroundStyle = {
    backgroundImage: "url('/images/anime-login-bg.png')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat" as const,
  };

  // التحقق من وجود جلسة سابقة
  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (data.session) {
        router.replace("/");
        return;
      }

      if (error) {
        console.error("Session error:", error);
      }

      setCheckingSession(false);
    }

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        router.replace("/");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  // تسجيل الدخول وإنشاء الحساب
  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;

        router.replace("/");
        router.refresh();

      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        });

        if (error) throw error;

        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setMessage(
            "تم إنشاء حسابك بنجاح! تحقق من بريدك الإلكتروني لتأكيد التسجيل."
          );
        }
      }

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ، حاول مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }

  // شاشة الانتظار
  if (checkingSession) {
    return (
      <main
        style={backgroundStyle}
        className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#090811]"
      >
        <div className="absolute inset-0 z-0 bg-[#090811]/65" />

        <Loader2
          size={45}
          className="relative z-10 animate-spin text-purple-400"
        />
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      style={backgroundStyle}
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-5 py-12 text-white"
    >
      {/* طبقة تعتيم الخلفية */}
      <div className="absolute inset-0 z-0 bg-[#090811]/65" />

      {/* صندوق تسجيل الدخول */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/20 bg-[#151221]/80 p-8 shadow-2xl backdrop-blur-xl">

        {/* LOGO */}
        <a href="/" className="block text-center text-3xl font-black">
          Anime<span className="text-purple-400">Verse</span>
        </a>

        {/* TITLE */}
        <h1 className="mt-10 text-center text-2xl font-black">
          {isLogin ? "مرحباً بعودتك!" : "انضم إلى AnimeVerse"}
        </h1>

        <p className="mt-3 text-center text-sm text-gray-300">
          {isLogin
            ? "سجل الدخول للوصول إلى عالمك المفضل."
            : "أنشئ حسابك وابدأ بتنظيم عالم الأنمي الخاص بك."}
        </p>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-sm text-gray-200">
              البريد الإلكتروني
            </label>

            <input
              type="email"
              dir="ltr"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              className="w-full rounded-xl border border-white/15 bg-[#090811]/70 px-4 py-4 text-left text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="mb-2 block text-sm text-gray-200">
              كلمة المرور
            </label>

            <input
              type="password"
              dir="ltr"
              required
              minLength={6}
              autoComplete={
                isLogin ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="أدخل كلمة المرور"
              className="w-full rounded-xl border border-white/15 bg-[#090811]/70 px-4 py-4 text-left text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          {/* MESSAGE */}
          {message && (
            <p className="rounded-xl border border-purple-400/20 bg-purple-500/10 p-4 text-sm leading-7 text-purple-200">
              {message}
            </p>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-purple-600 py-4 font-bold text-white shadow-lg shadow-purple-900/30 transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "يرجى الانتظار..."
              : isLogin
                ? "تسجيل الدخول"
                : "إنشاء حساب"}
          </button>

        </form>

        {/* SWITCH LOGIN / SIGNUP */}
        <div className="mt-7 text-center text-sm text-gray-300">
          {isLogin
            ? "ليس لديك حساب؟"
            : "لديك حساب بالفعل؟"}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
              setPassword("");
            }}
            className="mr-2 font-bold text-purple-400 transition hover:text-purple-300"
          >
            {isLogin
              ? "إنشاء حساب جديد"
              : "تسجيل الدخول"}
          </button>
        </div>

      </div>
    </main>
  );
}


"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Search,
  Star,
  Bookmark,
  Play,
  Loader2,
  X,
  ChevronLeft,
  Sparkles
} from "lucide-react";

import {
  getAnime,
  searchAnime,
  type Anime
} from "./lib/anime";

import { supabase } from "./lib/supabase";

const categories = [
  "الكل",
  "أكشن",
  "مغامرات",
  "رومانسي",
  "دراما",
  "كوميديا",
  "خيال وفانتازيا",
  "رعب",
  "غموض",
  "رياضة",
  "إيسيكاي",
  "شريحة من الحياة",
  "خيال علمي"
];

const genreIds: Record<string, number> = {
  "أكشن": 1,
  "مغامرات": 2,
  "رومانسي": 22,
  "دراما": 8,
  "كوميديا": 4,
  "خيال وفانتازيا": 10,
  "رعب": 14,
  "غموض": 7,
  "رياضة": 30,
  "إيسيكاي": 1,
  "شريحة من الحياة": 36,
  "خيال علمي": 24
};

export default function Home() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);

  const [anime, setAnime] = useState<Anime[]>([]);
  const [featured, setFeatured] = useState<Anime | null>(null);
  const [selectedAnime, setSelectedAnime] = useState<Anime | null>(null);

  const [category, setCategory] = useState("الكل");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState<number[]>([]);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // التحقق من تسجيل الدخول
  useEffect(() => {
    let active = true;

    async function checkUser() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error || !data.session) {
        router.replace("/login");
        return;
      }

      setCheckingAuth(false);
    }

    checkUser();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  // تحميل الأنمي بعد التأكد من تسجيل الدخول
  useEffect(() => {
    if (!checkingAuth) {
      loadAnime(1, "الكل");
    }
  }, [checkingAuth]);

  async function loadAnime(
    nextPage: number = 1,
    selectedCategory: string = category
  ) {
    setLoading(true);

    try {
      const genreId =
        selectedCategory === "الكل"
          ? undefined
          : genreIds[selectedCategory];

      const data = await getAnime(nextPage, genreId);

      setAnime(current =>
        nextPage === 1
          ? data
          : [
              ...current,
              ...data.filter(
                item =>
                  !current.some(
                    old => old.mal_id === item.mal_id
                  )
              )
            ]
      );

      if (data.length > 0 && nextPage === 1) {
        setFeatured(data[0]);
      }

      setHasMore(data.length > 0);
      setPage(nextPage);

    } catch (error) {
      console.error("Anime loading error:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCategory(item: string) {
    setCategory(item);
    setSearch("");
    setHasMore(true);

    await loadAnime(1, item);
  }

  async function handleSearch(value: string) {
    setSearch(value);

    if (!value.trim()) {
      await loadAnime(1, category);
      return;
    }

    setLoading(true);

    try {
      const results = await searchAnime(value);
      setAnime(results);
      setHasMore(false);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  }

  function toggleSaved(id: number) {
    setSaved(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    );
  }

  // شاشة الانتظار أثناء التحقق من الحساب
  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090811]">
        <Loader2
          size={40}
          className="animate-spin text-purple-400"
        />
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#090811] text-white">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0c0a16]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">

          <a href="#" className="text-2xl font-black">
            Anime<span className="text-purple-400">Verse</span>
          </a>

          <nav className="hidden gap-7 text-sm text-gray-300 md:flex">
            <a href="#">الرئيسية</a>
            <a href="#categories">التصنيفات</a>
            <a href="#anime">مكتبة الأنمي</a>
          </nav>

          <button
            onClick={async () => {
              const { error } = await supabase.auth.signOut();

              if (error) {
                console.error("Logout error:", error);
                return;
              }

              router.replace("/login");
            }}
            className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold hover:bg-purple-500"
          >
            تسجيل الخروج
          </button>

        </div>
      </header>

      {/* HERO */}

      {featured && (
        <section className="relative min-h-[570px] overflow-hidden">

          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                `url(${featured.images.jpg.large_image_url})`
            }}
          />

          <div className="absolute inset-0 bg-black/75" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#090811] via-transparent to-black/30" />

          <div className="relative mx-auto flex min-h-[570px] max-w-7xl items-center px-6 py-20">

            <div className="max-w-2xl">

              <div className="mb-6 flex items-center gap-2 text-purple-300">
                <Sparkles size={20} />
                اكتشف عالم الأنمي
              </div>

              <h1 className="text-5xl font-black md:text-7xl">
                {featured.title}
              </h1>

              <p className="mt-7 line-clamp-4 text-lg leading-9 text-gray-300">
                {featured.synopsis || "اكتشف قصة هذا الأنمي."}
              </p>

              <div className="mt-6 flex flex-wrap gap-5 text-sm">

                <span className="flex items-center gap-2">
                  <Star className="fill-yellow-400 text-yellow-400" />
                  {featured.score ?? "غير متوفر"}
                </span>

                <span>
                  {featured.year ?? "غير محدد"}
                </span>

                <span>
                  {featured.episodes ?? "؟"} حلقة
                </span>

              </div>

              <button
                onClick={() => setSelectedAnime(featured)}
                className="mt-9 flex items-center gap-3 rounded-xl bg-purple-600 px-7 py-4 font-bold hover:bg-purple-500"
              >
                <Play size={19} fill="white" />
                اكتشف التفاصيل
                <ChevronLeft size={18} />
              </button>

            </div>
          </div>
        </section>
      )}

      {!featured && (
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2 className="animate-spin text-purple-400" size={40} />
        </div>
      )}

      {/* CATEGORIES */}

      <section id="categories" className="mx-auto max-w-7xl px-5 py-16">

        <h2 className="mb-4 text-3xl font-black">
          تصفح حسب التصنيف
        </h2>

        <p className="mb-8 text-gray-400">
          اختر التصنيف الذي تحبه واكتشف قائمة الأنميات الخاصة به.
        </p>

        <div className="flex flex-wrap gap-3">

          {categories.map(item => (
            <button
              key={item}
              onClick={() => handleCategory(item)}
              className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
                category === item
                  ? "bg-purple-600 text-white"
                  : "border border-white/10 bg-[#151221] text-gray-400 hover:border-purple-500"
              }`}
            >
              {item}
            </button>
          ))}

        </div>
      </section>

      {/* ANIME LIBRARY */}

      <section id="anime" className="mx-auto max-w-7xl px-5 pb-20">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">

          <div>
            <h2 className="text-3xl font-black">
              {category === "الكل"
                ? "مكتبة الأنمي"
                : `أنميات ${category}`}
            </h2>

            <p className="mt-3 text-sm text-gray-400">
              اكتشف الأعمال والصور والتقييمات والقصص.
            </p>
          </div>

          <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-white/10 bg-[#151221] px-4 py-4">

            <Search size={20} className="text-gray-400" />

            <input
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="ابحث عن أنمي..."
              className="w-full bg-transparent text-sm outline-none"
            />

          </div>
        </div>

        {loading && anime.length === 0 && (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-purple-400" size={40} />
          </div>
        )}

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">

          {anime.map(item => (

            <article
              key={item.mal_id}
              className="group min-w-0 cursor-pointer"
            >

              <div
                onClick={() => setSelectedAnime(item)}
                className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-[#171326]"
              >

                <img
                  src={
                    item.images.jpg.large_image_url ||
                    item.images.jpg.image_url
                  }
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />

                <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-xs">
                  <Star size={13} className="fill-yellow-400 text-yellow-400" />
                  {item.score ?? "N/A"}
                </div>

                <button
                  onClick={e => {
                    e.stopPropagation();
                    toggleSaved(item.mal_id);
                  }}
                  className="absolute left-3 top-3 rounded-lg bg-black/70 p-2"
                  aria-label="إضافة للمفضلة"
                >
                  <Bookmark
                    size={18}
                    fill={
                      saved.includes(item.mal_id)
                        ? "white"
                        : "none"
                    }
                  />
                </button>

              </div>

              <h3
                onClick={() => setSelectedAnime(item)}
                className="mt-3 line-clamp-2 text-sm font-bold hover:text-purple-400"
              >
                {item.title}
              </h3>

              <p className="mt-2 text-xs text-gray-500">
                {item.genres?.slice(0, 2).map(g => g.name).join(" · ")}
              </p>

            </article>

          ))}

        </div>

        {anime.length === 0 && !loading && (
          <p className="py-16 text-center text-gray-400">
            لم يتم العثور على أنميات.
          </p>
        )}

        {!search && hasMore && (
          <div className="mt-12 text-center">

            <button
              onClick={() => loadAnime(page + 1)}
              disabled={loading}
              className="rounded-xl bg-purple-600 px-9 py-4 font-bold hover:bg-purple-500 disabled:opacity-50"
            >
              {loading ? "جار التحميل..." : "تحميل المزيد من الأنميات"}
            </button>

          </div>
        )}

      </section>

      {/* ANIME DETAILS */}

      {selectedAnime && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/90 p-4">

          <div className="relative my-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-[#151221]">

            <button
              onClick={() => setSelectedAnime(null)}
              className="absolute left-4 top-4 z-20 rounded-full bg-black/70 p-3"
              aria-label="إغلاق التفاصيل"
            >
              <X size={22} />
            </button>

            <div className="relative h-64">

              <img
                src={selectedAnime.images.jpg.large_image_url}
                alt={selectedAnime.title}
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#151221] to-transparent" />

            </div>

            <div className="p-7">

              <h2 className="text-3xl font-black">
                {selectedAnime.title}
              </h2>

              <div className="mt-5 flex flex-wrap gap-5 text-sm text-gray-300">

                <span className="flex items-center gap-2">
                  <Star className="fill-yellow-400 text-yellow-400" />
                  {selectedAnime.score ?? "غير متوفر"}
                </span>

                <span>
                  السنة: {selectedAnime.year ?? "غير محددة"}
                </span>

                <span>
                  الحلقات: {selectedAnime.episodes ?? "غير محدد"}
                </span>

                <span>
                  النوع: {selectedAnime.type ?? "غير محدد"}
                </span>

              </div>

              <h3 className="mt-8 text-xl font-bold">
                قصة الأنمي
              </h3>

              <p className="mt-4 leading-9 text-gray-300">
                {selectedAnime.synopsis || "لا توجد قصة متاحة حالياً."}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">

                {selectedAnime.genres?.map(g => (
                  <span
                    key={g.mal_id}
                    className="rounded-lg bg-purple-500/15 px-4 py-2 text-sm text-purple-300"
                  >
                    {g.name}
                  </span>
                ))}

              </div>

            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}

      <footer className="border-t border-white/10 py-10 text-center">

        <h2 className="text-2xl font-black">
          Anime<span className="text-purple-400">Verse</span>
        </h2>

        <p className="mt-3 text-sm text-gray-500">
          عالمك المفضل، في مكان واحد.
        </p>

        <p className="mt-5 text-xs text-gray-600">
          © 2026 AnimeVerse
        </p>

      </footer>

    </main>
  );
}




"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState, useEffect, useRef } from "react";
import { getCurrentUser, isUserLoggedIn, logout } from "@/src/services/authService";
import { platformApi } from "@/src/services/platformService";
import type { ApiRecord } from "@/src/types/apiRecord";

const popularSports = ["Football", "Cricket", "Badminton", "Tennis", "Basketball"];

export default function Navbar() {
  const [scrollY, setScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [user, setUser] = useState<ApiRecord | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const navRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("turf-theme");
    const initialTheme = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = initialTheme;
    setTheme(initialTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("turf-theme", nextTheme);
    setTheme(nextTheme);
  };

  useEffect(() => {
    setUser(isUserLoggedIn() ? getCurrentUser() : null);
    setMobileMenuOpen(false);
    if (pathname === "/dashboard/booking/turfs") {
      setSearchValue(new URLSearchParams(window.location.search).get("q") || "");
    }
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnOutsideTap = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideTap);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideTap);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchValue.trim();
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    const suffix = search.toString();
    router.push(`/dashboard/booking/turfs${suffix ? `?${suffix}` : ""}`);
    window.dispatchEvent(new CustomEvent("catalog-search", { detail: { q: query } }));
    setMobileMenuOpen(false);
  };

  const openNearbySearch = () => {
    router.push("/dashboard/booking/turfs?nearby=1");
    window.dispatchEvent(new Event("catalog-nearby"));
    setMobileMenuOpen(false);
  };

  async function handleLogout() {
    try {
      await platformApi.logout();
    } catch {
      // Clear the local session even if the API is unreachable.
    } finally {
      logout();
      setUser(null);
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
      router.replace("/");
      router.refresh();
    }
  }

  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  if (pathname.startsWith("/business") || pathname.startsWith("/admin")) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&family=Bebas+Neue&display=swap');
        *{box-sizing:border-box;}
        ::-webkit-scrollbar{width:8px}
        ::-webkit-scrollbar-track{background:#f5f7f0}
        ::-webkit-scrollbar-thumb{background:var(--brand-accent);border-radius:99px}

        body { font-family: 'Poppins', sans-serif; background: #f5f7f0; }
        h1, h2, h3, .heading { font-family: 'Bebas Neue', sans-serif; letter-spacing: 1px; font-weight: 700; }

        @property --angle{syntax:'<angle>';initial-value:0deg;inherits:false}
        @keyframes spin{to{--angle:360deg}}
        .neon-border{
          background:conic-gradient(from var(--angle),color-mix(in srgb,var(--brand-accent) 30%,transparent),var(--brand-accent),var(--sage-200),color-mix(in srgb,var(--brand-accent) 30%,transparent) 50%);
          animation:spin 4s linear infinite;padding:2px;border-radius:12px;
        }

        .neon-glow{
          box-shadow: 0 0 20px rgba(255,255,255,.4), 0 0 40px rgba(244,180,0,.2);
        }

        .cta-primary{
          background: var(--brand-accent);
          color: #fffefa;
          position:relative;overflow:hidden;transition:all .3s;
          box-shadow: 0 4px 12px rgba(244,180,0,.15);
        }
        .cta-primary:hover{
          background: var(--brand-accent-hover);
          box-shadow: 0 8px 20px rgba(244,180,0,.2);
          transform: translateY(-2px);
        }

        .cta-secondary{
          border: 2px solid var(--brand-accent);
          color: var(--brand-accent);
          transition: all .3s;
          position: relative;
        }
        .cta-secondary:hover{
          background: rgba(244,180,0,.14);
          box-shadow: 0 4px 12px rgba(255,255,255,.1);
        }

        .glass{
          background: rgba(255,255,255,.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,.1);
        }
      `}</style>

      <nav ref={navRef} className={`fixed top-0 inset-x-0 z-50 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 2xl:px-16 py-3 sm:py-4 transition-all duration-500 ${scrollY > 20 || pathname !== "/" || mobileMenuOpen || profileMenuOpen ? "glass border-b border-white/20" : "bg-transparent"} ${scrollY <= 20 && pathname === "/" && !mobileMenuOpen && !profileMenuOpen ? "nav-over-hero" : ""}`}>
        {/* Logo */}
        <Link href="/" aria-label="TurfVolt home" className="flex shrink-0 items-center hover:opacity-80 transition-opacity">
          <Image
            src={theme === "dark" ? "/TurfVolt Cricket Logo with Batsman.png" : "/TurfVolt Cricket Emblem.png"}
            alt="TurfVolt Cricket"
            width={160}
            height={107}
            priority
            className="h-12 w-[72px] object-contain sm:h-14 sm:w-[84px]"
          />
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden xl:flex items-center gap-8">
          <Link href="/" className="text-sm text-gray-300 hover:text-white transition-colors font-medium">Explore</Link>
          <div className="group relative">
            <button type="button" aria-haspopup="true" className="flex items-center gap-1 text-sm font-medium text-gray-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60">
              Sports
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.09 1.03l-4.25 4.5a.75.75 0 0 1-1.09 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" /></svg>
            </button>
            <div className="invisible pointer-events-none absolute left-0 top-full z-50 min-w-48 translate-y-1 rounded-xl border border-white/15 bg-white p-2 opacity-0 shadow-2xl transition-all group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
              {popularSports.map((sport) => (
                <Link key={sport} href={`/dashboard/booking/turfs?sport=${encodeURIComponent(sport.toLowerCase())}`} className="block rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-white/10 hover:text-white">
                  {sport}
                </Link>
              ))}
            </div>
          </div>
          <Link href="/dashboard/booking/turfs" className="text-sm text-gray-300 hover:text-white transition-colors font-medium">Turfs</Link>
          <Link href="/" className="text-sm text-gray-300 hover:text-white transition-colors font-medium">Pricing</Link>
        </div>

        {/* CTA Buttons */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <form onSubmit={submitSearch} role="search" className="hidden xl:flex items-center rounded-full border border-white/15 bg-white/[.06] px-3 py-2 focus-within:border-lime-300/70">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="mr-2 h-4 w-4 text-gray-400" stroke="currentColor" strokeWidth="2"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" strokeLinecap="round" /></svg>
            <input aria-label="Search turfs" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search turfs" className="w-28 bg-transparent text-sm text-white outline-none placeholder:text-gray-500 xl:w-36" />
            <button aria-label="Submit search" className="text-xs font-semibold text-lime-300">Search</button>
          </form>
          <button type="button" onClick={openNearbySearch} className="hidden xl:inline-flex items-center gap-2 rounded-full border border-lime-300/40 px-3 py-2 text-sm font-semibold text-lime-200 transition hover:bg-lime-300/10">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
            Nearby
          </button>
          {user ? (
            <div className="relative">
              <button
                type="button"
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                title={user.name || "My profile"}
                onClick={() => setProfileMenuOpen((open) => !open)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:border-lime-300 hover:bg-white/20"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M5 20c.6-3.2 3.2-5 7-5s6.4 1.8 7 5" strokeLinecap="round" />
                </svg>
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 top-12 z-50 min-w-48 rounded-xl border border-white/15 bg-white p-2 shadow-2xl">
                  <p className="truncate px-3 py-2 text-xs text-gray-400">{user.name || user.email}</p>
                  <Link onClick={() => setProfileMenuOpen(false)} href="/dashboard" className="block rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10">My profile</Link>
                  <Link onClick={() => setProfileMenuOpen(false)} href="/dashboard#profile-edit" className="block rounded-lg px-3 py-2 text-sm text-white hover:bg-white/10">Edit profile</Link>
                  <button type="button" onClick={handleLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">Log out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-1 sm:flex">
              <Link href="/auth/login" className="text-sm text-gray-300 hover:text-white px-4 py-2 rounded-lg hover:bg-white/10 transition-all font-medium">
                Sign in
              </Link>
              <Link href="/auth/register" className="text-sm text-gray-300 hover:text-white px-4 py-2 rounded-lg hover:bg-white/10 transition-all font-medium">
                Sign up
              </Link>
            </div>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            aria-pressed={theme === "dark"}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-lime-300/40 transition hover:bg-lime-300/10"
          >
            {theme === "light" ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" strokeLinecap="round" />
              </svg>
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-white/15 xl:hidden"
          >
            <span className={`h-0.5 w-full bg-white transition-all ${mobileMenuOpen ? "rotate-45 translate-y-2.5" : ""}`}></span>
            <span className={`h-0.5 w-full bg-white transition-all ${mobileMenuOpen ? "opacity-0" : ""}`}></span>
            <span className={`h-0.5 w-full bg-white transition-all ${mobileMenuOpen ? "-rotate-45 -translate-y-2.5" : ""}`}></span>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-full left-0 right-0 bg-black border-b border-white/20 xl:hidden">
            <div className="flex flex-col gap-4 px-6 py-6">
              <Link onClick={() => setMobileMenuOpen(false)} href="/" className="text-sm text-gray-400 hover:text-white transition-colors">Explore</Link>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm text-gray-400 transition-colors hover:text-white">
                  Sports
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 transition-transform group-open:rotate-180"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.09 1.03l-4.25 4.5a.75.75 0 0 1-1.09 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" /></svg>
                </summary>
                <div className="mt-2 grid grid-cols-2 gap-1 border-l border-white/15 pl-3">
                  {popularSports.map((sport) => (
                    <Link key={sport} onClick={() => setMobileMenuOpen(false)} href={`/dashboard/booking/turfs?sport=${encodeURIComponent(sport.toLowerCase())}`} className="rounded-lg px-3 py-2 text-sm text-gray-400 transition hover:bg-white/10 hover:text-white">
                      {sport}
                    </Link>
                  ))}
                </div>
              </details>
              <Link onClick={() => setMobileMenuOpen(false)} href="/dashboard/booking/turfs" className="text-sm text-gray-400 hover:text-white transition-colors">Turfs / Search</Link>
              <Link onClick={() => setMobileMenuOpen(false)} href="/" className="text-sm text-gray-400 hover:text-white transition-colors">Pricing</Link>
              <form onSubmit={submitSearch} role="search" className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/[.06] px-3 py-2 focus-within:border-lime-300/70">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-gray-400" stroke="currentColor" strokeWidth="2"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" strokeLinecap="round" /></svg>
                <input aria-label="Search turfs" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search turfs" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500" />
                <button className="text-sm font-bold text-lime-300">Search</button>
              </form>
              <button type="button" onClick={openNearbySearch} className="flex items-center gap-2 text-left text-sm font-semibold text-lime-200">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
                Find turfs near me
              </button>
              <hr className="border-gray-700" />
              {user ? (
                <>
                  <Link onClick={() => setMobileMenuOpen(false)} href="/dashboard" className="flex items-center gap-3 text-sm text-gray-400 hover:text-white transition-colors">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.6-3.2 3.2-5 7-5s6.4 1.8 7 5" strokeLinecap="round" /></svg>
                    </span>
                    My profile {user.name ? `· ${user.name}` : ""}
                  </Link>
                  <Link onClick={() => setMobileMenuOpen(false)} href="/dashboard#profile-edit" className="pl-12 text-sm text-gray-400 hover:text-white transition-colors">Edit profile</Link>
                  <button type="button" onClick={handleLogout} className="pl-12 text-left text-sm text-red-300 hover:text-red-200 transition-colors">Log out</button>
                </>
              ) : (
                <>
                  <Link onClick={() => setMobileMenuOpen(false)} href="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors">Sign in</Link>
                  <Link onClick={() => setMobileMenuOpen(false)} href="/auth/register" className="text-sm text-gray-400 hover:text-white transition-colors">Sign up</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}

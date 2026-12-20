"use client";
// Admin page (/de/admin or /en/admin). Only accounts with
// profiles.is_admin = true can use it – the server checks that on every
// request (lib/admin.ts). Not linked anywhere on the website.
//
// Here you can:
//   • read feedback and see which missing cities are asked for most
//   • switch Premium on/off for each user (including yourself)
//   • choose the mode for website visitors without login
//   • give everyone Premium (for tests or a promo)

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Crown, Download, LogOut, RefreshCw, Shield } from "lucide-react";
import { CORE_CITIES } from "@/lib/cities";
import FeedbackAdmin from "@/components/feedback/FeedbackAdmin";
import {
  apiFetch,
  getSession,
  loadPlan,
  saveSession,
  sessionFromToken,
  type PlanInfo,
} from "@/lib/client/session";

type AdminUser = {
  id: string;
  email: string;
  createdAt: string | null;
  lastSignInAt: string | null;
  premium: boolean;
  isAdmin: boolean;
};

type Settings = { guest_plan: "normal" | "premium"; everyone_premium: boolean };

function Switch({
  on,
  busy,
  onChange,
  label,
}: {
  on: boolean;
  busy?: boolean;
  onChange: (on: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={busy}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50 ${
        on ? "bg-amber-500" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${
          on ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

function PlanBadge({ plan }: { plan: "normal" | "premium" }) {
  return plan === "premium" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      <Crown className="size-3.5" aria-hidden /> Premium
    </span>
  ) : (
    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      Normal
    </span>
  );
}

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [loggedInAs, setLoggedInAs] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [me, setMe] = useState<PlanInfo | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [prefetch, setPrefetch] = useState<{ done: number; failed: string[]; running: boolean } | null>(
    null
  );

  // Loads every city (restaurants + gyms) one after another
  async function prefetchAll() {
    const jobs = CORE_CITIES.flatMap((c) =>
      (["restaurant", "gym"] as const).map((category) => ({ city: c, category }))
    );
    const failed: string[] = [];
    setPrefetch({ done: 0, failed, running: true });
    for (let i = 0; i < jobs.length; i++) {
      const { city, category } = jobs[i];
      const res = await apiFetch("/api/admin/osm-prefetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cityId: city.id, category }),
      }).catch(() => null);
      if (!res?.ok) failed.push(`${city.name.en} (${category})`);
      setPrefetch({ done: i + 1, failed: [...failed], running: i + 1 < jobs.length });
    }
  }
  const prefetchTotal = CORE_CITIES.length * 2;

  const load = useCallback(async () => {
    setError(null);
    const plan = await loadPlan(true);
    setMe(plan);
    if (!plan.isAdmin) return;
    const [s, u] = await Promise.all([apiFetch("/api/admin/settings"), apiFetch("/api/admin/users")]);
    if (!s.ok || !u.ok) {
      setError("Could not load the admin data. Did you run supabase/premium.sql?");
      return;
    }
    setSettings(await s.json());
    setUsers((await u.json()).users);
  }, []);

  // The saved login only exists in the browser, so read it after the first render
  useEffect(() => {
    let alive = true;
    Promise.resolve(getSession()).then((s) => {
      if (!alive) return;
      if (s) {
        setLoggedInAs(s.email);
        load();
      }
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [load]);

  async function login(e: FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: email.trim(), password }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.access_token) throw new Error("login failed");
      saveSession(sessionFromToken(data, email.trim()));
      setPassword("");
      setLoggedInAs(data.user?.email ?? email.trim());
      await load();
    } catch {
      setLoginError("Wrong email or password.");
    } finally {
      setLoggingIn(false);
    }
  }

  function logout() {
    saveSession(null);
    setLoggedInAs(null);
    setMe(null);
    setSettings(null);
    setUsers(null);
  }

  async function saveSettings(change: Partial<Settings>) {
    setBusy("settings");
    setError(null);
    const res = await apiFetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change),
    });
    if (res.ok) {
      setSettings(await res.json());
      setMe(await loadPlan(true));
    } else setError("Saving failed. Log in again and retry.");
    setBusy(null);
  }

  async function setPremium(user: AdminUser, premium: boolean) {
    setBusy(user.id);
    setError(null);
    const res = await apiFetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, premium }),
    });
    if (res.ok) {
      setUsers((list) => list?.map((u) => (u.id === user.id ? { ...u, premium } : u)) ?? null);
      setMe(await loadPlan(true));
    } else setError("Saving failed. Log in again and retry.");
    setBusy(null);
  }

  if (!ready) return null;

  const card = "rounded-2xl border border-black/5 bg-white/80 p-5 shadow-sm";
  const myUser = users?.find((u) => u.email.toLowerCase() === (loggedInAs ?? "").toLowerCase());
  const shown = (users ?? []).filter((u) => u.email.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 py-10">
      <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
        <Shield className="size-6 text-primary" aria-hidden /> Admin
      </h1>

      {!loggedInAs && (
        <form onSubmit={login} className={`${card} flex flex-col gap-3`}>
          <p className="text-sm text-slate-500">Log in with your app account.</p>
          <input
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
          {loginError && <p className="text-sm text-red-600">{loginError}</p>}
          <button
            type="submit"
            disabled={loggingIn}
            className="rounded-xl bg-primary px-4 py-3 font-semibold text-white disabled:opacity-60"
          >
            {loggingIn ? "Logging in …" : "Log in"}
          </button>
        </form>
      )}

      {loggedInAs && (
        <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
          <div className="text-sm">
            <p className="font-semibold">{loggedInAs}</p>
            <p className="mt-1 flex items-center gap-2 text-slate-500">
              Your mode right now: {me ? <PlanBadge plan={me.plan} /> : "…"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <RefreshCw className="size-4" aria-hidden /> Reload
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <LogOut className="size-4" aria-hidden /> Log out
            </button>
          </div>
        </div>
      )}

      {myUser && (
        <section className={`${card} flex items-center justify-between gap-4 border-amber-200`}>
          <div>
            <p className="flex items-center gap-2 font-semibold">
              <Crown className="size-5 text-amber-500" aria-hidden /> My Premium
            </p>
            <p className="text-sm text-slate-500">
              Quick test switch for your own account. Then open a page (e.g. Restaurants) to see the mode.
            </p>
          </div>
          <Switch
            label="My Premium"
            on={myUser.premium}
            busy={busy === myUser.id}
            onChange={(on) => setPremium(myUser, on)}
          />
        </section>
      )}

      {me && !me.modesActive && (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          Premium / Normal modes are only active in the Mac app right now. Here everyone gets the
          full (Premium) version. To switch them on everywhere, set premiumModes to &quot;all&quot; in
          lib/features.ts.
        </p>
      )}

      {loggedInAs && me && !me.isAdmin && (
        <p className="rounded-xl bg-red-50 p-4 text-red-700">
          This account is not an admin. Run supabase/premium.sql with your email first.
        </p>
      )}

      {error && <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}

      {settings && (
        <section className={`${card} flex flex-col gap-4`}>
          <h2 className="font-semibold">Global switches</h2>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">Website visitors (not logged in)</p>
              <p className="text-sm text-slate-500">
                Normal = OpenStreetMap, no paid Google calls. Premium = Google photos, ratings and map.
              </p>
            </div>
            <div className="flex shrink-0 rounded-full bg-slate-100 p-1 text-sm font-semibold">
              {(["normal", "premium"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={busy === "settings"}
                  onClick={() => saveSettings({ guest_plan: p })}
                  className={`rounded-full px-3 py-1 capitalize ${
                    settings.guest_plan === p ? "bg-white shadow" : "text-slate-500"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">Premium for everyone</p>
              <p className="text-sm text-slate-500">
                Every logged-in user gets Premium (for tests or a promo). Costs the most API calls.
              </p>
            </div>
            <Switch
              label="Premium for everyone"
              on={settings.everyone_premium}
              busy={busy === "settings"}
              onChange={(on) => saveSettings({ everyone_premium: on })}
            />
          </div>
        </section>
      )}

      {settings && (
        <section className={`${card} flex flex-col gap-3`}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Free map data (Normal mode)</p>
              <p className="text-sm text-slate-500">
                Downloads OpenStreetMap restaurants and gyms for the {CORE_CITIES.length} main cities once (small towns load on first search), so
                Normal searches are instant. Takes a few minutes. Keep this page open. Data is kept 30 days.
              </p>
            </div>
            <button
              type="button"
              disabled={prefetch?.running}
              onClick={prefetchAll}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              <Download className="size-4" aria-hidden />
              {prefetch?.running ? "Loading …" : "Load all cities"}
            </button>
          </div>
          {prefetch && (
            <div className="text-sm">
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${(prefetch.done / prefetchTotal) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-slate-500">
                {prefetch.done} / {prefetchTotal} done
                {prefetch.failed.length > 0 &&
                  ` · failed (press again to retry all): ${prefetch.failed.join(", ")}`}
              </p>
            </div>
          )}
        </section>
      )}

      {me?.isAdmin && <FeedbackAdmin key={loggedInAs ?? ""} cardClass={card} />}

      {users && (
        <section className={`${card} flex flex-col gap-3`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Users ({users.length})</h2>
            <input
              type="search"
              placeholder="Search email"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-44 rounded-xl border border-slate-200 px-3 py-1.5 text-sm"
            />
          </div>
          <ul className="divide-y divide-slate-100">
            {shown.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate font-medium">
                    {u.email}
                    {u.isAdmin && (
                      <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary">
                        Admin
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    Member since {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "?"}
                    {u.lastSignInAt && ` · last login ${new Date(u.lastSignInAt).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <PlanBadge plan={u.premium || settings?.everyone_premium ? "premium" : "normal"} />
                  <Switch
                    label={`Premium for ${u.email}`}
                    on={u.premium}
                    busy={busy === u.id}
                    onChange={(on) => setPremium(u, on)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

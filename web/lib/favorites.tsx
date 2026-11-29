"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMe } from "@/lib/me";
import { signInWithGoogle } from "@/lib/login";
import { api } from "@/lib/api";
import { track } from "@/lib/analytics";

// Favorite dishes are saved to the person's account, so they need to be logged in.

/** Favorites starred on this device by an earlier version of HamEats, before they needed an account. Moved to the account on login. */
const OLD_DEVICE_KEY = "favorite-dishes";
/** A dish starred while logged out: saved once the login comes back from Google. */
const PENDING_KEY = "favorite-pending";


type Favorites = {
  /** False while signed out, or when favorites aren't available (no database). */
  ready: boolean;
  /** "loading" until the person's favorites have arrived. */
  status: "loading" | "ready" | "error";
  favorites: string[];
  isFavorite: (dish: string) => boolean;
  /** Stars or unstars a dish. Signed out, it asks them to log in first (and saves the dish once they have). */
  toggle: (dish: string, source: string) => void;
  /** Shown under the star when saving failed. */
  error: string;
};

const FavoritesContext = createContext<Favorites>({
  ready: false,
  status: "loading",
  favorites: [],
  isFavorite: () => false,
  toggle: () => {},
  error: "",
});

export const useFavorites = () => useContext(FavoritesContext);

/** Dish names compared case-insensitively, since the posted menu sometimes changes a dish's capitalization. */
const sameDish = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function takeLocal(): string[] {
  const dishes: string[] = [];
  try {
    const old: unknown = JSON.parse(localStorage.getItem(OLD_DEVICE_KEY) ?? "[]");
    if (Array.isArray(old)) dishes.push(...old.filter((x): x is string => typeof x === "string"));
    const pending = sessionStorage.getItem(PENDING_KEY);
    if (pending) dishes.push(pending);
  } catch {
    // Storage blocked: nothing to move.
  }
  return dishes;
}

function clearLocal() {
  try {
    localStorage.removeItem(OLD_DEVICE_KEY);
    sessionStorage.removeItem(PENDING_KEY);
  } catch {}
}

/** A dish's place in the change queue: its name compared the way the database compares it. */
const dishKey = (dish: string) => dish.trim().toLowerCase();

/**
 * The signed-in person's favorite dishes, kept in step with their account.
 *
 * The list on screen is a local copy: tapping a star changes it at once, and the change is saved to the database in the
 * background. Each dish has at most one save in flight; taps made meanwhile are remembered and the latest one is sent
 * when that save finishes, so quick double taps can never reach the database out of order. A save that fails puts the
 * dish back the way the database last had it and shows the error under the star.
 */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const me = useMe();
  const signedIn = me.status === "in";
  const signedOut = me.status === "out";
  const [favorites, setFavorites] = useState<string[]>([]);
  const [status, setStatus] = useState<Favorites["status"]>("loading");
  const [error, setError] = useState("");
  const latest = useRef(favorites);
  useEffect(() => {
    latest.current = favorites;
  }, [favorites]);

  /** The list as the database last reported it. */
  const confirmed = useRef<string[]>([]);
  /** Changes made on screen that the database hasn't confirmed yet, by dish. */
  const wanted = useRef(new Map<string, { dish: string; saved: boolean }>());
  /** Dishes with a save on its way to the database. */
  const sending = useRef(new Set<string>());

  /** The database's list with the not-yet-saved changes laid over it: what the screen should show. */
  const withWanted = useCallback((list: string[]) => {
    let out = list;
    for (const [key, w] of wanted.current) {
      out = out.filter((f) => dishKey(f) !== key);
      if (w.saved) out = [...out, w.dish];
    }
    return out;
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    (async () => {
      try {
        // Anything starred on this phone before logging in goes to the account first.
        const local = takeLocal();
        const body = local.length
          ? await api<{ favorites: string[] }>("/api/favorites", "POST", { dishes: local.slice(0, 300) })
          : await api<{ favorites: string[] }>("/api/favorites", "GET");
        if (local.length) {
          clearLocal();
          track("favorites_imported", { count: local.length });
        }
        if (cancelled) return;
        confirmed.current = body.favorites;
        setFavorites(withWanted(body.favorites));
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    const queue = wanted.current;
    const inFlight = sending.current;
    return () => {
      cancelled = true;
      // Logged out: forget them, so the next person to log in on this phone never sees them.
      queue.clear();
      inFlight.clear();
      confirmed.current = [];
      setFavorites([]);
      setStatus("loading");
    };
  }, [signedIn, withWanted]);

  /** Sends the latest change for one dish, then any change made while it was on its way. */
  const send = useCallback((first: string) => {
    const run = (key: string) => {
      const w = wanted.current.get(key);
      if (!w || sending.current.has(key)) return;
      sending.current.add(key);
      api<{ favorites: string[] }>("/api/favorites", "POST", { dish: w.dish, saved: w.saved })
        .then((body) => {
          sending.current.delete(key);
          confirmed.current = body.favorites;
          if (wanted.current.get(key) === w) wanted.current.delete(key);
          // Everything saved: take the database's list, which also picks up changes made on another phone.
          if (!wanted.current.size && !sending.current.size) setFavorites(body.favorites);
          else run(key);
        })
        .catch((e: Error) => {
          sending.current.delete(key);
          wanted.current.delete(key);
          const stored = confirmed.current.find((f) => dishKey(f) === key);
          setFavorites((now) => {
            const without = now.filter((f) => dishKey(f) !== key);
            return stored ? [...without, stored] : without;
          });
          setError(e.message);
        });
    };
    run(first);
  }, []);

  const isFavorite = useCallback((dish: string) => favorites.some((f) => sameDish(f, dish)), [favorites]);

  const toggle = useCallback(
    (dish: string, source: string) => {
      if (signedOut) {
        try {
          sessionStorage.setItem(PENDING_KEY, dish);
        } catch {}
        track("favorite_login_prompt", { dish, source });
        // Opens the login screen with Cici (components/JoinSheets.tsx).
        signInWithGoogle();
        return;
      }
      // Still finding out whether they're logged in: ignore the tap rather than wrongly asking a logged-in person to log in.
      if (!signedIn) return;
      const before = latest.current;
      const match = before.find((f) => sameDish(f, dish));
      const saved = !match;
      const next = saved ? [...before, dish] : before.filter((f) => !sameDish(f, dish));
      latest.current = next;
      setError("");
      setFavorites(next);
      track(saved ? "favorite_added" : "favorite_removed", { dish, source });
      const key = dishKey(dish);
      wanted.current.set(key, { dish: match ?? dish, saved });
      send(key);
    },
    [signedIn, signedOut, send],
  );

  const value = useMemo<Favorites>(
    () => ({ ready: signedIn, status, favorites, isFavorite, toggle, error }),
    [signedIn, status, favorites, isFavorite, toggle, error],
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

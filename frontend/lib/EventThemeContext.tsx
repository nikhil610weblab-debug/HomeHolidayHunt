"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ApiEvent, listEventsRequest } from "./api";
import { ThemeKey, THEME_OPTIONS, themeToCssVars } from "./eventThemes";

const SELECTED_EVENT_STORAGE_KEY = "hhh_selected_event_id";

type EventThemeContextValue = {
  // All events returned by the API (active, upcoming, and past/ended).
  events: ApiEvent[];
  // The event currently driving the site's theme — either the visitor's
  // manual selection, or the default "active" event if they haven't chosen one.
  activeEvent: ApiEvent | null;
  // Lets Near Me / My Tour (or anything else) switch which event's data
  // and theme the visitor is viewing. Persists across reloads.
  selectEvent: (id: string) => void;
  isLoading: boolean;
};

const EventThemeContext = createContext<EventThemeContextValue>({
  events: [],
  activeEvent: null,
  selectEvent: () => {},
  isLoading: true,
});

function isThemeKey(value: string): value is ThemeKey {
  return (THEME_OPTIONS as readonly string[]).includes(value);
}

export function EventThemeProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [activeEvent, setActiveEvent] = useState<ApiEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    listEventsRequest()
      .then((res) => {
        if (cancelled) return;
        setEvents(res.events);

        const storedId =
          typeof window !== "undefined"
            ? window.localStorage.getItem(SELECTED_EVENT_STORAGE_KEY)
            : null;

        const stored = storedId ? res.events.find((e) => e.id === storedId) : undefined;
        const fallback = res.events.find((e) => e.status === "active") ?? res.events[0] ?? null;

        setActiveEvent(stored ?? fallback);
      })
      .catch(() => {
        // No events / request failed — the site just falls back to the
        // default (Christmas) theme baked into globals.css.
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const theme = activeEvent?.theme;
    const vars = themeToCssVars(theme && isThemeKey(theme) ? theme : "christmas");
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [activeEvent]);

  function selectEvent(id: string) {
    const found = events.find((e) => e.id === id);
    if (!found) return;
    setActiveEvent(found);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SELECTED_EVENT_STORAGE_KEY, id);
    }
  }

  const value = useMemo(
    () => ({ events, activeEvent, selectEvent, isLoading }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [events, activeEvent, isLoading]
  );

  return <EventThemeContext.Provider value={value}>{children}</EventThemeContext.Provider>;
}

export function useActiveEvent() {
  return useContext(EventThemeContext);
}
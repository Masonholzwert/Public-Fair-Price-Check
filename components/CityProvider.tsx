"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { DEFAULT_CITY_ID, getCity, type City } from "@/lib/cities";

const STORAGE_KEY = "fair-price-city";             // long-term: the last city
const SESSION_KEY = "fair-price-city-this-visit";  // short-term: chosen in this visit?
const CHANGE_EVENT = "fair-price-city-change";

// Reads the saved city from the browser (or the default if none is saved).
function readCityId(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_CITY_ID;
  } catch {
    return DEFAULT_CITY_ID;
  }
}

// Was a city chosen during this visit? (cleared when the tab is closed)
function readChosenThisVisit(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) !== null;
  } catch {
    return true; // storage blocked: don't show the welcome box
  }
}

// Has the visitor ever chosen a city before? (for the "Continue with …" button)
function readHasSavedCity(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

// Lets React know when the saved city changes (also in other tabs).
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

type CityContextValue = {
  city: City;
  hasChosen: boolean;      // chosen during this visit
  hasSavedCity: boolean;   // chosen at some point before
  setCityId: (id: string) => void;
};

export const CityContext = createContext<CityContextValue | null>(null);

/** Wraps the app and provides the selected city to every page. */
export function CityProvider({ children }: { children: React.ReactNode }) {
  const cityId = useSyncExternalStore(subscribe, readCityId, () => DEFAULT_CITY_ID);
  // On the server we pretend a city was chosen, so the box only appears in the browser
  const hasChosen = useSyncExternalStore(subscribe, readChosenThisVisit, () => true);
  const hasSavedCity = useSyncExternalStore(subscribe, readHasSavedCity, () => false);

  function setCityId(id: string) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Storage blocked (e.g. private mode): the choice just isn't remembered.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <CityContext.Provider
      value={{ city: getCity(cityId), hasChosen, hasSavedCity, setCityId }}
    >
      {children}
    </CityContext.Provider>
  );
}

/** Use this in any component to get or change the selected city. */
export function useCity() {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error("useCity must be used inside CityProvider");
  return ctx;
}
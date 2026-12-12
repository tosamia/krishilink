"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

import { resetDemoData } from "@/lib/api";
import { createSeedStore, readStore, type DemoStore } from "@/lib/api/store";

/**
 * Subscribes the UI to the simulated local store.
 *
 * Hydration safety: the server snapshot and the client's first hydration
 * snapshot are the same deterministic seed store. After mount we read the real
 * browser-persisted demo-store snapshot and notify subscribers, so any
 * user-created demo data appears without a server/client HTML mismatch.
 */
const listeners = new Set<() => void>();
const serverSnapshot: DemoStore = createSeedStore();

let cachedSnapshot: DemoStore = serverSnapshot;
let didHydrateFromStorage = false;

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): DemoStore {
  return cachedSnapshot;
}

function getServerSnapshot(): DemoStore {
  return serverSnapshot;
}

function readClientSnapshot(): DemoStore {
  return readStore();
}

export function useStoreData(): {
  store: DemoStore;
  refresh: () => void;
  reset: () => void;
} {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (didHydrateFromStorage) return;
    didHydrateFromStorage = true;
    cachedSnapshot = readClientSnapshot();
    notify();
  }, []);

  const refresh = useCallback(() => {
    cachedSnapshot = readClientSnapshot();
    notify();
  }, []);

  const reset = useCallback(() => {
    resetDemoData();
    cachedSnapshot = readClientSnapshot();
    didHydrateFromStorage = true;
    notify();
  }, []);

  return { store, refresh, reset };
}

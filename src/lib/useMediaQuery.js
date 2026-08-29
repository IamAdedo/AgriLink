"use client";

import { useSyncExternalStore } from "react";

function makeSubscribe(query) {
  return (onStoreChange) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", onStoreChange);
    return () => media.removeEventListener("change", onStoreChange);
  };
}

function getSnapshot(query) {
  return window.matchMedia(query).matches;
}

function getServerSnapshot() {
  return false;
}

export function useMediaQuery(query) {
  return useSyncExternalStore(
    makeSubscribe(query),
    () => getSnapshot(query),
    getServerSnapshot
  );
}

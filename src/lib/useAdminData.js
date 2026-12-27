"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { apiMessage } from "./format";

/**
 * Loads `path` with query `params` and reloads when either changes. The
 * previous result stays on screen while a new one loads, so filtering and
 * paging do not flash the page empty.
 */
export function useAdminData(path, params = {}) {
  const [result, setResult] = useState({ key: "", data: null, error: "" });
  const [tick, setTick] = useState(0);

  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  ).toString();
  const key = `${path}?${query}#${tick}`;

  useEffect(() => {
    let active = true;
    api
      .get(query ? `${path}?${query}` : path)
      .then((response) => active && setResult({ key, data: response.data, error: "" }))
      .catch((error) => active && setResult((current) => ({ key, data: current.data, error: apiMessage(error, "Could not load data") })));
    return () => {
      active = false;
    };
  }, [path, query, key]);

  const reload = useCallback(() => setTick((value) => value + 1), []);
  return { data: result.data, error: result.error, loading: result.key !== key, reload };
}

/** Returns `value` after it has stopped changing for `delay` ms. For search boxes. */
export function useDebounced(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

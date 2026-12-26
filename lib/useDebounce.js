import { useEffect, useState } from "react";

/** Mengembalikan `value` setelah tidak berubah selama `ms` milidetik (W12). */
export function useDebounce(value, ms) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);

  return debounced;
}

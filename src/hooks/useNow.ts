import { useEffect, useState } from 'react';

/** Aktualny czas, odświeżany co `ms` milisekund (domyślnie co sekundę) */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

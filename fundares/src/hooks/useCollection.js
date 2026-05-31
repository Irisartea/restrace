/* ============================================================
   Fundares · hooks/useCollection.js  &  useDoc.js (en mismo archivo)
   ------------------------------------------------------------
   Hooks genéricos para envolver llamadas a services/firestore.

   Patrón:
     const { data, loading, error, refresh } = useCollection(
       () => getEntregasValidasDeEmpresa(empresaId),
       [empresaId]
     );

   El primer argumento es una función que devuelve la promesa.
   El segundo array son las deps (igual que useEffect) que
   gatillan refetch.

   IMPORTANTE: como devolvemos `refresh()`, después de un
   mutate (cancelar entrega, crear material, etc.) las pantallas
   pueden hacer `await refresh()` sin truco.
   ============================================================ */
import { useCallback, useEffect, useState } from "react";

export function useCollection(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (e) {
      console.error("[useCollection] error:", e);
      setError(e);
      setData(null);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}

/** Igual que useCollection pero para un solo doc. */
export function useDoc(fetcher, deps = []) {
  return useCollection(fetcher, deps);
}

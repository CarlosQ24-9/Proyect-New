import { useCallback, useEffect, useState } from 'react';

import { libroApi, type Libro } from '@entities/libro';

export function useListaLibros() {
  const [libros, setLibros] = useState<Libro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await libroApi.getMine();
      setLibros(data);
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'No se pudieron cargar los libros.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return {
    cargando,
    error,
    libros,
    recargar,
  };
}

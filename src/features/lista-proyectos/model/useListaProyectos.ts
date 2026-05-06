import { useCallback, useEffect, useRef, useState } from 'react';

import { useFocusEffect } from 'expo-router';

import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';

export function useListaProyectos(query = '') {
  const [proyectos, setProyectos] = useState<ProyectoTesis[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const primeraEntrada = useRef(true);
  const ultimoRequest = useRef(0);
  const queryNormalizada = query.trim();

  const cargarProyectos = useCallback(async (searchQuery: string, silent = false) => {
    const requestId = ++ultimoRequest.current;

    if (!silent) {
      setCargando(true);
    }

    setError(null);

    try {
      const data = searchQuery
        ? await proyectoApi.search(searchQuery)
        : await proyectoApi.getAll();

      if (requestId === ultimoRequest.current) {
        setProyectos(data);
      }
    } catch (currentError) {
      if (requestId === ultimoRequest.current) {
        const mensaje = currentError instanceof Error ? currentError.message : 'Error desconocido';
        setError(mensaje);
      }
    } finally {
      if (!silent && requestId === ultimoRequest.current) {
        setCargando(false);
      }
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      cargarProyectos(queryNormalizada);
    }, 350);

    return () => clearTimeout(timeout);
  }, [cargarProyectos, queryNormalizada]);

  useFocusEffect(
    useCallback(() => {
      if (primeraEntrada.current) {
        primeraEntrada.current = false;
        return;
      }

      cargarProyectos(queryNormalizada, true);
    }, [cargarProyectos, queryNormalizada]),
  );

  const recargar = useCallback(() => {
    return cargarProyectos(queryNormalizada, true);
  }, [cargarProyectos, queryNormalizada]);

  return {
    cargando,
    error,
    proyectos,
    queryNormalizada,
    recargar,
  };
}

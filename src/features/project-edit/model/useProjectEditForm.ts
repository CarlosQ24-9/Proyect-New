import { useCallback, useEffect, useState } from 'react';

import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import {
  type ValidationError,
  validateProyecto,
} from '@entities/proyecto-tesis/lib/validateProyecto';
import type { CreateProyectoDto, ProyectoTesis } from '@entities/proyecto-tesis/model/types';

const EMPTY_FORM: CreateProyectoDto = {
  titulo: '',
  descripcion: '',
  autores: '',
  tutor_docente: '',
  tecnologias_utilizadas: '',
  fecha_inicio: '',
  fecha_fin: '',
  repositorio_github: '',
  estado: 'En Progreso',
};

function toEditableForm(proyecto: ProyectoTesis): CreateProyectoDto {
  return {
    titulo: proyecto.titulo,
    descripcion: proyecto.descripcion ?? '',
    autores: proyecto.autores,
    tutor_docente: proyecto.tutor_docente,
    tecnologias_utilizadas: proyecto.tecnologias_utilizadas,
    fecha_inicio: proyecto.fecha_inicio,
    fecha_fin: proyecto.fecha_fin ?? '',
    repositorio_github: proyecto.repositorio_github ?? '',
    estado: proyecto.estado,
  };
}

export function useProjectEditForm(id: string, onSuccess?: (proyecto: ProyectoTesis) => void) {
  const [form, setForm] = useState<CreateProyectoDto>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loadingProject, setLoadingProject] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProject() {
      try {
        setLoadingProject(true);
        setLoadError(null);

        const proyecto = await proyectoApi.getById(id);

        if (isMounted) {
          setForm(toEditableForm(proyecto));
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(error instanceof Error ? error.message : 'No se pudo cargar el proyecto.');
        }
      } finally {
        if (isMounted) {
          setLoadingProject(false);
        }
      }
    }

    if (!id) {
      setLoadingProject(false);
      setLoadError('ID de proyecto invalido.');
      return;
    }

    loadProject();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const updateField = useCallback((field: keyof CreateProyectoDto, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const submit = useCallback(async () => {
    const validation = validateProyecto(form);

    if (validation.length > 0) {
      const nextErrors: Record<string, string> = {};
      validation.forEach((error: ValidationError) => {
        nextErrors[error.field] = error.message;
      });
      setErrors(nextErrors);

      return {
        ok: false as const,
        type: 'validation' as const,
      };
    }

    try {
      setSaving(true);
      const proyecto = await proyectoApi.update(id, form);
      onSuccess?.(proyecto);
      return {
        ok: true as const,
        proyecto,
      };
    } catch (error) {
      return {
        ok: false as const,
        message: error instanceof Error ? error.message : 'No se pudo actualizar el proyecto.',
        type: 'request' as const,
      };
    } finally {
      setSaving(false);
    }
  }, [form, id, onSuccess]);

  return {
    errors,
    form,
    loadError,
    loadingProject,
    saving,
    submit,
    updateField,
  };
}

import { supabase } from '@shared/api/supabase';

import type { CreateProyectoDto, ProyectoTesis, UpdateProyectoDto } from '../model/types';

const TABLE = 'proyectos_tesis';

function sanitizeProyectoPayload<T extends CreateProyectoDto | UpdateProyectoDto>(dto: T) {
  const payload = { ...dto };

  if ('fecha_fin' in payload && !payload.fecha_fin?.trim()) {
    delete payload.fecha_fin;
  }

  if ('repositorio_github' in payload && !payload.repositorio_github?.trim()) {
    delete payload.repositorio_github;
  }

  return payload;
}

export const proyectoApi = {
  async getAll(): Promise<ProyectoTesis[]> {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[proyectoApi.getAll]', error.message);
      throw new Error(error.message);
    }

    return data ?? [];
  },

  async getById(id: string): Promise<ProyectoTesis> {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  async create(dto: CreateProyectoDto): Promise<ProyectoTesis> {
    const payload = sanitizeProyectoPayload(dto);

    const { data, error } = await supabase
      .from(TABLE)
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('[proyectoApi.create]', error.message);
      throw new Error(error.message);
    }

    return data;
  },

  async update(id: string, dto: UpdateProyectoDto): Promise<ProyectoTesis> {
    const payload = sanitizeProyectoPayload(dto);

    const { data, error } = await supabase
      .from(TABLE)
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[proyectoApi.update]', error.message);
      throw new Error(error.message);
    }

    return data;
  },

  async search(query: string): Promise<ProyectoTesis[]> {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .or(`titulo.ilike.%${query}%,autores.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data ?? [];
  },

  async delete(id: string): Promise<void> {
    const { data, error } = await supabase
      .from(TABLE)
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      console.error('[proyectoApi.delete]', error.message);
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error(
        'No se elimino el proyecto. Verifica que exista y que tu sesion tenga permisos para borrar en Supabase.',
      );
    }
  },
};

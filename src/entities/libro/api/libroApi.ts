import { supabase } from '@shared/api/supabase';

import type { CreateLibroForm, Libro, LibroPdf } from '../model/types';

const TABLE = 'libros';
const BUCKET = 'libros';

function sanitizeNullable(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function sanitizeFileName(name: string) {
  const normalized = name
    .trim()
    .replace(/\.pdf$/i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

  return `${normalized || 'documento'}.pdf`;
}

async function readPdfAsArrayBuffer(documento: LibroPdf) {
  if (documento.file && typeof documento.file.arrayBuffer === 'function') {
    return documento.file.arrayBuffer();
  }

  const response = await fetch(documento.uri);

  if (!response.ok) {
    throw new Error('No se pudo leer el archivo PDF seleccionado.');
  }

  return response.arrayBuffer();
}

function mapStorageUploadError(message: string) {
  if (message.toLowerCase().includes('bucket not found')) {
    return (
      'No existe el bucket "libros" en Supabase Storage. ' +
      'Ejecuta supabase/libros_setup.sql en el SQL Editor del mismo proyecto configurado en tu .env.'
    );
  }

  return `No se pudo subir el PDF: ${message}`;
}

export const libroApi = {
  async getMine(): Promise<Libro[]> {
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError) {
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error('Debes iniciar sesión para consultar tus libros.');
    }

    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .eq('user_id', authData.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data ?? [];
  },

  async create(form: CreateLibroForm): Promise<Libro> {
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError) {
      throw new Error(authError.message);
    }

    if (!authData.user) {
      throw new Error('Debes iniciar sesión para registrar un libro.');
    }

    if (!form.documento) {
      throw new Error('Selecciona un documento PDF.');
    }

    const userId = authData.user.id;
    const documentoTipo = form.documento.mimeType ?? 'application/pdf';
    const documentoNombre = form.documento.name;
    const storagePath = `${userId}/${Date.now()}-${sanitizeFileName(documentoNombre)}`;
    const fileBody = await readPdfAsArrayBuffer(form.documento);

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileBody, {
        cacheControl: '3600',
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) {
      throw new Error(mapStorageUploadError(uploadError.message));
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);

    const payload = {
      anio_publicacion: form.anio_publicacion.trim() ? Number(form.anio_publicacion) : null,
      autor: form.autor.trim(),
      categoria: sanitizeNullable(form.categoria),
      descripcion: sanitizeNullable(form.descripcion),
      documento_nombre: documentoNombre,
      documento_tamano: form.documento.size ?? fileBody.byteLength,
      documento_tipo: documentoTipo,
      documento_url: publicUrl,
      editorial: sanitizeNullable(form.editorial),
      isbn: sanitizeNullable(form.isbn),
      titulo: form.titulo.trim(),
      user_id: userId,
    };

    const { data, error } = await supabase
      .from(TABLE)
      .insert([payload])
      .select()
      .single();

    if (error) {
      await supabase.storage.from(BUCKET).remove([storagePath]);
      throw new Error(error.message);
    }

    return data;
  },
};

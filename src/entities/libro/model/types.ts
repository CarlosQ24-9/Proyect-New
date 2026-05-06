import type { DocumentPickerAsset } from 'expo-document-picker';

export interface Libro {
  id: string;
  user_id: string;
  titulo: string;
  autor: string;
  editorial: string | null;
  anio_publicacion: number | null;
  categoria: string | null;
  isbn: string | null;
  descripcion: string | null;
  documento_url: string;
  documento_nombre: string;
  documento_tipo: string;
  documento_tamano: number;
  created_at: string;
}

export type LibroPdf = Pick<DocumentPickerAsset, 'file' | 'mimeType' | 'name' | 'size' | 'uri'>;

export interface CreateLibroForm {
  titulo: string;
  autor: string;
  editorial: string;
  anio_publicacion: string;
  categoria: string;
  isbn: string;
  descripcion: string;
  documento: LibroPdf | null;
}

import type { CreateLibroForm, LibroPdf } from '@entities/libro';

export type LibroFormErrors = Partial<Record<keyof CreateLibroForm, string>>;

const ONLY_DIGITS = /^\d+$/;
const ONLY_LETTERS_AND_SPACES = /^[\p{L}\s]+$/u;

export function isPdfFile(file: LibroPdf | null) {
  if (!file) {
    return false;
  }

  const hasPdfName = file.name.toLowerCase().endsWith('.pdf');
  const hasPdfMime = file.mimeType === 'application/pdf';

  return hasPdfMime || (!file.mimeType && hasPdfName);
}

export function validateLibroForm(form: CreateLibroForm): LibroFormErrors {
  const errors: LibroFormErrors = {};
  const currentYear = new Date().getFullYear();
  const yearValue = form.anio_publicacion.trim();
  const isbnValue = form.isbn.trim();

  if (!form.titulo.trim()) {
    errors.titulo = 'El título es obligatorio.';
  }

  if (!form.autor.trim()) {
    errors.autor = 'El autor es obligatorio.';
  } else if (!ONLY_LETTERS_AND_SPACES.test(form.autor.trim())) {
    errors.autor = 'El autor solo puede contener letras y espacios.';
  }

  if (form.editorial.trim() && !ONLY_LETTERS_AND_SPACES.test(form.editorial.trim())) {
    errors.editorial = 'La editorial solo puede contener letras y espacios.';
  }

  if (yearValue) {
    const year = Number(yearValue);

    if (!ONLY_DIGITS.test(yearValue)) {
      errors.anio_publicacion = 'El año de publicación solo puede contener números.';
    } else if (yearValue.length !== 4 || !Number.isInteger(year) || year < 1000 || year > currentYear + 1) {
      errors.anio_publicacion = `Ingresa un año válido entre 1000 y ${currentYear + 1}.`;
    }
  }

  if (form.categoria.trim() && !ONLY_LETTERS_AND_SPACES.test(form.categoria.trim())) {
    errors.categoria = 'La categoría solo puede contener letras y espacios.';
  }

  if (isbnValue) {
    if (!ONLY_DIGITS.test(isbnValue)) {
      errors.isbn = 'El ISBN solo puede contener números.';
    } else if (isbnValue.length !== 10 && isbnValue.length !== 13) {
      errors.isbn = 'El ISBN debe tener 10 o 13 dígitos.';
    }
  }

  if (!form.documento) {
    errors.documento = 'Selecciona un archivo PDF.';
  } else if (!isPdfFile(form.documento)) {
    errors.documento = 'El documento debe ser exclusivamente PDF.';
  }

  return errors;
}

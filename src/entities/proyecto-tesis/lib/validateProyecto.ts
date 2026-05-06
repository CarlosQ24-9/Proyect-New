import type { CreateProyectoDto } from '../model/types';

export interface ValidationError {
  field: keyof CreateProyectoDto;
  message: string;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_ALLOWED_CHARS_PATTERN = /^[\d-]+$/;
const LETTERS_WITH_PUNCTUATION_PATTERN = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s,.'-]+$/;
const LETTERS_ONLY_PATTERN = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.'-]+$/;
const MIN_TEXT_LENGTH = 3;

function isValidUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateProyectoField(
  field: keyof CreateProyectoDto,
  value: string,
  form: CreateProyectoDto,
): string | null {
  const trimmedValue = value.trim();

  switch (field) {
    case 'titulo':
      if (!trimmedValue) {
        return 'El titulo es obligatorio.';
      }

      if (trimmedValue.length < MIN_TEXT_LENGTH) {
        return `El titulo debe tener al menos ${MIN_TEXT_LENGTH} caracteres.`;
      }

      return null;
    case 'descripcion':
      if (!trimmedValue) {
        return null;
      }

      if (trimmedValue.length < MIN_TEXT_LENGTH) {
        return `La descripcion debe tener al menos ${MIN_TEXT_LENGTH} caracteres.`;
      }

      return null;
    case 'autores':
      if (!trimmedValue) {
        return 'Los autores son obligatorios.';
      }

      if (trimmedValue.length < MIN_TEXT_LENGTH) {
        return `Los autores deben tener al menos ${MIN_TEXT_LENGTH} caracteres.`;
      }

      if (!LETTERS_WITH_PUNCTUATION_PATTERN.test(trimmedValue)) {
        return 'En autores solo se permiten letras, espacios y comas.';
      }

      return null;
    case 'tutor_docente':
      if (!trimmedValue) {
        return 'El tutor docente es obligatorio.';
      }

      if (trimmedValue.length < MIN_TEXT_LENGTH) {
        return `El tutor docente debe tener al menos ${MIN_TEXT_LENGTH} caracteres.`;
      }

      if (!LETTERS_ONLY_PATTERN.test(trimmedValue)) {
        return 'En tutor docente solo se permiten letras y espacios.';
      }

      return null;
    case 'tecnologias_utilizadas':
      if (!trimmedValue) {
        return 'Las tecnologias utilizadas son obligatorias.';
      }

      if (trimmedValue.length < MIN_TEXT_LENGTH) {
        return `Las tecnologias utilizadas deben tener al menos ${MIN_TEXT_LENGTH} caracteres.`;
      }

      return null;
    case 'fecha_inicio':
      if (!trimmedValue) {
        return 'La fecha de inicio es obligatoria.';
      }

      if (!DATE_ALLOWED_CHARS_PATTERN.test(trimmedValue)) {
        return 'En la fecha solo se permiten numeros y guiones.';
      }

      if (!DATE_PATTERN.test(trimmedValue)) {
        return 'Usa el formato AAAA-MM-DD.';
      }

      return null;
    case 'fecha_fin':
      if (!trimmedValue) {
        return null;
      }

      if (!DATE_ALLOWED_CHARS_PATTERN.test(trimmedValue)) {
        return 'En la fecha solo se permiten numeros y guiones.';
      }

      if (!DATE_PATTERN.test(trimmedValue)) {
        return 'Usa el formato AAAA-MM-DD.';
      }

      if (form.fecha_inicio?.trim() && DATE_PATTERN.test(form.fecha_inicio) && trimmedValue < form.fecha_inicio) {
        return 'La fecha de fin no puede ser menor a la fecha de inicio.';
      }

      return null;
    case 'repositorio_github':
      if (!trimmedValue) {
        return null;
      }

      if (!isValidUrl(trimmedValue)) {
        return 'Ingresa una URL valida.';
      }

      return null;
    default:
      return null;
  }
}

export function validateProyecto(form: CreateProyectoDto): ValidationError[] {
  const errores: ValidationError[] = [];

  const fields: (keyof CreateProyectoDto)[] = [
    'titulo',
    'descripcion',
    'autores',
    'tutor_docente',
    'tecnologias_utilizadas',
    'fecha_inicio',
    'fecha_fin',
    'repositorio_github',
  ];

  fields.forEach((field) => {
    const message = validateProyectoField(field, form[field] ?? '', form);

    if (message) {
      errores.push({ field, message });
    }
  });

  return errores;
}

import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import {
  type ValidationError,
  validateProyecto,
  validateProyectoField,
} from '@entities/proyecto-tesis/lib/validateProyecto';
import type { CreateProyectoDto } from '@entities/proyecto-tesis/model/types';

export async function createProyecto(dto: CreateProyectoDto): Promise<void> {
  await proyectoApi.create(dto);
}

export type { ValidationError };
export { validateProyecto, validateProyectoField };

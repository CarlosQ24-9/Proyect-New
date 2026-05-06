import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';

export async function deleteProject(id: string): Promise<void> {
  await proyectoApi.delete(id);
}

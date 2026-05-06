import { useState } from 'react';

import { deleteProject } from '../api/deleteProject';

type OnDeletedHandler = () => void | Promise<void>;

export function useDeleteProject(onDeleted?: OnDeletedHandler) {
  const [isDeleting, setIsDeleting] = useState(false);

  const remove = async (id: string) => {
    try {
      setIsDeleting(true);
      await deleteProject(id);
      await onDeleted?.();
      return { ok: true as const };
    } catch (error) {
      return {
        ok: false as const,
        message: error instanceof Error ? error.message : 'No se pudo eliminar el proyecto.',
      };
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    isDeleting,
    remove,
  };
}

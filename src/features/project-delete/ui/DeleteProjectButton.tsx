import { Alert, ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { useDeleteProject } from '../model/useDeleteProject';

interface DeleteProjectButtonProps {
  projectId: string;
  projectTitle: string;
  onDeleted?: () => void;
}

export function DeleteProjectButton({
  projectId,
  projectTitle,
  onDeleted,
}: DeleteProjectButtonProps) {
  const { isDeleting, remove } = useDeleteProject(onDeleted);

  const handleDelete = () => {
    Alert.alert(
      'Eliminar Proyecto',
      `Estas seguro de eliminar "${projectTitle}"? Esta accion no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const result = await remove(projectId);

            if (!result.ok) {
              Alert.alert('Error', result.message);
            }
          },
        },
      ],
    );
  };

  return (
    <Pressable
      disabled={isDeleting}
      onPress={(event) => {
        event.stopPropagation();
        handleDelete();
      }}
      style={({ pressed }) => [
        styles.button,
        isDeleting ? styles.buttonDisabled : undefined,
        pressed && !isDeleting ? styles.buttonPressed : undefined,
      ]}
    >
      {isDeleting ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <Text style={styles.text}>Eliminar Proyecto</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#E74C3C',
    borderRadius: 8,
    marginTop: 16,
    paddingVertical: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

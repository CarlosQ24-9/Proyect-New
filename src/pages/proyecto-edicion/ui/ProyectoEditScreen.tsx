import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ProjectEditForm } from '@features/project-edit';

interface ProyectoEditScreenProps {
  id: string;
}

export function ProyectoEditScreen({ id }: ProyectoEditScreenProps) {
  return (
    <View style={styles.container}>
      <ProjectEditForm id={id} onSuccess={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});

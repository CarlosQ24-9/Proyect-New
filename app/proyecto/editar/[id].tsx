import { Stack, useLocalSearchParams } from 'expo-router';

import { ProyectoEditScreen } from '@pages/proyecto-edicion';

export default function ProyectoEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return (
    <>
      <Stack.Screen options={{ title: 'Editar proyecto' }} />
      <ProyectoEditScreen id={id ?? ''} />
    </>
  );
}

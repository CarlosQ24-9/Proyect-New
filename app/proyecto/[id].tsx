import { Stack, useLocalSearchParams } from 'expo-router';

import { ProyectoDetailScreen } from '@pages/proyecto-detalle';

export default function ProyectoDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return (
    <>
      <Stack.Screen options={{ title: 'Detalle del proyecto' }} />
      <ProyectoDetailScreen id={id ?? ''} />
    </>
  );
}

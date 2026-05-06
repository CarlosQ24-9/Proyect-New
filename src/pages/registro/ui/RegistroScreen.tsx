import React, { useCallback, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { RegistroProyectoForm }
  from '@features/registro-proyecto/ui/RegistroProyectoForm';
import { router, useFocusEffect } from 'expo-router';
 
export function RegistroScreen() {
  const [animationRun, setAnimationRun] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setAnimationRun((current) => current + 1);
    }, []),
  );

  return (
    <View style={styles.contenedor}>
      <RegistroProyectoForm animationKey={animationRun} onSuccess={() => router.back()} />
    </View>
  );
}
 
const styles = StyleSheet.create({
  contenedor: { flex: 1 },
});

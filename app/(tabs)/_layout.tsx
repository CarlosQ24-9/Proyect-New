// app/(tabs)/_layout.tsx
import { Tabs, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { useAuthSession } from '@features/auth';
import { AnimatedTabIcon } from '@shared/ui';

function LogoutButton() {
  const { signOut } = useAuthSession();

  const confirmarSalida = () => {
    Alert.alert('Cerrar sesión', 'Tu sesión activa se cerrará en este dispositivo.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth');
        },
      },
    ]);
  };

  return (
    <Pressable
      accessibilityLabel="Cerrar sesión"
      accessibilityRole="button"
      onPress={confirmarSalida}
      style={({ pressed }) => [styles.logoutButton, pressed ? styles.logoutButtonPressed : undefined]}
    >
      <Ionicons color="#FFFFFF" name="log-out-outline" size={22} />
    </Pressable>
  );
}
 
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#1A3A5C',
        headerStyle: { backgroundColor: '#1A3A5C' },
        headerRight: () => <LogoutButton />,
        headerTintColor: '#fff',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Proyectos',
          tabBarIcon: ({ color, focused, size }) => (
            <AnimatedTabIcon color={color} focused={focused} name="list" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="registro"
        options={{
          title: 'Registrar',
          tabBarIcon: ({ color, focused, size }) => (
            <AnimatedTabIcon color={color} focused={focused} name="add-circle" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="libros"
        options={{
          title: 'Libros',
          tabBarIcon: ({ color, focused, size }) => (
            <AnimatedTabIcon color={color} focused={focused} name="book" size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    marginRight: 10,
    width: 44,
  },
  logoutButtonPressed: {
    opacity: 0.75,
  },
});
 

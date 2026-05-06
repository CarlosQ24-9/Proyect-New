import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { router } from 'expo-router';

import type { User } from '@entities/user';
import { LoginForm } from '@features/auth';
import { POLI_LOGO } from '@shared/assets';
import { AnimatedCard, AnimatedLogo, AnimatedTitle } from '@shared/ui';

export function AuthPage() {
  const [user, setUser] = useState<User | null>(null);

  const handleSuccess = (currentUser: User) => {
    setUser(currentUser);
    Alert.alert(
      'Sesión iniciada',
      `Entraste como ${currentUser.email}.`,
      [
        {
          text: 'Continuar',
          onPress: () => router.replace('/'),
        },
      ],
    );
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerClassName="grow"
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.hero}>
        <View style={styles.heroOverlay}>
          <View style={styles.logoSeal}>
            <AnimatedLogo
              animationKey="auth-logo"
              delay={80}
              imageStyle={styles.logoImage}
              size={112}
              source={POLI_LOGO}
              style={styles.logo}
            />
          </View>

          <Text className="mt-4 text-xs font-bold uppercase tracking-[1.5px] text-blue-100">
            Acceso seguro
          </Text>
          <AnimatedTitle
            as="h1"
            className="mt-2 text-center text-white"
            delay={120}
            text="Sistema de Registro"
            variant="primary"
          />
          <Text className="mt-2 max-w-[330px] text-center text-sm leading-5 text-blue-50">
            Proyectos de tesis y libros digitales ESFOT.
          </Text>
        </View>
      </View>

      <View className="mx-auto w-full max-w-[430px] gap-4 px-5 pb-8" style={styles.content}>
        <AnimatedCard
          animationKey="auth-card"
          className="border-slate-200 bg-white p-0 shadow-lg"
          index={0}
          style={styles.loginCard}
        >
          <View className="px-5 pb-2 pt-5">
            <Text className="text-xl font-bold text-slate-950">Iniciar sesión</Text>
            <Text className="mt-1 text-sm leading-5 text-slate-500">
              Ingresa con tu cuenta registrada para acceder a la aplicación.
            </Text>
          </View>
          <View className="px-5 pb-5">
            <LoginForm onSuccess={handleSuccess} />
          </View>
        </AnimatedCard>

        <View className="rounded-2xl border border-blue-100 bg-white/95 p-4 shadow-sm">
          <Text className="mb-1 text-xs font-bold uppercase tracking-[1px] text-blue-700">Estado</Text>
          <Text className="text-sm font-semibold text-slate-900">
            {user?.fullName ?? user?.email ?? 'Sin sesión activa'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    marginTop: -56,
  },
  hero: {
    backgroundColor: '#1A3A5C',
    minHeight: 320,
  },
  heroOverlay: {
    alignItems: 'center',
    backgroundColor: '#1A3A5C',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 76,
    paddingHorizontal: 20,
    paddingTop: 42,
  },
  logo: {
    height: 112,
    width: 112,
  },
  logoImage: {
    borderRadius: 56,
    height: 112,
    width: 112,
  },
  logoSeal: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#FACC15',
    borderRadius: 76,
    borderWidth: 4,
    height: 144,
    justifyContent: 'center',
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    width: 144,
  },
  loginCard: {
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.13,
    shadowRadius: 24,
  },
});

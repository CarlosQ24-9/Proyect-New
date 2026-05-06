import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Stack, router, useSegments } from "expo-router";
import "../global.css";

import { AppProviders } from "@app-shell/providers";
import { useAuthSession } from "@features/auth";

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

function RootNavigator() {
  const { isLoading, session } = useAuthSession();
  const segments = useSegments();
  const isAuthRoute = segments[0] === "auth";
  const shouldRedirectToAuth = !isLoading && !session && !isAuthRoute;
  const shouldRedirectToApp = !isLoading && session && isAuthRoute;

  useEffect(() => {
    if (shouldRedirectToAuth) {
      router.replace("/auth");
    }

    if (shouldRedirectToApp) {
      router.replace("/");
    }
  }, [shouldRedirectToApp, shouldRedirectToAuth]);

  if (isLoading || shouldRedirectToAuth || shouldRedirectToApp) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color="#1A3A5C" size="large" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ title: "Iniciar sesión" }} />
      <Stack.Screen name="proyecto/[id]" options={{ title: "Detalle del Proyecto" }} />
      <Stack.Screen name="proyecto/editar/[id]" options={{ title: "Editar Proyecto" }} />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    flex: 1,
    justifyContent: "center",
  },
});

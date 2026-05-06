import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';

import { router, useFocusEffect } from 'expo-router';

import { useAuthStatus } from '@features/auth';
import { ESFOT_LOGO } from '@shared/assets';
import { useListaProyectos } from '@features/lista-proyectos';
import { AnimatedLogo, AnimatedTitle, AnimatedStatusBox, TextField } from '@shared/ui';
import { ProyectoCard } from '@widgets/proyecto-card/ProyectoCard';

export function HomeScreen() {
  const [busqueda, setBusqueda] = useState('');
  const [animationRun, setAnimationRun] = useState(0);
  const { error: authError, identity, isLoading: authLoading } = useAuthStatus();
  const { cargando, error, proyectos, queryNormalizada, recargar } = useListaProyectos(busqueda);

  useFocusEffect(
    useCallback(() => {
      setAnimationRun((current) => current + 1);
    }, []),
  );

  const recargarConAnimacion = useCallback(async () => {
    await recargar();
    setAnimationRun((current) => current + 1);
  }, [recargar]);

  const sessionStatus = authLoading
    ? 'Comprobando sesión...'
    : authError
      ? `No se pudo validar la sesión: ${authError}`
      : identity
        ? `Sesión activa: ${identity.email}`
        : 'Redirigiendo al inicio de sesión...';

  const sessionVariant = authLoading
    ? 'info'
    : authError
      ? 'error'
      : identity
        ? 'success'
        : 'warning';

  return (
    <View className="flex-1 bg-slate-100">
      <View className="border-b border-slate-200 bg-white px-4 pb-4 pt-5">
        <AnimatedTitle
          animationKey={animationRun}
          as="h1"
          className="text-center"
          delay={100}
          text="Proyectos de tesis"
          variant="primary"
        />
        <AnimatedTitle
          animationKey={animationRun}
          as="h2"
          className="text-center mt-1"
          delay={200}
          text="ESFOT"
          variant="accent"
        />
      </View>

      <View className="mx-4 mt-3">
        <AnimatedStatusBox
          animationKey={`${animationRun}-${sessionVariant}-${sessionStatus}`}
          delay={300}
          label="Estado de conexión"
          value={sessionStatus}
          variant={sessionVariant}
        />
      </View>

      <View className="items-center px-4 pb-2 pt-5">
        <AnimatedLogo
          animationKey={animationRun}
          delay={150}
          size={84}
          source={ESFOT_LOGO}
        />
      </View>

      <View className="px-4 pt-4">
        <TextField
          autoCapitalize="none"
          label="Buscar proyecto"
          onChangeText={setBusqueda}
          placeholder="Buscar por título"
          value={busqueda}
        />
      </View>

      {cargando ? (
        <View className="flex-1 justify-center">
          <ActivityIndicator color="#1A3A5C" size="large" />
        </View>
      ) : error ? (
        <Text className="p-5 text-center text-red-600">Error al cargar proyectos: {error}</Text>
      ) : proyectos.length === 0 ? (
        <Text className="p-10 text-center text-slate-500">
          {queryNormalizada ? 'No se encontraron proyectos' : 'No hay proyectos registrados aún.'}
        </Text>
      ) : (
        <FlatList
          contentContainerClassName="p-4"
          data={proyectos}
          keyExtractor={(proyecto) => proyecto.id}
          renderItem={({ index, item }) => (
            <ProyectoCard
              animationKey={animationRun}
              index={index}
              onEliminado={recargarConAnimacion}
              onPress={() =>
                router.push({ pathname: '/proyecto/[id]', params: { id: item.id } } as never)
              }
              proyecto={item}
            />
          )}
        />
      )}
    </View>
  );
}

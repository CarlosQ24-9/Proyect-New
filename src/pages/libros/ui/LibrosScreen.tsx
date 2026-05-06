import { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import type { Libro } from '@entities/libro';
import { useListaLibros } from '@features/lista-libros/model/useListaLibros';
import { RegistroLibroForm } from '@features/registro-libro/ui/RegistroLibroForm';
import { AnimatedCard } from '@shared/ui';

function formatFileSize(size: number) {
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / 1024 / 1024).toFixed(2)} MB`;
}

function LibroCard({ animationKey, index, libro }: { animationKey?: number | string; index: number; libro: Libro }) {
  const abrirDocumento = async () => {
    await Linking.openURL(libro.documento_url);
  };

  return (
    <AnimatedCard animationKey={animationKey} className="gap-3 shadow-md" index={index + 1}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-lg font-bold text-slate-950">{libro.titulo}</Text>
          <Text className="text-sm text-slate-600">{libro.autor}</Text>
        </View>
        <Pressable
          accessibilityRole="link"
          className="h-10 w-10 items-center justify-center rounded-xl bg-blue-700 active:opacity-80"
          onPress={abrirDocumento}
        >
          <Ionicons color="#FFFFFF" name="open-outline" size={18} />
        </Pressable>
      </View>

      <View className="gap-0.5">
        {libro.editorial ? <Text className="text-[13px] text-slate-600">Editorial: {libro.editorial}</Text> : null}
        {libro.anio_publicacion ? <Text className="text-[13px] text-slate-600">Año: {libro.anio_publicacion}</Text> : null}
        {libro.categoria ? <Text className="text-[13px] text-slate-600">Categoría: {libro.categoria}</Text> : null}
        {libro.isbn ? <Text className="text-[13px] text-slate-600">ISBN: {libro.isbn}</Text> : null}
      </View>

      {libro.descripcion ? <Text className="text-sm leading-5 text-slate-700">{libro.descripcion}</Text> : null}
      <Text className="text-xs text-slate-500">
        {libro.documento_nombre} · {formatFileSize(libro.documento_tamano)}
      </Text>
    </AnimatedCard>
  );
}

export function LibrosScreen() {
  const [animationRun, setAnimationRun] = useState(0);
  const { cargando, error, libros, recargar } = useListaLibros();

  useFocusEffect(
    useCallback(() => {
      setAnimationRun((current) => current + 1);
    }, []),
  );

  const recargarConAnimacion = useCallback(async () => {
    await recargar();
    setAnimationRun((current) => current + 1);
  }, [recargar]);

  return (
    <ScrollView className="flex-1 bg-slate-100" contentContainerClassName="gap-5 p-4 pb-8">
      <RegistroLibroForm animationKey={animationRun} onSuccess={recargarConAnimacion} />

      <View className="flex-row items-center justify-between">
        <Text className="text-xl font-bold text-slate-900">Mis libros registrados</Text>
        <Pressable
          accessibilityRole="button"
          className="h-10 w-10 items-center justify-center rounded-xl bg-white active:bg-slate-50"
          onPress={recargarConAnimacion}
        >
          <Ionicons color="#1A3A5C" name="refresh" size={20} />
        </Pressable>
      </View>

      {cargando ? (
        <View className="items-center p-6">
          <ActivityIndicator color="#1A3A5C" />
        </View>
      ) : error ? (
        <Text className="p-4 text-center text-red-600">{error}</Text>
      ) : libros.length === 0 ? (
        <Text className="p-4 text-center text-slate-500">Aún no tienes libros registrados.</Text>
      ) : (
        <View className="gap-3">
          {libros.map((libro, index) => (
            <LibroCard animationKey={animationRun} index={index} key={libro.id} libro={libro} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

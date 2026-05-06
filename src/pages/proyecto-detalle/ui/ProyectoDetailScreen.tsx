import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router } from 'expo-router';

import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';

const ESTADO_COLOR: Record<ProyectoTesis['estado'], string> = {
  'En Progreso': '#3498DB',
  Completado: '#27AE60',
  Suspendido: '#E74C3C',
};

interface ProyectoDetailScreenProps {
  id: string;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

export function ProyectoDetailScreen({ id }: ProyectoDetailScreenProps) {
  const [proyecto, setProyecto] = useState<ProyectoTesis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProyecto() {
      try {
        setLoading(true);
        setError(null);

        const data = await proyectoApi.getById(id);

        if (isMounted) {
          setProyecto(data);
        }
      } catch (currentError) {
        if (isMounted) {
          setError(currentError instanceof Error ? currentError.message : 'No se pudo cargar el proyecto.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProyecto();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/(tabs)' as never);
  };

  const handleEdit = () => {
    router.push({ pathname: '/proyecto/editar/[id]', params: { id } } as never);
  };

  const abrirRepositorio = async () => {
    if (!proyecto?.repositorio_github) {
      return;
    }

    await Linking.openURL(proyecto.repositorio_github);
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator color="#1A3A5C" size="large" />
        <Text style={styles.stateText}>Cargando proyecto...</Text>
      </View>
    );
  }

  if (error || !proyecto) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.errorTitle}>No se pudo cargar el proyecto</Text>
        <Text style={styles.errorText}>{error ?? 'El proyecto no existe.'}</Text>
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => [styles.backButton, pressed ? styles.pressed : undefined]}
        >
          <Text style={styles.backButtonText}>Volver al listado</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <Pressable
        onPress={handleBack}
        style={({ pressed }) => [styles.backLink, pressed ? styles.pressed : undefined]}
      >
        <Text style={styles.backLinkText}>Volver al listado</Text>
      </Pressable>

      <Pressable
        onPress={handleEdit}
        style={({ pressed }) => [styles.editButton, pressed ? styles.pressed : undefined]}
      >
        <Text style={styles.editButtonText}>Editar proyecto</Text>
      </Pressable>

      <View style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <Text style={styles.title}>{proyecto.titulo}</Text>
          <View style={[styles.badge, { backgroundColor: ESTADO_COLOR[proyecto.estado] }]}>
            <Text style={styles.badgeText}>{proyecto.estado}</Text>
          </View>
        </View>

        <Text style={styles.description}>
          {proyecto.descripcion?.trim() || 'Este proyecto no tiene descripcion registrada.'}
        </Text>
      </View>

      <View style={styles.section}>
        <Field label="Autores" value={proyecto.autores} />
        <Field label="Tutor docente" value={proyecto.tutor_docente} />
        <Field label="Tecnologias utilizadas" value={proyecto.tecnologias_utilizadas} />
      </View>

      <View style={styles.sectionRow}>
        <View style={styles.sectionHalf}>
          <Field label="Fecha de inicio" value={proyecto.fecha_inicio} />
        </View>
        <View style={styles.sectionHalf}>
          <Field label="Fecha de fin" value={proyecto.fecha_fin ?? 'En progreso'} />
        </View>
      </View>

      <View style={styles.section}>
        <Field label="Repositorio GitHub" value={proyecto.repositorio_github ?? 'No registrado'} />
        {proyecto.repositorio_github ? (
          <Pressable
            onPress={abrirRepositorio}
            style={({ pressed }) => [styles.repoButton, pressed ? styles.pressed : undefined]}
          >
            <Text style={styles.repoButtonText}>Abrir repositorio</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F5F7FA',
  },
  stateText: {
    color: '#475569',
    fontSize: 15,
    marginTop: 12,
  },
  errorTitle: {
    color: '#1A1A1A',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  errorText: {
    color: '#64748B',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  backLink: {
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  backLinkText: {
    color: '#1A3A5C',
    fontSize: 14,
    fontWeight: '700',
  },
  editButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EBF5FB',
    borderRadius: 10,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  editButtonText: {
    color: '#1A3A5C',
    fontSize: 14,
    fontWeight: '700',
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    padding: 18,
  },
  heroHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    color: '#1A3A5C',
    flex: 1,
    fontSize: 24,
    fontWeight: '800',
    marginRight: 12,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  description: {
    color: '#475569',
    fontSize: 15,
    lineHeight: 22,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    gap: 16,
    marginBottom: 16,
    padding: 18,
  },
  sectionRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  sectionHalf: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    flex: 1,
    padding: 18,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  fieldValue: {
    color: '#1F2937',
    fontSize: 15,
    lineHeight: 22,
  },
  repoButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#1A3A5C',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  repoButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  backButton: {
    backgroundColor: '#1A3A5C',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});

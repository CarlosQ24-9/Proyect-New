import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';
import { DeleteProjectButton } from '@features/project-delete';
import { AnimatedCard } from '@shared/ui';

const BADGE_COLOR: Record<string, string> = {
  'En Progreso': '#3498DB',
  Completado: '#27AE60',
  Suspendido: '#E74C3C',
};

interface Props {
  proyecto: ProyectoTesis;
  animationKey?: number | string;
  index?: number;
  onEliminado?: () => void;
  onPress?: () => void;
}

export function ProyectoCard({ animationKey, proyecto, index = 0, onEliminado, onPress }: Props) {
  const abrirRepo = () => {
    if (proyecto.repositorio_github) {
      Linking.openURL(proyecto.repositorio_github);
    }
  };

  return (
    <AnimatedCard animationKey={animationKey} className="mb-3 shadow-md" index={index}>
      <Pressable onPress={onPress} style={({ pressed }) => [pressed ? styles.tarjetaPressed : undefined]}>
        <View style={styles.encabezado}>
          <Text numberOfLines={2} style={styles.titulo}>
            {proyecto.titulo}
          </Text>
          <View style={[styles.badge, { backgroundColor: BADGE_COLOR[proyecto.estado] }]}>
            <Text style={styles.badgeTexto}>{proyecto.estado}</Text>
          </View>
        </View>

        <Text style={styles.etiqueta}>Autores</Text>
        <Text style={styles.valor}>{proyecto.autores}</Text>

        <Text style={styles.etiqueta}>Tutor Docente</Text>
        <Text style={styles.valor}>{proyecto.tutor_docente}</Text>

        <Text style={styles.etiqueta}>Tecnologías</Text>
        <Text style={styles.valor}>{proyecto.tecnologias_utilizadas}</Text>

        <View style={styles.filaFechas}>
          <View style={styles.fecha}>
            <Text style={styles.etiqueta}>Inicio</Text>
            <Text style={styles.valor}>{proyecto.fecha_inicio}</Text>
          </View>
          {proyecto.fecha_fin ? (
            <View style={styles.fecha}>
              <Text style={styles.etiqueta}>Fin</Text>
              <Text style={styles.valor}>{proyecto.fecha_fin}</Text>
            </View>
          ) : null}
        </View>

        {proyecto.repositorio_github ? (
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              abrirRepo();
            }}
            style={({ pressed }) => [styles.repoBoton, pressed ? styles.repoBotonPressed : undefined]}
          >
            <Text style={styles.repoTexto}>Ver en GitHub</Text>
          </Pressable>
        ) : null}

        <DeleteProjectButton
          onDeleted={onEliminado}
          projectId={proyecto.id}
          projectTitle={proyecto.titulo}
        />
      </Pressable>
    </AnimatedCard>
  );
}

const styles = StyleSheet.create({
  tarjetaPressed: {
    opacity: 0.92,
  },
  encabezado: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titulo: {
    color: '#1A3A5C',
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    marginRight: 8,
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeTexto: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  etiqueta: {
    color: '#888',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },
  valor: {
    color: '#333',
    fontSize: 14,
    marginTop: 2,
  },
  filaFechas: {
    flexDirection: 'row',
    gap: 24,
  },
  fecha: {
    flex: 1,
  },
  repoBoton: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBF5FB',
    borderRadius: 8,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  repoBotonPressed: {
    opacity: 0.85,
  },
  repoTexto: {
    color: '#2E6DA4',
    fontSize: 13,
    fontWeight: '600',
  },
});

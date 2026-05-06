import React, { useCallback, useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Alert,
} from 'react-native';
import type { CreateProyectoDto, EstadoProyecto } from '@entities/proyecto-tesis/model/types';
import { AnimatedCard, Button, TextField } from '@shared/ui';
import type { ValidationError } from '../api/createProyecto';
import { createProyecto, validateProyecto, validateProyectoField } from '../api/createProyecto';

const FORM_INICIAL: CreateProyectoDto = {
  titulo: '',
  descripcion: '',
  autores: '',
  tutor_docente: '',
  tecnologias_utilizadas: '',
  fecha_inicio: '',
  fecha_fin: '',
  repositorio_github: '',
  estado: 'En Progreso',
};

const ESTADOS: EstadoProyecto[] = ['En Progreso', 'Completado', 'Suspendido'];

interface Props {
  animationKey?: number | string;
  onSuccess?: () => void;
}

interface CampoProps {
  label: string;
  campo: keyof CreateProyectoDto;
  placeholder: string;
  value: string;
  error?: string;
  helperText?: string;
  helperTone?: 'neutral' | 'success';
  onChange: (campo: keyof CreateProyectoDto, valor: string) => void;
  onBlur?: (campo: keyof CreateProyectoDto) => void;
  multiline?: boolean;
  keyboardType?: 'default' | 'url';
}

function Campo({
  label,
  campo,
  placeholder,
  value,
  error = '',
  helperText = '',
  helperTone = 'neutral',
  onChange,
  onBlur,
  multiline = false,
  keyboardType = 'default',
}: CampoProps) {
  return (
    <TextField
      autoCapitalize={campo === 'repositorio_github' ? 'none' : 'sentences'}
      className="mb-2"
      error={error}
      helperText={helperText}
      helperTone={helperTone}
      keyboardType={keyboardType}
      label={label}
      multiline={multiline}
      numberOfLines={multiline ? 3 : 1}
      onBlur={() => onBlur?.(campo)}
      onChangeText={(val: string) => onChange(campo, val)}
      placeholder={placeholder}
      value={value}
    />
  );
}

const FIELD_HELPERS: Partial<Record<keyof CreateProyectoDto, string>> = {
  titulo: 'Debe tener al menos 3 caracteres.',
  descripcion: 'Si la completas, usa al menos 3 caracteres.',
  autores: 'Minimo 3 caracteres. Solo letras, espacios y comas.',
  tutor_docente: 'Minimo 3 caracteres. Solo letras y espacios.',
  tecnologias_utilizadas: 'Mínimo 3 caracteres. Separa las tecnologías con comas.',
  fecha_inicio: 'Solo números y guiones con formato AAAA-MM-DD.',
  fecha_fin: 'Opcional. Solo números y guiones con formato AAAA-MM-DD.',
  repositorio_github: 'Opcional. Puedes pegar el enlace del repositorio.',
};

export function RegistroProyectoForm({ animationKey, onSuccess }: Props) {
  const [form, setForm] = useState<CreateProyectoDto>(FORM_INICIAL);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [tocados, setTocados] = useState<Partial<Record<keyof CreateProyectoDto, boolean>>>({});
  const [cargando, setCargando] = useState(false);

  const actualizar = useCallback((campo: keyof CreateProyectoDto, valor: string) => {
    setForm((prev: CreateProyectoDto) => {
      const nextForm = { ...prev, [campo]: valor };

      setErrores((prevErrores) => {
        const debeValidar = tocados[campo] || valor.trim().length > 0;
        const nextError = debeValidar ? validateProyectoField(campo, valor, nextForm) : null;

        if (!nextError && !prevErrores[campo]) {
          return prevErrores;
        }

        const nextErrores = { ...prevErrores };

        if (nextError) {
          nextErrores[campo] = nextError;
        } else {
          delete nextErrores[campo];
        }

        if (campo === 'fecha_inicio' && (tocados.fecha_fin || nextForm.fecha_fin?.trim())) {
          const fechaFinError = validateProyectoField('fecha_fin', nextForm.fecha_fin ?? '', nextForm);
          if (fechaFinError) {
            nextErrores.fecha_fin = fechaFinError;
          } else {
            delete nextErrores.fecha_fin;
          }
        }

        return nextErrores;
      });

      return nextForm;
    });
  }, [tocados]);

  const marcarTocado = useCallback((campo: keyof CreateProyectoDto) => {
    setTocados((prev) => ({ ...prev, [campo]: true }));
    setErrores((prevErrores) => {
      const nextError = validateProyectoField(campo, form[campo] ?? '', form);

      if (!nextError) {
        if (!prevErrores[campo]) {
          return prevErrores;
        }

        const nextErrores = { ...prevErrores };
        delete nextErrores[campo];
        return nextErrores;
      }

      return {
        ...prevErrores,
        [campo]: nextError,
      };
    });
  }, [form]);

  const handleGuardar = async () => {
    const validacion = validateProyecto(form);
    if (validacion.length > 0) {
      const mapa: Record<string, string> = {};
      validacion.forEach((e: ValidationError) => {
        const fieldKey = e.field as string;
        mapa[fieldKey] = e.message;
      });
      setErrores(mapa);
      setTocados({
        titulo: true,
        descripcion: true,
        autores: true,
        tutor_docente: true,
        tecnologias_utilizadas: true,
        fecha_inicio: true,
        fecha_fin: true,
        repositorio_github: true,
        estado: true,
      });
      Alert.alert('Formulario incompleto', 'Revisa los campos marcados en rojo.');
      return;
    }

    try {
      setCargando(true);
      await createProyecto(form);
      Alert.alert('Éxito', 'Proyecto de tesis registrado correctamente.', [
        {
          text: 'OK',
          onPress: () => {
            setForm(FORM_INICIAL);
            setErrores({});
            setTocados({});
            onSuccess?.();
          },
        }
      ]);
    } catch {
      Alert.alert('Error', 'No se pudo guardar el proyecto. Verifica tu conexión.');
    } finally {
      setCargando(false);
    }
  };

  const helperTone = (campo: keyof CreateProyectoDto) => {
    const valor = form[campo];
    const texto = typeof valor === 'string' ? valor.trim() : '';

    if (!texto || errores[campo]) {
      return 'neutral' as const;
    }

    return 'success' as const;
  };

  const helperText = (campo: keyof CreateProyectoDto) => {
    const textoBase = FIELD_HELPERS[campo] ?? '';
    const valor = form[campo];
    const texto = typeof valor === 'string' ? valor.trim() : '';

    if (!texto) {
      return textoBase;
    }

    if (!errores[campo] && (tocados[campo] || texto.length > 0)) {
      return 'Campo válido.';
    }

    return textoBase;
  };

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
    >
      <AnimatedCard animationKey={animationKey} className="gap-0 border-slate-200 shadow-md" index={0}>
        <Text style={styles.titulo}>Nuevo Proyecto de Tesis</Text>
        <Text style={styles.subtitulo}>ESFOT - Tecnología Superior en Desarrollo de Software</Text>

        <Campo
          label="Título del Proyecto *"
          campo="titulo"
          placeholder="Ej: Sistema de gestión de inventarios para PYMES"
          value={form.titulo}
          error={errores.titulo}
          helperText={helperText('titulo')}
          helperTone={helperTone('titulo')}
          onChange={actualizar}
          onBlur={marcarTocado}
        />
        <Campo
          label="Descripción"
          campo="descripcion"
          placeholder="Describe brevemente el objetivo del proyecto..."
          value={form.descripcion}
          error={errores.descripcion}
          helperText={helperText('descripcion')}
          helperTone={helperTone('descripcion')}
          onChange={actualizar}
          onBlur={marcarTocado}
          multiline
        />
        <Campo
          label="Autores * (separa con comas)"
          campo="autores"
          placeholder="Ej: Ana Torres, Luis Pérez"
          value={form.autores}
          error={errores.autores}
          helperText={helperText('autores')}
          helperTone={helperTone('autores')}
          onChange={actualizar}
          onBlur={marcarTocado}
        />
        <Campo
          label="Tutor Docente *"
          campo="tutor_docente"
          placeholder="Ej: Ing. Juan Carlos González Msc."
          value={form.tutor_docente}
          error={errores.tutor_docente}
          helperText={helperText('tutor_docente')}
          helperTone={helperTone('tutor_docente')}
          onChange={actualizar}
          onBlur={marcarTocado}
        />
        <Campo
          label="Tecnologías utilizadas * (separa con comas)"
          campo="tecnologias_utilizadas"
          placeholder="Ej: React Native, Node.js, PostgreSQL, AWS"
          value={form.tecnologias_utilizadas}
          error={errores.tecnologias_utilizadas}
          helperText={helperText('tecnologias_utilizadas')}
          helperTone={helperTone('tecnologias_utilizadas')}
          onChange={actualizar}
          onBlur={marcarTocado}
        />
        <Campo
          label="Fecha de Inicio * (AAAA-MM-DD)"
          campo="fecha_inicio"
          placeholder="Ej: 2025-03-01"
          value={form.fecha_inicio}
          error={errores.fecha_inicio}
          helperText={helperText('fecha_inicio')}
          helperTone={helperTone('fecha_inicio')}
          onChange={actualizar}
          onBlur={marcarTocado}
        />
        <Campo
          label="Fecha de Fin (AAAA-MM-DD)"
          campo="fecha_fin"
          placeholder="Ej: 2025-12-31 (dejar vacío si está en progreso)"
          value={form.fecha_fin ?? ''}
          error={errores.fecha_fin}
          helperText={helperText('fecha_fin')}
          helperTone={helperTone('fecha_fin')}
          onChange={actualizar}
          onBlur={marcarTocado}
        />
        <Campo
          label="Repositorio GitHub"
          campo="repositorio_github"
          placeholder="https://github.com/usuario/repositorio"
          value={form.repositorio_github ?? ''}
          error={errores.repositorio_github}
          helperText={helperText('repositorio_github')}
          helperTone={helperTone('repositorio_github')}
          onChange={actualizar}
          onBlur={marcarTocado}
          keyboardType="url"
        />

        <View style={styles.campoContenedor}>
          <Text style={styles.etiqueta}>Estado del Proyecto</Text>
          <View style={styles.estadoContenedor}>
            {ESTADOS.map((est: EstadoProyecto) => (
              <TouchableOpacity
                key={est}
                style={[
                  styles.estadoBoton,
                  form.estado === est && styles.estadoBotonActivo,
                ]}
                onPress={() => actualizar('estado', est)}
              >
                <Text style={[
                  styles.estadoTexto,
                  form.estado === est && styles.estadoTextoActivo,
                ]}>{est}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Button
          className="mt-2 bg-slate-800"
          disabled={cargando}
          label="Registrar Proyecto"
          loading={cargando}
          onPress={handleGuardar}
        />
      </AnimatedCard>
    </ScrollView>
  );
}

const AZUL = '#1A3A5C';
const AZUL_CLARO = '#2E6DA4';

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { padding: 20, paddingBottom: 40 },
  titulo: { fontSize: 22, fontWeight: '700', color: AZUL, marginBottom: 4 },
  subtitulo: { fontSize: 13, color: '#666', marginBottom: 14 },
  campoContenedor: { marginBottom: 10 },
  etiqueta: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 5 },
  estadoContenedor: { flexDirection: 'row', gap: 10 },
  estadoBoton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDE2E8',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  estadoBotonActivo: { backgroundColor: AZUL_CLARO, borderColor: AZUL_CLARO },
  estadoTexto: { fontSize: 13, color: '#555' },
  estadoTextoActivo: { color: '#fff', fontWeight: '700' },
});

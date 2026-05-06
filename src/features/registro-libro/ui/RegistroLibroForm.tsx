import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import { libroApi, type CreateLibroForm } from '@entities/libro';
import { AnimatedCard, Button, TextField } from '@shared/ui';

import { isPdfFile, validateLibroForm, type LibroFormErrors } from '../lib/validateLibro';

const FORM_INICIAL: CreateLibroForm = {
  anio_publicacion: '',
  autor: '',
  categoria: '',
  descripcion: '',
  documento: null,
  editorial: '',
  isbn: '',
  titulo: '',
};

const onlyDigits = (value: string) => value.replace(/\D/g, '');
const onlyLettersAndSpaces = (value: string) => value.replace(/[^\p{L}\s]/gu, '');

interface RegistroLibroFormProps {
  animationKey?: number | string;
  onSuccess?: () => void;
}

export function RegistroLibroForm({ animationKey, onSuccess }: RegistroLibroFormProps) {
  const [form, setForm] = useState<CreateLibroForm>(FORM_INICIAL);
  const [errors, setErrors] = useState<LibroFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setFieldValue = useCallback((field: keyof CreateLibroForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }

      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const seleccionarPdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
      type: 'application/pdf',
    });

    if (result.canceled) {
      return;
    }

    const documento = result.assets[0];

    if (!isPdfFile(documento)) {
      setForm((prev) => ({ ...prev, documento: null }));
      setErrors((prev) => ({ ...prev, documento: 'El documento debe ser exclusivamente PDF.' }));
      return;
    }

    setForm((prev) => ({ ...prev, documento }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.documento;
      return next;
    });
  };

  const guardar = async () => {
    const validationErrors = validateLibroForm(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      Alert.alert('Formulario incompleto', 'Revisa los campos marcados antes de registrar el libro.');
      return;
    }

    try {
      setIsSubmitting(true);
      await libroApi.create(form);
      Alert.alert('Registro exitoso', 'El libro y su PDF se guardaron correctamente.');
      setForm(FORM_INICIAL);
      setErrors({});
      onSuccess?.();
    } catch (error) {
      Alert.alert(
        'Error al registrar',
        error instanceof Error ? error.message : 'No se pudo registrar el libro.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatedCard animationKey={animationKey} className="gap-4 border-slate-200 bg-white shadow-md" index={0}>
      <View className="gap-1">
        <Text className="text-2xl font-bold text-slate-900">Registrar libro</Text>
        <Text className="text-sm text-slate-500">Los campos marcados con * son obligatorios.</Text>
      </View>

      <TextField
        error={errors.titulo}
        label="Título *"
        onChangeText={(value) => setFieldValue('titulo', value)}
        placeholder="Ej: Ingeniería de software"
        value={form.titulo}
      />
      <TextField
        error={errors.autor}
        label="Autor *"
        helperText="Solo letras y espacios."
        onChangeText={(value) => setFieldValue('autor', onlyLettersAndSpaces(value))}
        placeholder="Ej: Ian Sommerville"
        value={form.autor}
      />
      <TextField
        error={errors.editorial}
        helperText="Solo letras y espacios."
        label="Editorial"
        onChangeText={(value) => setFieldValue('editorial', onlyLettersAndSpaces(value))}
        placeholder="Ej: Pearson"
        value={form.editorial}
      />
      <TextField
        error={errors.anio_publicacion}
        keyboardType="number-pad"
        label="Año de publicación"
        onChangeText={(value) => setFieldValue('anio_publicacion', onlyDigits(value).slice(0, 4))}
        placeholder="Ej: 2024"
        value={form.anio_publicacion}
      />
      <TextField
        error={errors.categoria}
        helperText="Solo letras y espacios."
        label="Categoría o género"
        onChangeText={(value) => setFieldValue('categoria', onlyLettersAndSpaces(value))}
        placeholder="Ej: Tecnología"
        value={form.categoria}
      />
      <TextField
        autoCapitalize="characters"
        error={errors.isbn}
        helperText="Solo números. Usa 10 o 13 dígitos."
        keyboardType="number-pad"
        label="ISBN"
        onChangeText={(value) => setFieldValue('isbn', onlyDigits(value).slice(0, 13))}
        placeholder="Ej: 9780133943030"
        value={form.isbn}
      />
      <TextField
        label="Descripción"
        multiline
        numberOfLines={4}
        onChangeText={(value) => setFieldValue('descripcion', value)}
        placeholder="Resumen breve del contenido..."
        value={form.descripcion}
      />

      <View className="gap-1.5">
        <Text className="text-[13px] font-semibold text-slate-700">Documento PDF *</Text>
        <Pressable
          accessibilityRole="button"
          className={`min-h-12 justify-center rounded-xl border bg-slate-50 px-3.5 active:bg-slate-100 disabled:opacity-60 ${
            errors.documento ? 'border-red-600' : 'border-slate-300'
          }`}
          disabled={isSubmitting}
          onPress={seleccionarPdf}
        >
          <Text className="text-[15px] font-semibold text-slate-950">
            {form.documento ? form.documento.name : 'Seleccionar PDF'}
          </Text>
        </Pressable>
        {form.documento?.size ? (
          <Text className="text-xs text-slate-500">{(form.documento.size / 1024 / 1024).toFixed(2)} MB</Text>
        ) : null}
        {errors.documento ? <Text className="text-xs text-red-600">{errors.documento}</Text> : null}
      </View>

      <Button
        className="mt-1 bg-blue-700"
        disabled={isSubmitting}
        label={isSubmitting ? 'Subiendo PDF...' : 'Registrar libro'}
        loading={isSubmitting}
        onPress={guardar}
      />
    </AnimatedCard>
  );
}

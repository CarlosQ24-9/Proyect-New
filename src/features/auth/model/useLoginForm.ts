import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { User } from '@entities/user';

import { login } from '../api/login';

interface LoginValues {
  email: string;
  password: string;
}

interface UseLoginFormProps {
  onSuccess?: (user: User) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export function useLoginForm({ onSuccess }: UseLoginFormProps = {}) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
    setValue,
    trigger,
    watch,
  } = useForm<LoginValues>({
    defaultValues: {
      email: 'tdcarlos15@gmail.com',
      password: '-Cratos2022',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    register('email', {
      required: 'El correo es obligatorio.',
      pattern: {
        value: EMAIL_PATTERN,
        message: 'Ingresa un correo válido.',
      },
    });

    register('password', {
      required: 'La contraseña es obligatoria.',
      minLength: {
        value: MIN_PASSWORD_LENGTH,
        message: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      },
    });
  }, [register]);

  const values = watch();

  const onSubmit = async (data: LoginValues) => {
    try {
      setSubmitError(null);
      const user = await login(data);
      onSuccess?.(user);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'No se pudo iniciar sesión.');
    }
  };

  const setFieldValue = (field: keyof LoginValues, value: string) => {
    setValue(field, value, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const validateField = (field: keyof LoginValues) => {
    void trigger(field);
  };

  const submit = handleSubmit(onSubmit);

  return {
    errors: {
      email: errors.email?.message,
      password: errors.password?.message,
    },
    isValid,
    isSubmitting,
    setFieldValue,
    submit,
    submitError,
    validateField,
    values,
  };
}

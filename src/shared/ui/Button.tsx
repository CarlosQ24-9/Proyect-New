import { Button as PaperButton } from 'react-native-paper';

interface ButtonProps {
  label: string;
  onPress: () => void;
  className?: string;
  disabled?: boolean;
  loading?: boolean;
}

export function Button({ label, onPress, className = '', disabled = false, loading = false }: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <PaperButton
      accessibilityRole="button"
      buttonColor="#1A3A5C"
      className={className}
      contentStyle={{ minHeight: 48 }}
      disabled={isDisabled}
      labelStyle={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}
      loading={loading}
      mode="contained"
      onPress={onPress}
      style={{ borderRadius: 12 }}
    >
      {label}
    </PaperButton>
  );
}

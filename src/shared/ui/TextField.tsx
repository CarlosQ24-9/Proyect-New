import { useEffect } from 'react';
import { Text, View, type KeyboardTypeOptions } from 'react-native';
import { TextInput as PaperTextInput } from 'react-native-paper';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface TextFieldProps {
  label: string;
  value: string;
  className?: string;
  placeholder?: string;
  error?: string | null;
  helperText?: string | null;
  helperTone?: 'neutral' | 'success' | 'error';
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  numberOfLines?: number;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
}

export function TextField({
  label,
  value,
  className = '',
  placeholder,
  error,
  helperText,
  helperTone = 'neutral',
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  multiline = false,
  numberOfLines,
  onChangeText,
  onBlur,
  onFocus,
}: TextFieldProps) {
  const supportingTone = error ? 'error' : helperTone;
  const borderState = useSharedValue(error ? 2 : 0);

  useEffect(() => {
    if (error) {
      borderState.value = withTiming(2, { duration: 180 });
    } else if (borderState.value === 2) {
      borderState.value = withTiming(0, { duration: 180 });
    }
  }, [borderState, error]);

  const animatedOutlineStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      borderState.value,
      [0, 1, 2],
      ['#CBD5E1', '#2563EB', '#DC2626'],
    ),
    borderWidth: 1 + Math.min(borderState.value, 1) * 1.5,
  }));

  const handleFocus = () => {
    if (!error) {
      borderState.value = withTiming(1, { duration: 220 });
    }

    onFocus?.();
  };

  const handleBlur = () => {
    borderState.value = withTiming(error ? 2 : 0, { duration: 220 });
    onBlur?.();
  };

  return (
    <View className={`gap-1.5 ${className}`}>
      <Animated.View className="rounded-xl" style={animatedOutlineStyle}>
        <PaperTextInput
          activeOutlineColor="transparent"
          autoCapitalize={autoCapitalize}
          contentStyle={{ color: '#0F172A', fontSize: 15 }}
          cursorColor="#2563EB"
          dense
          error={Boolean(error)}
          keyboardType={keyboardType}
          label={label}
          mode="outlined"
          multiline={multiline}
          numberOfLines={numberOfLines}
          onBlur={handleBlur}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          outlineColor="transparent"
          outlineStyle={{ borderColor: 'transparent', borderRadius: 12 }}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          secureTextEntry={secureTextEntry}
          style={{
            backgroundColor: '#FFFFFF',
            minHeight: multiline ? 96 : 48,
          }}
          textColor="#0F172A"
          textAlignVertical={multiline ? 'top' : 'center'}
          theme={{ roundness: 12 }}
          value={value}
        />
      </Animated.View>
      {error || helperText ? (
        <Text
          className={`text-xs ${
            supportingTone === 'error'
              ? 'text-red-600'
              : supportingTone === 'success'
                ? 'text-green-700'
                : 'text-slate-500'
          }`}
        >
          {error ?? helperText}
        </Text>
      ) : null}
    </View>
  );
}

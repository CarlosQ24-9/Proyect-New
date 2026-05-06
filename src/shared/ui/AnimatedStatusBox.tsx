import { useEffect } from 'react';
import { type StyleProp, Text, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

interface AnimatedStatusBoxProps {
  label: string;
  value: string;
  animationKey?: number | string;
  style?: StyleProp<ViewStyle>;
  className?: string;
  delay?: number;
  variant?: 'info' | 'success' | 'warning' | 'error';
}

const variantClasses = {
  info: 'bg-[#E8F4FD] border-[#CFE4F6]',
  success: 'bg-[#E8FDF5] border-[#C6F6E2]',
  warning: 'bg-[#FFF7E6] border-[#FFE8B0]',
  error: 'bg-[#FDEDED] border-[#F9C6C6]',
};

const variantTextClasses = {
  info: 'text-[#1A3A5C]',
  success: 'text-[#0D6B58]',
  warning: 'text-[#8B6914]',
  error: 'text-[#C0392B]',
};

export function AnimatedStatusBox({
  label,
  value,
  animationKey,
  style,
  className = '',
  delay = 0,
  variant = 'info',
}: AnimatedStatusBoxProps) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(-40);
  const borderWidth = useSharedValue(0);

  useEffect(() => {
    opacity.value = 0;
    translateX.value = -40;
    borderWidth.value = 0;

    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }),
    );

    translateX.value = withDelay(
      delay,
      withTiming(0, { duration: 600, easing: Easing.out(Easing.back(1.1)) }),
    );

    borderWidth.value = withDelay(
      delay + 200,
      withTiming(1, { duration: 400 }),
    );
  }, [animationKey, value, delay, borderWidth, opacity, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
    borderWidth: borderWidth.value,
  }));

  return (
    <Animated.View
      className={`rounded-xl border p-3.5 ${variantClasses[variant]} ${className}`}
      style={[animatedStyle, style]}
    >
      <Text className="text-xs font-bold uppercase mb-1 text-[#1A3A5C]">
        {label}
      </Text>
      <Text className={`text-sm leading-5 ${variantTextClasses[variant]}`}>
        {value}
      </Text>
    </Animated.View>
  );
}

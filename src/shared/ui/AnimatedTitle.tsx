import { useEffect } from 'react';
import { type StyleProp, type TextStyle, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

interface AnimatedTitleProps {
  text: string;
  animationKey?: number | string;
  style?: StyleProp<TextStyle>;
  className?: string;
  delay?: number;
  variant?: 'primary' | 'secondary' | 'accent';
  as?: 'h1' | 'h2' | 'h3';
}

const variantStyles = {
  primary: 'text-[#1A3A5C]',
  secondary: 'text-[#24415F]',
  accent: 'text-[#2563EB]',
};

const sizeStyles = {
  h1: 'text-2xl font-bold',
  h2: 'text-xl font-bold',
  h3: 'text-lg font-semibold',
};

export function AnimatedTitle({
  text,
  animationKey,
  style,
  className = '',
  delay = 0,
  variant = 'primary',
  as = 'h1',
}: AnimatedTitleProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const scale = useSharedValue(0.95);

  useEffect(() => {
    opacity.value = 0;
    translateY.value = 20;
    scale.value = 0.95;

    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );

    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );

    scale.value = withDelay(
      delay,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }),
    );
  }, [animationKey, delay, opacity, scale, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  return (
    <View className="overflow-hidden">
      <Animated.Text
        className={`${sizeStyles[as]} ${variantStyles[variant]} ${className}`}
        style={[animatedStyle, style]}
      >
        {text}
      </Animated.Text>
    </View>
  );
}

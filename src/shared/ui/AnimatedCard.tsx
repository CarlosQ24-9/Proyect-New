import { useEffect, type PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface AnimatedCardProps extends PropsWithChildren {
  animationKey?: number | string;
  className?: string;
  index?: number;
  style?: StyleProp<ViewStyle>;
}

export function AnimatedCard({ animationKey, children, className = '', index = 0, style }: AnimatedCardProps) {
  const progress = useSharedValue(0);
  const shadowOpacity = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    shadowOpacity.value = 0;

    progress.value = withDelay(
      index * 150,
      withSpring(1, {
        damping: 14,
        mass: 0.8,
        stiffness: 100,
        overshootClamping: false,
      }),
    );

    shadowOpacity.value = withDelay(
      index * 150 + 300,
      withTiming(0.1, { duration: 400 }),
    );
  }, [animationKey, index, progress, shadowOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: (1 - progress.value) * 50 },
      { scale: 0.9 + progress.value * 0.1 },
    ],
    shadowOpacity: shadowOpacity.value,
  }));

  return (
    <Animated.View
      className={`rounded-2xl border border-slate-100 bg-white p-4 ${className}`}
      key={`${animationKey ?? 'initial'}-${index}`}
      style={[
        animatedStyle,
        style,
        {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 8,
          elevation: 3,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

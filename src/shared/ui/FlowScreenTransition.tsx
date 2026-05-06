import { useCallback, type PropsWithChildren } from 'react';
import { StyleSheet, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type FlowTabRoute = 'proyectos' | 'registro' | 'libros';

const TAB_ORDER: Record<FlowTabRoute, number> = {
  proyectos: 0,
  registro: 1,
  libros: 2,
};

let lastFocusedTabIndex: number | null = null;

interface FlowScreenTransitionProps extends PropsWithChildren {
  className?: string;
  route: FlowTabRoute;
  style?: StyleProp<ViewStyle>;
}

export function FlowScreenTransition({
  children,
  className = '',
  route,
  style,
}: FlowScreenTransitionProps) {
  const { width } = useWindowDimensions();
  const progress = useSharedValue(0);
  const direction = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      const currentIndex = TAB_ORDER[route];
      const previousIndex = lastFocusedTabIndex;

      direction.value = previousIndex === null || previousIndex === currentIndex
        ? 0
        : currentIndex > previousIndex
          ? 1
          : -1;

      lastFocusedTabIndex = currentIndex;
      progress.value = 0;
      progress.value = withTiming(1, {
        duration: 640,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      });

      return () => {
        progress.value = 0;
      };
    }, [direction, progress, route]),
  );

  const animatedStyle = useAnimatedStyle(() => {
    const travel = Math.min(width * 0.2, 96);

    return {
      opacity: progress.value,
      transform: [
        { translateX: direction.value * (1 - progress.value) * travel },
        { translateY: (1 - progress.value) * 8 },
        { scale: 0.985 + progress.value * 0.015 },
      ],
    };
  });

  return (
    <Animated.View
      className={`flex-1 overflow-hidden ${className}`}
      style={[styles.container, animatedStyle, style]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

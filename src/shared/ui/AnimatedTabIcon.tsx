import { useEffect } from 'react';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface AnimatedTabIconProps {
  color: string;
  focused: boolean;
  name: IoniconName;
  size: number;
}

export function AnimatedTabIcon({ color, focused, name, size }: AnimatedTabIconProps) {
  const press = useSharedValue(1);
  const active = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    active.value = withTiming(focused ? 1 : 0, { duration: 220 });
    press.value = withSequence(
      withTiming(0.78, { duration: 90 }),
      withSpring(focused ? 1.12 : 1, {
        damping: 9,
        mass: 0.6,
        stiffness: 180,
      }),
      withSpring(focused ? 1.06 : 1, {
        damping: 12,
        mass: 0.6,
        stiffness: 150,
      }),
    );
  }, [active, focused, press]);

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      active.value,
      [0, 1],
      ['rgba(255,255,255,0)', 'rgba(26,58,92,0.12)'],
    ),
    transform: [
      { translateY: -active.value * 3 },
      { scale: press.value },
    ],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { rotateZ: `${active.value * -5}deg` },
    ],
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Animated.View style={iconStyle}>
        <Ionicons color={color} name={name} size={size} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: 18,
    height: 38,
    justifyContent: 'center',
    width: 46,
  },
});

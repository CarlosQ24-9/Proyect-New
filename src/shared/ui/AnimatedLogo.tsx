import { useEffect, useRef } from 'react';
import {
  Image,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface AnimatedLogoProps {
  source: ImageSourcePropType;
  animationKey?: number | string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  className?: string;
  size?: number;
  delay?: number;
  onAnimationComplete?: () => void;
}

export function AnimatedLogo({
  source,
  animationKey,
  style,
  imageStyle,
  className = '',
  size = 84,
  delay = 0,
  onAnimationComplete,
}: AnimatedLogoProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.3);
  const rotation = useSharedValue(-15);
  const translateY = useSharedValue(-30);
  const hasCompleted = useRef(false);

  useEffect(() => {
    hasCompleted.current = false;
    opacity.value = 0;
    scale.value = 0.3;
    rotation.value = -15;
    translateY.value = -30;

    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }),
    );

    scale.value = withDelay(
      delay,
      withSpring(1, {
        damping: 8,
        mass: 0.8,
        stiffness: 120,
        overshootClamping: false,
      }, (finished) => {
        if (finished && !hasCompleted.current) {
          hasCompleted.current = true;
          onAnimationComplete?.();
        }
      }),
    );

    rotation.value = withDelay(
      delay,
      withTiming(0, { duration: 700, easing: Easing.out(Easing.back(1.2)) }),
    );

    translateY.value = withDelay(
      delay,
      withSpring(0, { damping: 12, stiffness: 90 }),
    );
  }, [animationKey, delay, onAnimationComplete, opacity, rotation, scale, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
      { translateY: translateY.value },
    ],
  }));

  return (
    <Animated.View
      className={`items-center ${className}`}
      style={[
        {
          alignItems: 'center',
          height: size,
          justifyContent: 'center',
          width: Math.min(size * 3.2, 280),
        },
        animatedStyle,
        style,
      ]}
    >
      <Image
        resizeMode="contain"
        source={source}
        style={[{ height: size, width: Math.min(size * 3.2, 280) }, imageStyle]}
      />
    </Animated.View>
  );
}

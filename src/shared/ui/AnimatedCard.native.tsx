import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { MotiView } from 'moti';

interface AnimatedCardProps extends PropsWithChildren {
  animationKey?: number | string;
  className?: string;
  index?: number;
  style?: StyleProp<ViewStyle>;
}

export function AnimatedCard({ animationKey, children, className = '', index = 0, style }: AnimatedCardProps) {
  return (
    <MotiView
      animate={{ opacity: 1, scale: 1, translateY: 0 }}
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}
      from={{ opacity: 0, scale: 0.86, translateY: 72 }}
      key={`${animationKey ?? 'initial'}-${index}`}
      style={style}
      transition={{
        delay: index * 180,
        duration: 850,
        type: 'timing',
      }}
    >
      {children}
    </MotiView>
  );
}

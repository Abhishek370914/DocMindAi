import { motion } from 'framer-motion';
import type { TargetAndTransition } from 'framer-motion';

interface FloatingOrbProps {
  color: string;        // CSS color or gradient
  size: number;         // px
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  animationClass?: 'orb-1' | 'orb-2' | 'orb-3';
  blur?: number;        // px
  opacity?: number;
}

const orbVariants = {
  orb1: {
    x: [0, 30, -20, 40, 0],
    y: [0, -40, -60, -20, 0],
    scale: [1, 1.05, 0.95, 1.02, 1],
    transition: { duration: 12, ease: 'easeInOut', repeat: Infinity },
  },
  orb2: {
    x: [0, -40, 25, -10, 0],
    y: [0, 30, 50, 20, 0],
    scale: [1, 1.08, 0.92, 1.04, 1],
    transition: { duration: 10, ease: 'easeInOut', repeat: Infinity },
  },
  orb3: {
    x: [0, 50, -30, 20, 0],
    y: [0, 20, -30, 40, 0],
    scale: [1, 1.1, 0.9, 1.05, 1],
    transition: { duration: 14, ease: 'easeInOut', repeat: Infinity },
  },
};

type OrbVariantKey = keyof typeof orbVariants;

export function FloatingOrb({
  color,
  size,
  top,
  left,
  right,
  bottom,
  animationClass = 'orb-1',
  blur = 80,
  opacity = 0.35,
}: FloatingOrbProps) {
  const variantKey: OrbVariantKey =
    animationClass === 'orb-1' ? 'orb1' : animationClass === 'orb-2' ? 'orb2' : 'orb3';

  const variant = orbVariants[variantKey];
  const animateProps: TargetAndTransition = {
    x: variant.x,
    y: variant.y,
    scale: variant.scale,
    transition: {
      duration: variant.transition.duration,
      repeat: variant.transition.repeat,
      ease: 'easeInOut' as const,
    },
  };

  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size,
        height: size,
        top,
        left,
        right,
        bottom,
        background: color,
        filter: `blur(${blur}px)`,
        opacity,
      }}
      animate={animateProps}
    />
  );
}

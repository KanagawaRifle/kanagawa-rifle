import type { ReactNode } from 'react';

import styles from './liquid-glass.module.css';

interface LiquidGlassBackgroundProps {
  children: ReactNode;
}

/** リンクのページの壁紙 */
export function LiquidGlassBackground({ children }: LiquidGlassBackgroundProps) {
  return (
    <div className={styles.wallpaper}>
      <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">{children}</div>
    </div>
  );
}

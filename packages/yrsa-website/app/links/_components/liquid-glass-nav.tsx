import { cn } from '@/lib/utils';

import styles from './liquid-glass.module.css';

interface LiquidGlassNavProps {
  label: string;
  items: { id: string; title: string }[];
}

/**
 * まとまりへ移るボタンを並べたガラスのカプセル
 *
 * 画面の上端に留まり、一覧が下を通り抜けるときに背後がぼけて透ける。
 */
export function LiquidGlassNav({ label, items }: LiquidGlassNavProps) {
  return (
    <nav aria-label={label} className="sticky top-3 z-10 flex justify-center">
      <ul className={cn(styles.glass, 'flex gap-1 rounded-full p-1')}>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="block rounded-full px-4 py-1.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white/60 focus-visible:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-800"
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

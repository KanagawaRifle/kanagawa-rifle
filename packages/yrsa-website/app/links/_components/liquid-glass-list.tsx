import Image from 'next/image';

import { ExternalLinkIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

import styles from './liquid-glass.module.css';

export interface LinkItem {
  href: string;
  image: string;
  title: string;
  description?: string;
}

interface LiquidGlassListProps {
  id: string;
  title: string;
  links: LinkItem[];
}

/**
 * リンクを1つのまとまりとして、ガラスの台紙の上に行で並べる
 *
 * 行の区切りは左を空けた細い線（iOS の一覧と同じ）。行全体が新しいタブで開くリンクになる。
 */
export function LiquidGlassList({ id, title, links }: LiquidGlassListProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <div className={cn(styles.glass, 'overflow-hidden rounded-[26px]')}>
        <h2 id={`${id}-title`} className="px-5 pt-4 pb-2 text-lg font-semibold text-slate-900">
          {title}
        </h2>
        <ul>
          {links.map((link, index) => (
            <li key={link.href} className="relative">
              {index > 0 && (
                <span aria-hidden="true" className="absolute top-0 right-0 left-5 h-px bg-white/70 sm:left-[136px]" />
              )}
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-white/40 focus-visible:bg-white/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-800 active:bg-white/60"
              >
                <Image
                  src={link.image}
                  alt=""
                  width={405}
                  height={196}
                  sizes="96px"
                  loading="lazy"
                  className="hidden w-24 shrink-0 rounded-[10px] border border-white/70 sm:block"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-slate-900">{link.title}</span>
                  {link.description && <span className="mt-0.5 block text-sm text-slate-700">{link.description}</span>}
                </span>
                <ExternalLinkIcon className="size-4 shrink-0 text-slate-600" />
                <span className="sr-only">（外部サイト、新しいタブで開きます）</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

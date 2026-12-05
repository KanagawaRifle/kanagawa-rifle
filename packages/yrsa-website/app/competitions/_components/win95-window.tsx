import Image from 'next/image';
import Link from 'next/link';

import { cn } from '@/lib/utils';

import './win95.css';

interface Win95WindowProps {
  title: string;
  children: React.ReactNode;
  /** タイトルバーの閉じるボタンの移動先。省略すると閉じるボタンを出さない */
  closeHref?: string;
  /** 閉じるボタンの読み上げ名 */
  closeLabel?: string;
  /** 下端のステータスバーの欄。左の欄が残りの幅を取る */
  status?: React.ReactNode[];
  className?: string;
}

/**
 * Windows 95 風のウィンドウ
 *
 * タイトルバーのアイコンは協会のエンブレム。閉じるボタンは一つ上の階層へ戻るリンクにする。
 *
 * @example
 * <Win95Window title="月例会" closeHref="/competitions" closeLabel="競技会の一覧へ戻る">
 *   <p>コンテンツ</p>
 * </Win95Window>
 */
export function Win95Window({
  title,
  children,
  closeHref,
  closeLabel = '閉じる',
  status,
  className,
}: Win95WindowProps) {
  return (
    <div className={cn('w95-window', className)}>
      <div className="w95-titlebar">
        <Image src="/images/og-cover.jpg" alt="" width={16} height={16} className="w95-titlebar-icon" />
        <span className="w95-titlebar-text">{title}</span>
        {closeHref && (
          <Link href={closeHref} className="w95-titlebar-close" aria-label={closeLabel} title={closeLabel}>
            {/* Windows 95 の×は 8×7 の点で描かれている */}
            <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true" shapeRendering="crispEdges">
              <path
                fill="currentColor"
                d="M0 0h2v1H0zM6 0h2v1H6zM1 1h2v1H1zM5 1h2v1H5zM2 2h4v1H2zM3 3h2v1H3zM2 4h4v1H2zM1 5h2v1H1zM5 5h2v1H5zM0 6h2v1H0zM6 6h2v1H6z"
              />
            </svg>
          </Link>
        )}
      </div>
      <div className="w95-body">{children}</div>
      {status && status.length > 0 && (
        <div className="w95-statusbar">
          {status.map((item, index) => (
            <p key={index}>{item}</p>
          ))}
        </div>
      )}
    </div>
  );
}

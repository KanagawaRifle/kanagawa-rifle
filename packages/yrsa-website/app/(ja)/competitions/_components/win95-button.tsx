import Link from 'next/link';

import { cn } from '@/lib/utils';

import './win95.css';

interface Win95ButtonProps {
  href?: string;
  children: React.ReactNode;
  /** primary は既定のボタン（外側に黒い縁が付く）。ページの主な操作に1つだけ使う */
  variant?: 'default' | 'primary';
  external?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  className?: string;
  /** ボタンを無効化 */
  disabled?: boolean;
}

/**
 * Windows 95 風のボタン
 *
 * 色は灰色だけ。押せるものの区別は文字と既定のボタンの黒い縁で示す。
 *
 * @example
 * <Win95Button href="/page">リンク</Win95Button>
 * <Win95Button variant="primary" onClick={handleClick}>送信</Win95Button>
 */
export function Win95Button({
  href,
  children,
  variant = 'default',
  external = false,
  type = 'button',
  onClick,
  className,
  disabled = false,
}: Win95ButtonProps) {
  const classes = cn('w95-button', variant === 'primary' && 'w95-button-default', className);

  if (href && !disabled) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
          {children}
          <span className="sr-only">（新しいタブで開きます）</span>
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes} disabled={disabled} aria-disabled={disabled}>
      {children}
    </button>
  );
}

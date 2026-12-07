import type { Metadata } from 'next';
import Link from 'next/link';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import { TerminalCalendar } from './_components';
import styles from './terminal.module.css';

export const metadata: Metadata = {
  title: '事業計画',
  description: '横須賀市ライフル射撃協会の年間事業計画と予定表。',
  alternates: pageAlternates('/projects'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '事業計画',
          subtitle: '年間事業計画と予定表',
          theme: 'terminal',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

/** figlet の標準の書体で書いた「YRSA」 */
const banner = [
  '__   __ ____   ____      _',
  '\\ \\ / /|  _ \\ / ___|    / \\',
  ' \\ V / | |_) |\\___ \\   / _ \\',
  '  | |  |  _ <  ___) | / ___ \\',
  '  |_|  |_| \\_\\|____/ /_/   \\_\\',
].join('\n');

/** サイト内のページ。ls の出力としてディレクトリの形で並べる */
const directories = [
  { name: 'about', href: '/about' },
  { name: 'competitions', href: '/competitions' },
  { name: 'links', href: '/links' },
  { name: 'projects', href: null },
  { name: 'shooting-range', href: '/shooting-range' },
];

/**
 * プロンプトとコマンドの行
 *
 * 読み上げでは意味をなさないので隠し、代わりに label を見出しとして読ませる。
 */
function Command({ path = '~/projects', label, children }: { path?: string; label?: string; children?: string }) {
  return (
    <>
      {label && <h2 className="sr-only">{label}</h2>}
      <p className={styles.command} aria-hidden="true">
        <span className={styles.user}>yrsa@rifle</span>:<span className={styles.path}>{path}</span>$ {children}
        {children === undefined && <span className={styles.cursor} />}
      </p>
    </>
  );
}

export default function ProjectsPage() {
  const currentYear = new Date().getFullYear();
  const planFile = `project-${currentYear}.pdf`;

  return (
    <div className={styles.page}>
      <div className={styles.window}>
        <p className={styles.titlebar} aria-hidden="true">
          yrsa@rifle: ~/projects
        </p>

        <div className={styles.screen}>
          <Command path="~">cd projects</Command>
          <Command>cat README.txt</Command>
          <pre className={styles.banner} aria-hidden="true">
            {banner}
          </pre>
          <h1 className={styles.heading}>横須賀市ライフル射撃協会 事業計画・年間予定</h1>
          <p>年度は4月から翌年3月までです。</p>
          <p>
            令和{currentYear - 2018}年度（{currentYear}年度）の事業計画書は {planFile} です。
          </p>

          <Command label="事業計画書">ls</Command>
          <p>
            <a href={`/static/projects/${planFile}`} target="_blank" rel="noopener noreferrer">
              {planFile}
              <span className="sr-only">（令和{currentYear - 2018}年度 事業計画書、PDF、新しいタブで開きます）</span>
            </a>
          </p>

          <Command label="年間予定">calendar</Command>
          <TerminalCalendar />

          {/* 端末と同じく、calendar の出力が出終わってから次のコマンドを出す（読み込みで下の行が押し下げられて見えないように） */}
          <div className={styles.afterCalendar}>
            <Command label="サイト内のページ">ls ~</Command>
            {/* 折り返したときは行の間を 4px 空け、上下のリンクの中心を 24px 以上離す（WCAG 2.2 の 2.5.8） */}
            <ul className="flex flex-wrap gap-x-[2ch] gap-y-1">
              {directories.map(({ name, href }) => (
                <li key={name} className={styles.dir}>
                  {href ? <Link href={href}>{name}/</Link> : `${name}/`}
                </li>
              ))}
            </ul>

            <Command />
          </div>
        </div>
      </div>
    </div>
  );
}

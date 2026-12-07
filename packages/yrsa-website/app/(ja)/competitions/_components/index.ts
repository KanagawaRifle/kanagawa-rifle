// 'use client' の部品をここから export すると、使わないページにもブラウザ向けのコードが入る。
// 小さく多くのページで使う ScrollRegion だけを出し、API の説明のダイアログ（Radix）は月例会の結果のページが
// api-docs-modal から直接読み込む
export { Win95Window } from './win95-window';
export { Win95Button } from './win95-button';
export { Win95Toolbar } from './win95-toolbar';
export { ScrollRegion } from './scroll-region';

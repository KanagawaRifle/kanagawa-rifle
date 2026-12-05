// 'use client' の部品をここから export すると、使わないページにもブラウザ向けのコードが入る。
// 予定表の本体（FullCalendar）は lazy-google-calendar から遅延して読み込むので、ここには出さない
export { LazyGoogleCalendar } from './lazy-google-calendar';

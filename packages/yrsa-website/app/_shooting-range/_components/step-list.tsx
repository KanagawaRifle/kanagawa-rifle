import { cn } from '@/lib/utils';

import { figures, prose } from '../_lib/styles';

interface Step {
  title: string;
  body: string;
}

/**
 * 手順の一覧。路線図のように、手順を丸で示して線でつなぐ（アクセスのページの道順と同じ描き方。access/page.tsx）
 *
 * 狭い画面では線を縦に引いて手順を縦に並べ、幅 1024px 以上では線を横に引いて手順を横に並べる（来場から帰るまでの順が一目で分かる）。
 * 丸は白抜きにして、最後の手順だけ施設の色で塗りつぶす。番号は見出しの前に小さく添え、ol が読み上げるので画面上の数字は読み上げない。
 * 番号を大きくしたり枠で囲んだりせず、手順の間に矢印も置かない。
 * 横に並べるとき、線は各手順の丸から次の手順の丸まで引く（列の間は空けず、各手順の右に余白を取る）。
 * 手順が画面に入ったら、丸を出してから次の手順への線を上から下へ（横に並べるときは左から右へ）引き、線が届くころに次の丸を出す
 * （data-range-motion="line"・data-range-stop。app/globals.css）。
 */
export function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol
      className="max-w-2xl lg:grid lg:max-w-none lg:grid-cols-[repeat(var(--steps),minmax(0,1fr))]"
      style={{ '--steps': steps.length } as React.CSSProperties}
      role="list"
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li
            key={step.title}
            data-range-motion="line"
            className={cn(
              // 線を引く向き（--range-line-from。縦は上から、横は左から伸ばす）
              'relative grid grid-cols-[1.25rem_1fr] gap-x-4 pb-7 last:pb-0 lg:block lg:pr-8 lg:pb-0 lg:[--range-line-from:0_1]',
              // 次の手順へつなぐ線（縦。幅 1024px 以上は横）
              'not-last:before:bg-park-200 not-last:before:absolute not-last:before:top-4 not-last:before:-bottom-1 not-last:before:left-2.5 not-last:before:w-0.5 not-last:before:-translate-x-1/2',
              'lg:not-last:before:top-[0.4375rem] lg:not-last:before:right-0 lg:not-last:before:bottom-auto lg:not-last:before:left-2 lg:not-last:before:h-0.5 lg:not-last:before:w-auto lg:not-last:before:translate-x-0',
            )}
          >
            <span
              aria-hidden="true"
              data-range-stop=""
              className={cn(
                'border-park-700 relative z-10 mt-[0.4375rem] block h-4 w-4 justify-self-center rounded-full border-2 lg:mt-0 lg:justify-self-start',
                isLast ? 'bg-park-700' : 'bg-white',
              )}
            />
            <div className="lg:mt-5">
              <h3 className="text-base leading-7 font-bold text-stone-900 sm:text-lg">
                <span aria-hidden="true" className={cn(figures, 'text-park-700 mr-2')}>
                  {index + 1}
                </span>
                {step.title}
              </h3>
              {/* 横に並べたときは列が狭いので、両端揃えにしない（字の間が空きすぎる） */}
              <p className={`${prose} mt-1 text-sm leading-relaxed text-stone-700 lg:text-left`}>{step.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

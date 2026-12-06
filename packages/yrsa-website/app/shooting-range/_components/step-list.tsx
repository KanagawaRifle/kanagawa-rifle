import { prose } from '../_lib/styles';

interface Step {
  title: string;
  body: string;
}

/**
 * 手順の一覧。番号を数字だけで置き、手順と手順の間を細い罫線で区切る
 *
 * 狭い画面では番号を左の列に置いて縦に並べ、幅 1024px 以上では手順を横に並べる（来場から帰るまでの順が一目で分かる）。
 * 横に並べるときも、番号を囲む枠や手順の間の矢印は置かず、各手順の上の細い罫線だけで区切る。
 * 番号は ol が読み上げるので、画面上の数字は読み上げない。
 */
export function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol
      className="max-w-2xl divide-y divide-stone-200 border-y border-stone-200 border-t-stone-300 lg:grid lg:max-w-none lg:grid-cols-[repeat(var(--steps),minmax(0,1fr))] lg:gap-x-8 lg:divide-y-0 lg:border-y-0"
      style={{ '--steps': steps.length } as React.CSSProperties}
      role="list"
    >
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="grid grid-cols-[2.25rem_1fr] gap-x-3 py-4 sm:grid-cols-[3rem_1fr] lg:block lg:border-t lg:border-stone-300 lg:pt-4 lg:pb-0"
        >
          <span
            aria-hidden="true"
            className="text-range-800 text-2xl leading-7 font-bold tabular-nums lg:block lg:text-[2.5rem] lg:leading-none"
          >
            {index + 1}
          </span>
          <div className="lg:mt-4">
            <h3 className="text-base leading-7 font-bold text-stone-900 sm:text-lg">{step.title}</h3>
            {/* 横に並べたときは列が狭いので、両端揃えにしない（字の間が空きすぎる） */}
            <p className={`${prose} mt-1 text-sm leading-relaxed text-stone-700 lg:text-left`}>{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

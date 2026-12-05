interface Step {
  title: string;
  body: string;
}

/**
 * 手順の一覧。公共施設の「ご利用の流れ」と同じく、手順ごとの枠を下向きの三角でつなぐ
 *
 * 三角は CSS で描き、番号は ol が読み上げるので画面上の数字は読み上げない。
 */
export function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="space-y-6" role="list">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="relative border border-stone-300 not-last:after:absolute not-last:after:-bottom-[1.1rem] not-last:after:left-1/2 not-last:after:-translate-x-1/2 not-last:after:border-x-[12px] not-last:after:border-t-[10px] not-last:after:border-x-transparent not-last:after:border-t-stone-400"
        >
          <div className="bg-range-50 flex items-center gap-3 border-b border-stone-300 px-4 py-2">
            <span
              aria-hidden="true"
              className="bg-range-800 flex h-7 w-7 shrink-0 items-center justify-center text-sm font-bold text-white tabular-nums"
            >
              {index + 1}
            </span>
            <h3 className="font-bold text-stone-900">{step.title}</h3>
          </div>
          <p className="px-4 py-3 text-sm leading-relaxed text-stone-800">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}

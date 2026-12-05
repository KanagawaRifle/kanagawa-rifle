interface Step {
  title: string;
  body: string;
}

/**
 * 手順の一覧。番号の欄を付けた枠を上から並べ、枠と枠の間に下向きの三角を置く（施設の「ご利用の流れ」の形）
 *
 * 番号は ol が読み上げるので、画面上の数字は読み上げない。三角は CSS で描く。
 */
export function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="max-w-2xl space-y-7" role="list">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="not-last:after:border-t-range-800 relative grid grid-cols-[2.75rem_1fr] border border-stone-300 not-last:after:absolute not-last:after:top-full not-last:after:left-1/2 not-last:after:mt-2 not-last:after:-translate-x-1/2 not-last:after:border-x-[0.625rem] not-last:after:border-t-[0.625rem] not-last:after:border-x-transparent"
        >
          <span
            aria-hidden="true"
            className="bg-range-800 flex items-center justify-center text-lg font-bold text-white tabular-nums"
          >
            {index + 1}
          </span>
          <div className="px-3 py-3 sm:px-4">
            <h3 className="text-base leading-snug font-bold text-stone-900 sm:text-lg">{step.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-stone-800">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

interface Step {
  title: string;
  body: string;
}

/**
 * 手順の一覧。番号の丸を縦の線でつなぎ、上から順に読めるようにする
 *
 * 番号は ol が読み上げるので、画面上の数字は読み上げない。
 */
export function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="max-w-2xl" role="list">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="not-last:after:bg-range-200 relative grid grid-cols-[2.25rem_1fr] gap-x-4 pb-7 not-last:after:absolute not-last:after:top-10 not-last:after:bottom-1 not-last:after:left-[1.125rem] not-last:after:w-0.5 not-last:after:-translate-x-1/2 last:pb-0"
        >
          <span
            aria-hidden="true"
            className="bg-range-800 flex h-9 w-9 items-center justify-center rounded-full text-base font-bold text-white tabular-nums"
          >
            {index + 1}
          </span>
          <div className="pt-1">
            <h3 className="text-base leading-snug font-bold text-stone-900 sm:text-lg">{step.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-stone-800">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

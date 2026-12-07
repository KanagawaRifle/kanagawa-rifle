import { RangeLayout } from '@/app/_shooting-range/_components/range-layout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RangeLayout locale="ja">{children}</RangeLayout>;
}

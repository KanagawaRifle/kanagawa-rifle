import { CompetitionsView, competitionsMetadata } from '@/app/_shooting-range/_views/competitions';

export const metadata = competitionsMetadata('ja');

export default function Page() {
  return <CompetitionsView locale="ja" />;
}

import { CompetitionsView, competitionsMetadata } from '@/app/_shooting-range/_views/competitions';

export const metadata = competitionsMetadata('en');

export default function Page() {
  return <CompetitionsView locale="en" />;
}

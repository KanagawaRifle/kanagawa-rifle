import { AccessView, accessMetadata } from '@/app/_shooting-range/_views/access';

export const metadata = accessMetadata('ja');

export default function Page() {
  return <AccessView locale="ja" />;
}

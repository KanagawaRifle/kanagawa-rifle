import { GuideView, guideMetadata } from '@/app/_shooting-range/_views/guide';

export const metadata = guideMetadata('ja');

export default function Page() {
  return <GuideView locale="ja" />;
}

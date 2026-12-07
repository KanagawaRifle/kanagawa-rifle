import { GuideView, guideMetadata } from '@/app/_shooting-range/_views/guide';

export const metadata = guideMetadata('en');

export default function Page() {
  return <GuideView locale="en" />;
}

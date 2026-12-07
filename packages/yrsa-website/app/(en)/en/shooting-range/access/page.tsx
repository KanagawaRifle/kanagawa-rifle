import { AccessView, accessMetadata } from '@/app/_shooting-range/_views/access';

export const metadata = accessMetadata('en');

export default function Page() {
  return <AccessView locale="en" />;
}

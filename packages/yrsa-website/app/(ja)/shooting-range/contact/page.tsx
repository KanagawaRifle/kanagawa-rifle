import { ContactView, contactMetadata } from '@/app/_shooting-range/_views/contact';

export const metadata = contactMetadata('ja');

export default function Page() {
  return <ContactView locale="ja" />;
}

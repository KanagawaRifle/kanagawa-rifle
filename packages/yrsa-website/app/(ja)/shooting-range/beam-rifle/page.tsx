import { BeamRifleView, beamRifleMetadata } from '@/app/_shooting-range/_views/beam-rifle';

export const metadata = beamRifleMetadata('ja');

export default function Page() {
  return <BeamRifleView locale="ja" />;
}

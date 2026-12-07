import { BeamRifleView, beamRifleMetadata } from '@/app/_shooting-range/_views/beam-rifle';

export const metadata = beamRifleMetadata('en');

export default function Page() {
  return <BeamRifleView locale="en" />;
}

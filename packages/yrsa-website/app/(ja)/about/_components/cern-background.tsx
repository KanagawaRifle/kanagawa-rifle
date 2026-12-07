import type { ReactNode } from 'react';
import './cern.css';

interface CernBackgroundProps {
  children: ReactNode;
}

/** 協会紹介のページの台紙。幅は Mosaic の文書ウィンドウの既定（620px）。見た目は cern.css を参照 */
export function CernBackground({ children }: CernBackgroundProps) {
  return (
    <div className="cern-page">
      <div className="mx-auto max-w-[620px] px-2.5 py-2.5">{children}</div>
    </div>
  );
}

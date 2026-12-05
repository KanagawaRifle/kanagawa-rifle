import { Breadcrumb, type BreadcrumbItem } from '@/components';

import { Win95Button } from './win95-button';

interface Win95ToolbarProps {
  /** 「戻る」ボタンの移動先 */
  backHref: string;
  backLabel?: string;
  /** 渡すと、エクスプローラーのアドレスバーの形でパンくずを並べる */
  breadcrumb?: { items: BreadcrumbItem[]; current: string };
}

/** ウィンドウ上端のツールバー（戻るボタンとアドレスバー） */
export function Win95Toolbar({ backHref, backLabel = '戻る', breadcrumb }: Win95ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Win95Button href={backHref}>← {backLabel}</Win95Button>
      {breadcrumb && (
        <div className="w95-addressbar min-w-64 flex-1">
          <span aria-hidden="true">アドレス</span>
          <div className="w95-field">
            <Breadcrumb items={breadcrumb.items} current={breadcrumb.current} />
          </div>
        </div>
      )}
    </div>
  );
}

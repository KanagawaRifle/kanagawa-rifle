'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import Image from 'next/image';

import { ScrollRegion } from './scroll-region';
import { Dialog, DialogOverlay, DialogPortal, DialogTrigger } from './ui/dialog';

import './win95.css';

interface ApiDocsModalProps {
  trigger: React.ReactNode;
}

/**
 * 月例会の結果 API の説明を、Windows 95 のダイアログの形で開く
 *
 * 共通の DialogContent は右上に別の閉じるボタンを足すので、タイトルバーの×だけにするため Radix の Content を直接使う。
 */
export function ApiDocsModal({ trigger }: ApiDocsModalProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="w95-window w95-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[calc(100%-1rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col"
        >
          <div className="w95-titlebar">
            <Image src="/images/og-cover.jpg" alt="" width={16} height={16} className="w95-titlebar-icon" />
            <DialogPrimitive.Title className="w95-titlebar-text">API Documentation</DialogPrimitive.Title>
            <DialogPrimitive.Close className="w95-titlebar-close" aria-label="閉じる">
              <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true" shapeRendering="crispEdges">
                <path
                  fill="currentColor"
                  d="M0 0h2v1H0zM6 0h2v1H6zM1 1h2v1H1zM5 1h2v1H5zM2 2h4v1H2zM3 3h2v1H3zM2 4h4v1H2zM1 5h2v1H1zM5 5h2v1H5zM0 6h2v1H0zM6 6h2v1H6z"
                />
              </svg>
            </DialogPrimitive.Close>
          </div>

          <ScrollRegion label="API Documentation" className="w95-body min-h-0 flex-1 overflow-y-auto text-xs">
            <section className="w95-group">
              <h2 className="w95-group-title">Base URL</h2>
              <div className="w95-field">
                <code>/api/competitions/monthly/results</code>
              </div>
            </section>

            <section className="w95-group flex flex-col gap-2">
              <h2 className="w95-group-title">Endpoints</h2>

              <section className="w95-group flex flex-col gap-2">
                <h3 className="w95-group-title">GET /api/competitions/monthly/results</h3>
                <p>結果一覧を取得（フィルタ可能）</p>

                <div>
                  <h4 className="mb-1 font-bold">Query Parameters</h4>
                  <ScrollRegion label="Query Parameters" className="w95-field w95-flush overflow-x-auto">
                    <table className="w95-table text-[11px]">
                      <thead>
                        <tr>
                          <th className="text-left">パラメータ</th>
                          <th className="text-left">型</th>
                          <th className="text-left">説明</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <code>year</code>
                          </td>
                          <td>number</td>
                          <td>年度（例: 2024）</td>
                        </tr>
                        <tr>
                          <td>
                            <code>date</code>
                          </td>
                          <td>string</td>
                          <td>日付（YYYY-MM-DD）</td>
                        </tr>
                        <tr>
                          <td>
                            <code>event</code>
                          </td>
                          <td>string</td>
                          <td>種目（AR60S, AP60, HR40, BR60S, BR40FR, BP60）</td>
                        </tr>
                        <tr>
                          <td>
                            <code>name</code>
                          </td>
                          <td>string</td>
                          <td>選手名（部分一致）</td>
                        </tr>
                      </tbody>
                    </table>
                  </ScrollRegion>
                </div>

                <div>
                  <h4 className="mb-1 font-bold">Example</h4>
                  <ScrollRegion label="Example" className="w95-field overflow-x-auto">
                    <code className="text-[10px]">GET /api/competitions/monthly/results?year=2024&event=AR60S</code>
                  </ScrollRegion>
                </div>
              </section>

              <section className="w95-group flex flex-col gap-2">
                <h3 className="w95-group-title">GET /api/competitions/monthly/results/years</h3>
                <p>利用可能な年度一覧を取得</p>

                <div>
                  <h4 className="mb-1 font-bold">Response Example</h4>
                  <ScrollRegion as="pre" label="Response Example" className="w95-field overflow-x-auto text-[10px]">
                    {`{
  "data": [
    {
      "year": 2025,
      "count": 8,
      "eventCount": 85,
      "dateRange": {
        "start": "2025-04-26",
        "end": "2025-11-22"
      }
    }
  ],
  "meta": { "total": 2 }
}`}
                  </ScrollRegion>
                </div>
              </section>
            </section>

            <section className="w95-group">
              <h2 className="w95-group-title">Response Format</h2>
              <ScrollRegion as="pre" label="Response Format" className="w95-field overflow-x-auto text-[10px]">
                {`{
  "data": [
    {
      "date": "2024-11-23",
      "event": "AR60S",
      "rank": 1,
      "name": "選手名",
      "series": [101.8, 99.7, 99.8, 102.3, 100.6, 102.3],
      "total": 606.5,
      "remarks": ""
    }
  ],
  "meta": {
    "total": 100,
    "dates": 12,
    "events": ["AR60S", "AP60", ...],
    "fiscalYears": [2025, 2024],
    "filters": { ... }
  }
}`}
              </ScrollRegion>
            </section>

            <section className="w95-group">
              <h2 className="w95-group-title">Error Responses</h2>
              <ScrollRegion label="Error Responses" className="w95-field w95-flush overflow-x-auto">
                <table className="w95-table text-[11px]">
                  <thead>
                    <tr>
                      <th className="text-left">Status</th>
                      <th className="text-left">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code>400</code>
                      </td>
                      <td>Invalid parameter</td>
                    </tr>
                    <tr>
                      <td>
                        <code>500</code>
                      </td>
                      <td>Internal server error</td>
                    </tr>
                  </tbody>
                </table>
              </ScrollRegion>
            </section>
          </ScrollRegion>

          <div className="w95-statusbar">
            <p>REST API for competition results</p>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

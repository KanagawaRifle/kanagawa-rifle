import { describe, expect, it } from 'vitest';

import {
  dayHeadline,
  headlineLabel,
  dayShortLabel,
  describeService,
  describeServiceNow,
  descriptionLines,
  eventKind,
  formatUpdated,
  fromGoogleItem,
  getDayStatus,
  htmlToText,
  joinServiceTexts,
  monthsBetween,
  parseServiceLines,
  parseServiceValue,
  regularWindows,
  type ScheduleEvent,
  type ScheduleSnapshot,
  serviceTextParts,
  serviceTone,
  toMinutes,
} from './range-schedule';

/** 終日の予定（end は最後の日を含む） */
function allDay(title: string, start: string, end = start, description = '', location = ''): ScheduleEvent {
  return {
    id: `${title}-${start}`,
    title,
    description,
    descriptionHtml: description,
    location,
    startDate: start,
    endDate: end,
  };
}

/** 時刻のある予定 */
function timed(title: string, date: string, from: string, to: string, description = ''): ScheduleEvent {
  return { ...allDay(title, date, date, description), startMinutes: toMinutes(from), endMinutes: toMinutes(to) };
}

function ready(...events: ScheduleEvent[]): ScheduleSnapshot {
  return { state: 'ready', events, updated: '2026-12-05T00:12:00Z' };
}

/** その日の一般練習・ビーム体験の文 */
function describe2(date: string, schedule: ScheduleSnapshot) {
  const day = getDayStatus(date, schedule);
  return {
    general: describeService('general', day.general, day.facility, 'ja'),
    beam: describeService('beam', day.beam, day.facility, 'ja'),
    day,
  };
}

describe('parseServiceValue', () => {
  const general = regularWindows.general;
  const beam = regularWindows.beam;

  it.each([
    ['通常どおり', { kind: 'regular' }],
    ['利用可', { kind: 'regular' }],
    ['終日不可', { kind: 'windows', windows: [] }],
    ['休止', { kind: 'windows', windows: [] }],
    ['確認中', { kind: 'pending' }],
    ['未定', { kind: 'pending' }],
    ['', { kind: 'pending' }],
    // 読めない書き方は、利用できるとも不可とも決めない
    ['大丈夫だと思います', { kind: 'pending' }],
    ['利用可（一部不可）', { kind: 'pending' }],
    ['13時再開', { kind: 'pending' }],
  ])('reads %s', (value, expected) => {
    expect(parseServiceValue(value, general)).toEqual(expected);
  });

  it('reads times written in full-width digits, kanji and ranges', () => {
    expect(parseServiceValue('１３：００から', general)).toEqual({
      kind: 'windows',
      windows: [{ from: 780, to: 1260 }],
    });
    expect(parseServiceValue('13時から', general)).toEqual({ kind: 'windows', windows: [{ from: 780, to: 1260 }] });
    expect(parseServiceValue('12:00まで', general)).toEqual({ kind: 'windows', windows: [{ from: 510, to: 720 }] });
    expect(parseServiceValue('10時半〜12時', general)).toEqual({ kind: 'windows', windows: [{ from: 630, to: 720 }] });
    expect(parseServiceValue('9:00～12:00、15:00〜', general)).toEqual({
      kind: 'windows',
      windows: [
        { from: 540, to: 720 },
        { from: 900, to: 1260 },
      ],
    });
  });

  it('reads the morning and the afternoon, and clamps times to the regular hours', () => {
    expect(parseServiceValue('午前のみ', beam)).toEqual({ kind: 'windows', windows: [{ from: 540, to: 720 }] });
    expect(parseServiceValue('午前のみ休止', beam)).toEqual({ kind: 'windows', windows: [{ from: 720, to: 900 }] });
    expect(parseServiceValue('午前は休止、午後は通常どおり', general)).toEqual({
      kind: 'windows',
      windows: [{ from: 720, to: 1260 }],
    });
    expect(parseServiceValue('7:00から', general)).toEqual({ kind: 'windows', windows: [{ from: 510, to: 1260 }] });
  });

  it('removes the hours marked as unavailable from the regular hours', () => {
    expect(parseServiceValue('10:00〜12:00 休止', general)).toEqual({
      kind: 'windows',
      windows: [
        { from: 510, to: 600 },
        { from: 720, to: 1260 },
      ],
    });
  });

  it('reads opening after the competition, with or without an expected time', () => {
    expect(parseServiceValue('大会終了後から', general)).toEqual({ kind: 'after-event' });
    expect(parseServiceValue('大会終了後から（15時ごろの見込み）', general)).toEqual({
      kind: 'after-event',
      expected: 900,
    });
  });
});

describe('parseServiceLines', () => {
  it('finds the general practice and beam rifle lines, with or without a date', () => {
    const lines = parseServiceLines(
      '申込フォーム https://forms.gle/x\n一般練習：13:00から\n【ビーム体験】休止\n12/6 一般練習: 大会終了後から\n体験会を開きます',
    );
    expect(lines).toEqual([
      { service: 'general', value: '13:00から' },
      { service: 'beam', value: '休止' },
      { service: 'general', month: 12, day: 6, value: '大会終了後から' },
    ]);
  });
});

describe('fromGoogleItem', () => {
  it('turns an all-day event into Japanese dates with the last day included', () => {
    expect(
      fromGoogleItem({
        id: 'a',
        summary: '冬季ランクリスト競技会',
        start: { date: '2026-12-05' },
        end: { date: '2026-12-07' },
        updated: '2026-04-03T12:13:48.000Z',
      }),
    ).toMatchObject({ startDate: '2026-12-05', endDate: '2026-12-06', title: '冬季ランクリスト競技会' });
  });

  it('turns a timed event into Japanese times, including one that ends at midnight', () => {
    expect(
      fromGoogleItem({
        summary: '月例会',
        start: { dateTime: '2026-12-26T00:00:00Z' },
        end: { dateTime: '2026-12-26T10:15:00Z' },
      }),
    ).toMatchObject({ startDate: '2026-12-26', endDate: '2026-12-26', startMinutes: 540, endMinutes: 1155 });
    expect(
      fromGoogleItem({
        summary: '夜',
        start: { dateTime: '2026-12-26T20:00:00+09:00' },
        end: { dateTime: '2026-12-27T00:00:00+09:00' },
      }),
    ).toMatchObject({ endDate: '2026-12-26', endMinutes: 1440 });
  });

  it('drops cancelled events and keeps the description lines as text', () => {
    expect(fromGoogleItem({ status: 'cancelled', start: { date: '2026-12-05' }, end: { date: '2026-12-06' } })).toBe(
      null,
    );
    expect(htmlToText('一般練習：13:00から<br>ビーム体験&#xFF1A;休止<ul><li><a href="x">申込</a></li></ul>')).toBe(
      '一般練習：13:00から\nビーム体験：休止\n申込',
    );
    expect(htmlToText('<p class="x">一般練習：休止</p><BR/>ビーム体験：休止<pre>注</pre>')).toBe(
      '一般練習：休止\nビーム体験：休止注',
    );
  });

  it('leaves no piece of a tag in the text, even one that is not closed', () => {
    expect(htmlToText('<scr<script>ipt>一般練習：休止<script')).toBe('ipt>一般練習：休止');
    expect(htmlToText('&lt;b&gt; は文字のまま')).toBe('<b> は文字のまま');
  });

  it('keeps a character reference beyond Unicode as it is, instead of failing on the whole calendar', () => {
    expect(htmlToText('一般練習：休止&#99999999;&#x110000;')).toBe('一般練習：休止&#99999999;&#x110000;');
    expect(htmlToText('行1&#10;行2')).toBe('行1\n行2');
  });
});

describe('descriptionLines', () => {
  it('gives the text and the links of each line, with the link addresses decoded', () => {
    expect(
      descriptionLines(
        '射座割：<a href="https://www.google.com/url?q=https://e.test/a.pdf&amp;sa=D" target="_blank"><u>A</u></a>（更新）' +
          "<br><a href='https://e.test/b'>成績</a> と <a href=https://e.test/c>要項</a>\n<a>名前だけ</a>",
      ),
    ).toEqual([
      {
        text: '射座割：A（更新）',
        links: [{ href: 'https://www.google.com/url?q=https://e.test/a.pdf&sa=D', text: 'A' }],
      },
      {
        text: '成績 と 要項',
        links: [
          { href: 'https://e.test/b', text: '成績' },
          { href: 'https://e.test/c', text: '要項' },
        ],
      },
      { text: '名前だけ', links: [] },
    ]);
  });

  it('ends a link at the end of its line and leaves out empty lines', () => {
    expect(descriptionLines('<ul><li><a href="x">射座割<br>第2版</a></li></ul><p></p>')).toEqual([
      { text: '射座割', links: [{ href: 'x', text: '射座割' }] },
      { text: '第2版', links: [{ href: 'x', text: '第2版' }] },
    ]);
    expect(descriptionLines('<a href="x">成績')).toEqual([{ text: '成績', links: [{ href: 'x', text: '成績' }] }]);
  });
});

describe('eventKind', () => {
  it('tells closures, extra openings, classes, events elsewhere and other events apart', () => {
    expect(eventKind(allDay('台風のため休場', '2026-06-03'))).toBe('closure');
    expect(eventKind(allDay('定休日', '2026-12-07'))).toBe('closure');
    expect(eventKind(allDay('臨時開場', '2026-12-07'))).toBe('opening');
    expect(eventKind(allDay('射撃教室', '2026-12-08'))).toBe('class');
    expect(eventKind(allDay('射撃教室', '2026-12-08', '2026-12-08', '一般練習：17:00まで'))).toBe('event');
    expect(eventKind(allDay('三県大口径長瀞大会', '2027-03-06'))).toBe('offsite');
    expect(eventKind(allDay('講習会', '2026-12-12', '2026-12-12', '', '横須賀市総合福祉会館'))).toBe('offsite');
    expect(eventKind(allDay('月例会', '2026-12-26', '2026-12-26', '', 'くりはま花の国エアライフル射撃場'))).toBe(
      'event',
    );
    expect(eventKind(allDay('冬季ランクリスト競技会', '2026-12-05'))).toBe('event');
  });

  it('treats a staff notice as not affecting public use, unless it closes the range or has availability lines', () => {
    expect(eventKind(allDay('お知らせ：駐車場の工事', '2026-12-01'))).toBe('notice');
    expect(eventKind(allDay('【お知らせ】月例会の申込方法', '2026-12-01'))).toBe('notice');
    expect(eventKind(allDay('お知らせ：臨時休場', '2026-12-09'))).toBe('closure');
    expect(eventKind(allDay('お知らせ：照明の点検', '2026-12-17', '2026-12-17', 'ビーム体験：休止'))).toBe('event');
    const notice = getDayStatus('2026-12-04', ready(allDay('お知らせ：駐車場の工事', '2026-12-01', '2026-12-09')));
    expect(describeService('general', notice.general, notice.facility, 'ja')).toBe(
      '利用可 8:30〜21:00（最終受付 20:00）',
    );
  });
});

describe('getDayStatus', () => {
  it('opens on a regular day with the regular hours and the beam rifle reception', () => {
    const { general, beam, day } = describe2('2026-12-04', ready());
    expect(day.facility).toEqual({ open: true, basis: 'regular' });
    expect(general).toBe('利用可 8:30〜21:00（最終受付 20:00）');
    expect(beam).toBe('利用可 受付 9:00〜15:00');
    expect(dayShortLabel(day, undefined, 'ja')).toBe('開場');
  });

  it('closes on Mondays, on the weekday after a Monday holiday and over the new year', () => {
    expect(getDayStatus('2026-12-07', ready()).facility).toEqual({ open: false, basis: 'regular', reason: '月曜休場' });
    expect(getDayStatus('2027-01-11', ready()).facility.open).toBe(true);
    expect(getDayStatus('2027-01-12', ready()).facility).toMatchObject({ open: false, reason: '祝日明けの休場' });
    const yearEnd = describe2('2026-12-30', ready(allDay('年末年始休場', '2026-12-29', '2027-01-03')));
    expect(yearEnd.day.facility).toEqual({ open: false, basis: 'regular', reason: '年末年始の休場' });
    expect(yearEnd.general).toBe('休場日のため利用不可');
    expect(dayShortLabel(yearEnd.day, undefined, 'ja')).toBe('休場');
  });

  it('lets a temporary closure on the calendar take priority over a regular opening day', () => {
    const { day, general } = describe2('2026-12-09', ready(allDay('臨時休場', '2026-12-08', '2026-12-10')));
    expect(day.facility).toEqual({ open: false, basis: 'changed', reason: '臨時休場' });
    expect(general).toBe('休場日のため利用不可');
  });

  it('opens on a regular closing day when the calendar says so', () => {
    const { day, general } = describe2('2026-12-07', ready(allDay('臨時開場', '2026-12-07')));
    expect(day.facility).toEqual({ open: true, basis: 'changed' });
    expect(general).toBe('通常どおり利用可 8:30〜21:00（最終受付 20:00）');
    expect(day.general.reasons).toEqual(['臨時開場']);
  });

  it('closes only for the hours of a timed closure', () => {
    const { day, general, beam } = describe2('2026-12-09', ready(timed('臨時休場', '2026-12-09', '13:00', '21:00')));
    expect(day.facility).toMatchObject({ open: true, basis: 'changed', reason: '臨時休場' });
    expect(general).toBe('13:00まで利用可');
    expect(beam).toBe('13:00まで利用可');
  });

  it('does not decide anything from a competition name alone: both stay to be confirmed', () => {
    // 2026-12-06 の再現例。大会名だけでは終日貸切とも、利用できるとも決めない
    const { day, general, beam } = describe2(
      '2026-12-06',
      ready(allDay('冬季ランクリスト競技会', '2026-12-05', '2026-12-06')),
    );
    expect(day.facility).toEqual({ open: true, basis: 'regular' });
    expect(general).toBe('確認中');
    expect(beam).toBe('確認中');
    expect(day.general).toMatchObject({ basis: 'pending', reasons: ['冬季ランクリスト競技会'] });
    expect(serviceTone('general', day.general, day.facility)).toBe('pending');
    expect(dayShortLabel(day, undefined, 'ja')).toBe('確認中');
  });

  it('allows general practice only, when the beam rifle experience is suspended', () => {
    const event = allDay('月例会', '2026-12-26', '2026-12-26', '一般練習：通常どおり\nビーム体験：休止');
    const { day, general, beam } = describe2('2026-12-26', ready(event));
    expect(general).toBe('通常どおり利用可 8:30〜21:00（最終受付 20:00）');
    expect(beam).toBe('終日利用不可');
    expect(dayShortLabel(day, undefined, 'ja')).toBe('制限あり');
    expect(dayShortLabel(day, 'beam', 'ja')).toBe('利用不可');
  });

  it('suspends the beam rifle only in the morning and keeps the afternoon', () => {
    const event = allDay('講習会', '2026-12-12', '2026-12-12', 'ビーム体験：午前のみ休止\n一般練習：通常どおり');
    const { general, beam } = describe2('2026-12-12', ready(event));
    expect(beam).toBe('午後のみ（12:00から）利用可');
    expect(general).toBe('通常どおり利用可 8:30〜21:00（最終受付 20:00）');
  });

  it('describes different conditions in the morning and the afternoon', () => {
    const event = allDay('月例会', '2026-12-26', '2026-12-26', '一般練習：13:00から\nビーム体験：12:00まで');
    const { general, beam } = describe2('2026-12-26', ready(event));
    expect(general).toBe('13:00から利用可');
    expect(beam).toBe('午前のみ（12:00まで）利用可');
  });

  it('opens after the competition when its end time is not decided yet', () => {
    const event = allDay(
      '冬季ランクリスト競技会',
      '2027-01-09',
      '2027-01-10',
      '一般練習：大会終了後から\nビーム体験：休止',
    );
    const { day, general, beam } = describe2('2027-01-09', ready(event));
    expect(general).toBe('大会終了後から利用可（終了時刻は未定）');
    expect(beam).toBe('終日利用不可');
    expect(serviceTone('general', day.general, day.facility)).toBe('limited');
  });

  it('uses a dated line only on that day of a two-day competition', () => {
    const event = allDay(
      '冬季ランクリスト競技会',
      '2027-01-09',
      '2027-01-10',
      '一般練習：終日不可\n1/10 一般練習：大会終了後から（16時ごろの見込み）',
    );
    expect(describe2('2027-01-09', ready(event)).general).toBe('終日利用不可');
    expect(describe2('2027-01-10', ready(event)).general).toBe('大会終了後から利用可（16:00ごろの見込み）');
  });

  it('keeps regular use on class days and adds the busy evening note', () => {
    const { day, general } = describe2('2026-12-08', ready(allDay('射撃教室', '2026-12-08')));
    expect(general).toBe('利用可 8:30〜21:00（最終受付 20:00）');
    expect(day.general.note).toMatch(/17:00〜20:00は、ライフル射撃教室のため混み合う/);
  });

  it('ignores an event held at another range', () => {
    expect(describe2('2027-03-06', ready(allDay('三県大口径長瀞大会', '2027-03-06'))).general).toBe(
      '利用可 8:30〜21:00（最終受付 20:00）',
    );
  });

  it('takes the strictest answer when two events fall on the same day', () => {
    const schedule = ready(
      allDay('月例会', '2026-12-26', '2026-12-26', '一般練習：13:00から'),
      allDay('講習会', '2026-12-26', '2026-12-26', '一般練習：17:00まで'),
      allDay('取材', '2026-12-26'),
    );
    expect(describe2('2026-12-26', schedule).general).toBe('確認中');
    const confirmed = ready(
      allDay('月例会', '2026-12-26', '2026-12-26', '一般練習：13:00から'),
      allDay('講習会', '2026-12-26', '2026-12-26', '一般練習：17:00まで'),
    );
    expect(describe2('2026-12-26', confirmed).general).toBe('13:00〜17:00利用可');
  });

  it('does not say a day is open for use when the calendar could not be read', () => {
    const failed = describe2('2026-12-06', { state: 'error' });
    expect(failed.day.facility).toEqual({ open: true, basis: 'failed' });
    expect(failed.general).toBe('予定を確認できません（通常は 8:30〜21:00（最終受付 20:00））');
    expect(dayShortLabel(failed.day, undefined, 'ja')).toBe('未確認');
    // 通常の休場日は、予定表を読めなくても休場と分かる
    expect(getDayStatus('2026-12-07', { state: 'error' }).facility).toMatchObject({ open: false, reason: '月曜休場' });
    expect(describe2('2026-12-06', { state: 'loading' }).general).toBe('予定を確認しています');
  });
});

describe('dayHeadline', () => {
  // 2026-12-08 は火曜日（開場日）、2026-12-07 は月曜日（定休日）
  it('uses the same word as the month calendar, and 開場日 only when both are as usual', () => {
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-08', ready())), 'ja')).toBe('開場日');
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-07', ready())), 'ja')).toBe('休場日');
    const allDayOff = allDay('月例会', '2026-12-08', '2026-12-08', '一般練習：終日不可\nビーム体験：終日不可');
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-08', ready(allDayOff))), 'ja')).toBe('利用不可');
    const morningOff = allDay('講習会', '2026-12-08', '2026-12-08', 'ビーム体験：午前のみ休止\n一般練習：通常どおり');
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-08', ready(morningOff))), 'ja')).toBe('制限あり');
    expect(
      headlineLabel(dayHeadline(getDayStatus('2026-12-08', ready(allDay('冬季ランクリスト', '2026-12-08')))), 'ja'),
    ).toBe('確認中');
    // 射撃教室の日は混雑の注意だけで、一般利用はできる
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-08', ready(allDay('射撃教室', '2026-12-08')))), 'ja')).toBe(
      '開場日',
    );
  });

  it('does not call an open day 開場日 before the calendar is read or when it cannot be read', () => {
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-08', { state: 'loading' })), 'ja')).toBe('読み込み中');
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-08', { state: 'error' })), 'ja')).toBe('未確認');
    // 通常の休場日は予定表がなくても休場日
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-07', { state: 'loading' })), 'ja')).toBe('休場日');
    expect(headlineLabel(dayHeadline(getDayStatus('2026-12-30', { state: 'error' })), 'ja')).toBe('休場日');
  });
});

describe('describeServiceNow', () => {
  const regularDay = getDayStatus('2026-12-04', ready());

  it.each([
    ['07:00', '本日は8:30から利用可'],
    ['10:00', '利用できます（21:00まで・最終受付 20:00）'],
    ['20:30', '本日の受付は終了しました（21:00まで開場）'],
    ['21:30', '本日の受付は終了しました'],
  ])('describes general practice at %s', (time, text) => {
    expect(describeServiceNow('general', regularDay.general, regularDay.facility, toMinutes(time), 'ja')).toBe(text);
  });

  it.each([
    ['08:00', '本日は9:00から受付（15:00まで）'],
    ['10:00', '受付中（15:00まで）'],
    ['16:00', '本日の受付は終了しました'],
  ])('describes the beam rifle reception at %s', (time, text) => {
    expect(describeServiceNow('beam', regularDay.beam, regularDay.facility, toMinutes(time), 'ja')).toBe(text);
  });

  it('keeps a service closed all day by a competition 終日利用不可 after its regular closing time', () => {
    // 2026-12-06 の再現例。協会の予定表の説明は「一般練習：終日不可」「ビーム体験：終日不可」。
    // 夜にビーム体験だけ（受付は15:00まで）「本日の受付は終了しました」と出て、通常どおり開いていた日と区別できなかった
    const day = getDayStatus(
      '2026-12-06',
      ready(allDay('冬季ランクリスト競技会', '2026-12-05', '2026-12-06', '一般練習：終日不可\nビーム体験：終日不可')),
    );
    for (const time of ['08:00', '14:00', '16:00', '20:30', '21:30', '23:59']) {
      expect(describeServiceNow('general', day.general, day.facility, toMinutes(time), 'ja'), time).toBe(
        '終日利用不可',
      );
      expect(describeServiceNow('beam', day.beam, day.facility, toMinutes(time), 'ja'), time).toBe('終日利用不可');
    }
    // お知らせ・月の表・日付の詳しい案内と同じ結論（理由は大会名）
    expect(describeService('beam', day.beam, day.facility, 'ja')).toBe('終日利用不可');
    expect(day.beam.reasons).toEqual(['冬季ランクリスト競技会']);
    expect(headlineLabel(dayHeadline(day), 'ja')).toBe('利用不可');
  });

  it('judges each service by its own line on a day when only the beam rifle is suspended', () => {
    const day = getDayStatus(
      '2026-12-12',
      ready(allDay('講習会', '2026-12-12', '2026-12-12', 'ビーム体験：終日休止\n一般練習：通常どおり')),
    );
    expect(describeServiceNow('beam', day.beam, day.facility, toMinutes('16:00'), 'ja')).toBe('終日利用不可');
    expect(describeServiceNow('general', day.general, day.facility, toMinutes('16:00'), 'ja')).toBe(
      '利用できます（21:00まで・最終受付 20:00）',
    );
    // 一般練習は通常どおり開いていたので、閉場の後は「受付は終了しました」、ビーム体験は終日利用不可のまま
    expect(describeServiceNow('general', day.general, day.facility, toMinutes('21:30'), 'ja')).toBe(
      '本日の受付は終了しました',
    );
    expect(describeServiceNow('beam', day.beam, day.facility, toMinutes('21:30'), 'ja')).toBe('終日利用不可');
    expect(headlineLabel(dayHeadline(day), 'ja')).toBe('制限あり');
  });

  it('says the reception is over only on a day that was open, and stays neutral on a day still to be confirmed', () => {
    // 時間を限って開いた日（ビーム体験は午後だけ）は、受付の時間を過ぎたら「受付は終了しました」
    const limited = getDayStatus(
      '2026-12-12',
      ready(allDay('講習会', '2026-12-12', '2026-12-12', 'ビーム体験：午前のみ休止')),
    );
    expect(describeServiceNow('beam', limited.beam, limited.facility, toMinutes('16:00'), 'ja')).toBe(
      '本日の受付は終了しました',
    );

    // 大会名だけで可否が分からない日・予定表を読めない日は、開いていたとも休みだったとも書かない
    const competition = getDayStatus('2026-12-06', ready(allDay('冬季ランクリスト競技会', '2026-12-05', '2026-12-06')));
    expect(describeServiceNow('general', competition.general, competition.facility, toMinutes('10:00'), 'ja')).toBe(
      '確認中',
    );
    expect(describeServiceNow('general', competition.general, competition.facility, toMinutes('22:48'), 'ja')).toBe(
      '本日の受付時間を過ぎました',
    );
    expect(describeServiceNow('beam', competition.beam, competition.facility, toMinutes('16:00'), 'ja')).toBe(
      '本日の受付時間を過ぎました',
    );
    const failed = getDayStatus('2026-12-06', { state: 'error' });
    expect(describeServiceNow('general', failed.general, failed.facility, toMinutes('10:00'), 'ja')).toMatch(
      /^予定を確認できません/,
    );
    expect(describeServiceNow('general', failed.general, failed.facility, toMinutes('22:00'), 'ja')).toBe(
      '本日の受付時間を過ぎました',
    );
    // 予定表がなくても、休場日は休場日のまま
    const monday = getDayStatus('2026-12-07', { state: 'error' });
    expect(describeServiceNow('beam', monday.beam, monday.facility, toMinutes('22:00'), 'ja')).toBe(
      '休場日のため利用不可',
    );
  });

  it('keeps a temporary closure of the whole day after closing time', () => {
    const day = getDayStatus('2026-12-09', ready(allDay('台風のため臨時休場', '2026-12-09')));
    expect(describeServiceNow('beam', day.beam, day.facility, toMinutes('16:00'), 'ja')).toBe('休場日のため利用不可');
    // 時刻のある臨時休場で、残りの時間がなくなった種目も終日利用不可
    const timed1 = getDayStatus('2026-12-10', ready(timed('臨時休場', '2026-12-10', '08:30', '21:00')));
    expect(describeServiceNow('beam', timed1.beam, timed1.facility, toMinutes('16:00'), 'ja')).toBe('終日利用不可');
  });

  it('waits for a later start and resumes after a break', () => {
    const day = getDayStatus(
      '2026-12-26',
      ready(allDay('月例会', '2026-12-26', '2026-12-26', '一般練習：9:00〜12:00、15:00から')),
    );
    expect(describeServiceNow('general', day.general, day.facility, toMinutes('13:00'), 'ja')).toBe('15:00から再開');
    expect(describeServiceNow('general', day.general, day.facility, toMinutes('10:00'), 'ja')).toBe(
      '利用できます（12:00まで）',
    );
  });
});

describe('dates', () => {
  it('lists the months between two dates and formats update times in Japan time', () => {
    expect(monthsBetween('2026-12-29', '2027-01-04')).toEqual(['2026-12', '2027-01']);
    expect(formatUpdated('2026-12-04T15:05:00Z', 'ja')).toBe('12月5日 0:05');
  });
});

describe('serviceTextParts', () => {
  it('says a shared answer once, after both service names', () => {
    const texts = { general: '終日利用不可', beam: '終日利用不可' };
    expect(serviceTextParts(texts, 'ja')).toEqual([{ label: '一般練習・ビーム体験とも', text: '終日利用不可' }]);
    expect(joinServiceTexts(texts, 'ja')).toBe('一般練習・ビーム体験とも終日利用不可');
  });

  it('keeps each answer apart from its service name, so the answer can be kept on one line', () => {
    const texts = { general: '13:00から利用可', beam: '終日利用不可' };
    expect(serviceTextParts(texts, 'ja')).toEqual([
      { label: '一般練習は', text: '13:00から利用可' },
      { label: '、ビーム体験は', text: '終日利用不可' },
    ]);
    expect(joinServiceTexts(texts, 'ja')).toBe('一般練習は13:00から利用可、ビーム体験は終日利用不可');
  });
});

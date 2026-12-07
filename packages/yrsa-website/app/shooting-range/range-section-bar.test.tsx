import { describe, expect, it } from 'vitest';

import { currentSectionTitle } from './_components/range-section-bar';

/** 画面の上端からの位置 top・bottom にある節と、その見出し（headingTop から 50px）を作る */
function section(title: string, top: number, bottom: number, headingTop = top): HTMLElement {
  const element = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = title;
  element.append(heading);
  element.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
  heading.getBoundingClientRect = () => ({ top: headingTop, bottom: headingTop + 50 }) as DOMRect;
  return element;
}

describe('currentSectionTitle', () => {
  // ページ切り替えの下端は画面の上端から 57px
  const line = 57;

  it('names the section whose heading has gone under the page switcher', () => {
    const sections = [section('開場時間・料金', -900, 300), section('お知らせ', 400, 1200)];
    expect(currentSectionTitle(sections, line)).toBe('開場時間・料金');
  });

  it('shows nothing while the heading is still in view', () => {
    expect(currentSectionTitle([section('お知らせ', 30, 800)], line)).toBeNull();
  });

  it('shows nothing between sections and at the very end of a section', () => {
    // 前の節が終わり、次の節の見出しがまだ下にある
    expect(currentSectionTitle([section('開場時間・料金', -900, 20), section('お知らせ', 200, 900)], line)).toBeNull();
    // 節の終わりが帯（40px）の下に隠れる所まで来た
    expect(currentSectionTitle([section('お知らせ', -900, 90)], line)).toBeNull();
  });

  it('uses the later section when the next heading has also gone under', () => {
    const sections = [section('開場時間・料金', -1900, -500), section('お知らせ', -400, 600)];
    expect(currentSectionTitle(sections, line)).toBe('お知らせ');
  });
});

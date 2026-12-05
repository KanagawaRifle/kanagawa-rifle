import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment } from 'react';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import rangeEntranceImage from './_assets/range-entrance.gif';
import { CernBackground } from './_components';

export const metadata: Metadata = {
  // テンプレートのサイト名を付けず、この文言をそのまま使う
  title: { absolute: '協会案内 | 横須賀市ライフル射撃協会【神奈川県】' },
  description:
    '神奈川県横須賀市のライフル射撃団体。1957年創立。くりはま花の国エアライフル射撃場を拠点に活動。競技射撃の普及と技術向上を目指す。',
  keywords: ['ライフル射撃', '射撃協会', '横須賀市', '神奈川県', '射撃団体', 'くりはま花の国'],
  alternates: pageAlternates('/about'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '協会案内',
          subtitle: '横須賀市ライフル射撃協会の歴史と組織',
          theme: 'cern',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

const boardMembers = [
  { role: '会長', name: '杉田 惺' },
  { role: '副会長', name: '山本 勝巳' },
  { role: '副会長', name: '小牧 豊' },
  { role: '副会長', name: '坂本 俊介' },
  { role: '理事長', name: '廣田 眞作' },
  { role: '副理事長', name: '鈴木 秀一' },
  { role: '監事', name: '山本 雅章' },
  { role: '理事', name: '小室 美栄子' },
  { role: '理事', name: '杉江 養一' },
  { role: '理事', name: '鈴木 康平' },
  { role: '理事', name: '栗山 公秀' },
  { role: '理事', name: '桂 玲子' },
  { role: '会計', name: '中村 敬夫' },
  { role: '会計', name: '辻 薫' },
];

/** 射撃場のスタッフの紹介。写真は旧サイトから移せていないため、文だけを載せる */
const staffProfiles = [
  '神奈川県射撃協会会長他、胸にたくさんのバッヂをつけています。射撃界では「暴れん坊」と呼ばれているらしいが神経細やかな方です。前から見るとカウボーイ、後ろからみると江戸時代のちょんまげ風なヘアスタイルをした個性豊かな方です。狩猟時期になると猪や鹿などを捕獲し、自宅には数え切れないほどの銃があるとか?',
  '頭の切れがバツグンで実績のある監督さんです。小さなお子さんからお年寄りの方まで、多くの人に愛されているただ一人の女性指導員です。ただいま彼氏募集中です。（もの凄く面食いなので、自信のある方アタックしてみたら？）',
  '髪の長さが1ｍ以上もある長身のお兄さんです。いつもＰＣ画面に向かって作業をしていますが、話しかけると話好きの真面目な方です。こちらも独身ですので、どなたか紹介してあげて～（面食いではないと思います）',
  '高齢ですが、とても70歳代とは思えぬ筋肉マンです。射撃場には手作りの懸垂があります。親切丁寧に教えてくださいます。女性には特に優しいですよ。撃った鳥をミンチにして作ったつくねはとても美味しいですよ。',
];

/** 先頭の文字だけの案内（当時のページによくあった形） */
const sitePages = [
  { href: '/', label: 'Home' },
  { href: '/shooting-range', label: '射撃場' },
  { href: '/competitions', label: '競技会' },
  { href: '/projects', label: '年間予定' },
  // 「リンク」だけでは行き先が分からないので、読み上げと検索には見えない「集」を足して「リンク集」と伝える
  { href: '/links', label: 'リンク', hiddenSuffix: '集' },
];

/**
 * 役員一覧の役職の欄の幅（全角の文字数）。表の無かった頃のように、全角の空白で桁をそろえる。
 * 区切りの線も全角の「－」にする（罫線の「─」は欧文の等幅書体だと半角の幅で描かれ、桁がずれる）
 */
const roleWidth = Math.max(...boardMembers.map((member) => member.role.length));
const padRole = (role: string) => role + '　'.repeat(roleWidth - role.length + 1);

const externalNote = <span className="sr-only">（外部サイト、新しいタブで開きます）</span>;

export default function AboutPage() {
  return (
    <CernBackground>
      <nav aria-label="サイト内のページ">
        <p>
          {sitePages.map((page, index) => (
            <Fragment key={page.href}>
              {index > 0 && <span aria-hidden="true"> | </span>}
              <Link href={page.href}>
                {page.label}
                {page.hiddenSuffix && <span className="sr-only">{page.hiddenSuffix}</span>}
              </Link>
            </Fragment>
          ))}
        </p>
      </nav>

      <hr />

      <h1>横須賀市ライフル射撃協会について</h1>

      <p>
        横須賀市ライフル射撃協会は、神奈川県横須賀市のライフル射撃の競技団体です。1957年（昭和32年）に発足し、いまは
        <Link href="/shooting-range">くりはま花の国エアライフル射撃場</Link>を拠点に、
        <Link href="/competitions">競技会</Link>の開催とライフル射撃教室を行っています。
      </p>

      <p>このページには、次のことを載せています。</p>

      <dl>
        <dt>
          <a href="#history">協会の沿革</a>
        </dt>
        <dd>射撃協会としての発足から、屋内エアライフル射撃場の設置と改修まで</dd>
        <dt>
          <a href="#officers">役員一覧</a>
        </dt>
        <dd>会長・理事長ほか{boardMembers.length}名</dd>
        <dt>
          <a href="#staff">射撃場のスタッフ</a>
        </dt>
        <dd>射撃場で会えるスタッフの紹介</dd>
        <dt>
          <a href="#related">関連リンク</a>
        </dt>
        <dd>日本・神奈川県のライフル射撃協会と横須賀市スポーツ協会</dd>
      </dl>

      <figure>
        <Image src={rangeEntranceImage} alt="くりはま花の国エアライフル射撃場の入口" unoptimized />
        <figcaption>射撃場の入口（GIF 320×240・37KB）</figcaption>
      </figure>

      <hr />

      <h2 id="history">協会の沿革</h2>

      <h3>1. 創立の経緯</h3>

      <p>
        本協会の歴史は、昭和32年（1957年）、ライフル射撃部門とクレー射撃部門を一括して「横須賀市射撃協会」として発足したことに始まる。
        そして、8年後の昭和40年に両部門が分離・独立するまでの期間は、本市射撃協会の初期発展期と位置づけることができる。
      </p>

      <p>
        当時、中央競技団体としてはすでに「
        <a href="http://www.riflesports.jp/" target="_blank" rel="noopener noreferrer">
          日本ライフル射撃協会
          {externalNote}
        </a>
        」および「日本クレー射撃協会」が設立されていたが、本市においては市内の諸猟友会を中心に構成され、
        会長には大久保吉雄氏が就任し、理事・役員には射撃競技経験者および猟友会関係者の中から選出された。
      </p>

      <p>
        活動当初は市内に射撃場が存在せず、自衛隊の協力を得て武山射撃場を借用し、臨時の許可を得て使用していた。
        このため、協会単独での利用はかなわず、競技大会は市内警察署、海上・陸上自衛隊、さらには在日米海軍との親善を目的とした合同行事として実施されていた。
      </p>

      <h3>2. 協会の独立</h3>

      <p>
        昭和40年、すでに独立していた上部組織である日本ライフル射撃協会および
        <a href="https://kraofficial.web.fc2.com/" target="_blank" rel="noopener noreferrer">
          神奈川県ライフル射撃協会
          {externalNote}
        </a>
        に倣い、「横須賀市ライフル射撃協会」として独立・発足した。
      </p>

      <p>
        会長には田村亀雄、理事長には伊藤洋三が外部より迎えられ、副会長およびその他の役員には、
        自衛隊ならびに市内関係機関の幹部が選出された。発足当初は自衛隊や警察などの関係者が主体であり、
        一般市民の参加はごく一部にとどまっていた。
      </p>

      <h3>3. 現在の協会</h3>

      <p>
        昭和48年、役員および組織の大規模な改選を行い、クレー射撃協会より青木良夫氏を会長に迎えて、
        民間人による協会として再編成・再出発した。これを機に、本協会は大口径ライフル、小口径ライフル、
        エアライフルの各部門において、幅広い活動を展開してきた。
      </p>

      <p>
        平成11年には、沢田市長および教育委員会の尽力により、
        <Link href="/shooting-range">くりはま花の国公園内に念願の屋内エアライフル射撃場</Link>
        が設置された。この射撃場は天候に左右されることなく、毎日8時30分から21時まで使用可能であり、
        以後の活動基盤として大きな役割を果たしている。
      </p>

      <p>
        さらに平成28年には、射撃場の大規模なリニューアルが行われ、電子標的や新型ビームライフルが導入された。
        これにより、国内外の競技規格に対応した練習環境が整備され、将来の選手育成に一層の弾みがついている。
      </p>

      <h3>4. 将来に向かって</h3>

      <ul>
        <li>
          競技射撃においては、多くの国体選手や海外で活躍する選手を輩出するため、 競技力の向上を目的とした
          <Link href="/competitions">競技会</Link>・強化練習・講習会等の充実を図る
        </li>
        <li>狩猟シーズンオフにおける狩猟銃の技術向上を目的として、競技会や練習会を充実させる</li>
        <li>身体に障害のある方々も楽しめるスポーツとしての普及を推進する</li>
        <li>年齢や性別を問わず、誰もが同じ土俵で競える生涯スポーツとしての位置づけを確立する</li>
      </ul>

      <hr />

      <h2 id="officers">役員一覧</h2>

      <pre>
        {padRole('役職')}氏名{'\n'}
        <span aria-hidden="true">{`${'－'.repeat(roleWidth)}　${'－'.repeat(6)}`}</span>
        {boardMembers.map((member) => `\n${padRole(member.role)}${member.name}`).join('')}
      </pre>

      <hr />

      <h2 id="staff">射撃場のスタッフ</h2>

      <ul>
        {staffProfiles.map((profile) => (
          <li key={profile.slice(0, 16)}>{profile}</li>
        ))}
      </ul>

      <hr />

      <h2 id="related">関連リンク</h2>

      <ul className="cern-link-list">
        <li>
          <a href="http://www.riflesports.jp/" target="_blank" rel="noopener noreferrer">
            日本ライフル射撃協会
            {externalNote}
          </a>
        </li>
        <li>
          <a href="https://kraofficial.web.fc2.com/" target="_blank" rel="noopener noreferrer">
            神奈川県ライフル射撃協会
            {externalNote}
          </a>
        </li>
        <li>
          <a href="http://yokosuka-sports.jp/" target="_blank" rel="noopener noreferrer">
            横須賀市スポーツ協会
            {externalNote}
          </a>
        </li>
      </ul>

      <p>
        その他のリンクは<Link href="/links">リンク集</Link>をご覧ください。
      </p>

      <hr />

      <address>
        横須賀市ライフル射撃協会
        <br />
        〒239-0832 神奈川県横須賀市神明町1番地
        <br />
        くりはま花の国 エアライフル射撃場内
      </address>
    </CernBackground>
  );
}

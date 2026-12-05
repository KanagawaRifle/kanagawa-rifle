/**
 * 射撃場のお問い合わせフォームのメールの中継（Google Apps Script のウェブアプリ）
 *
 * サイトのサーバー（lib/contact/deliver.ts の sendContactMailViaRelay）から問い合わせを受け取り、
 * このスクリプトの持ち主の Gmail から送る。Gmail のアプリ パスワード（2段階認証が要る）を使わずにメールを届けるためのもの。
 * 設定の手順は packages/yrsa-website/README.md の「お問い合わせフォーム」にある。
 *
 * スクリプト プロパティ（プロジェクトの設定 → スクリプト プロパティ）:
 * - RELAY_SECRET（必須）: サイトの環境変数 CONTACT_MAIL_RELAY_SECRET と同じ値。合わない送信は受け付けない
 * - MAIL_TO（省略可）: 宛先。省略時はこのスクリプトの持ち主のアドレス
 *
 * 宛先はここで決め、サイトからは受け取らない（合言葉が漏れても、ほかの宛先へのメールには使えない）。
 * 結果は {"ok":true} か {"ok":false,"error":"…"} で返す（ウェブアプリは HTTP の状態を選べないため）。
 * このファイルを直したら、Apps Script に貼り直し、「デプロイを管理」で同じデプロイの新しいバージョンを作る（URL は変わらない）。
 */

const LIMITS = { subject: 200, body: 20000, name: 100 };

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty('RELAY_SECRET');
    if (!secret) return reply_({ ok: false, error: 'not-configured' });

    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (error) {
      return reply_({ ok: false, error: 'bad-request' });
    }
    if (!data || typeof data.secret !== 'string' || !safeEqual_(data.secret, secret)) {
      return reply_({ ok: false, error: 'forbidden' });
    }

    const subject = singleLine_(data.subject).slice(0, LIMITS.subject);
    const body = typeof data.body === 'string' ? data.body.slice(0, LIMITS.body) : '';
    if (!subject || !body) return reply_({ ok: false, error: 'bad-request' });

    const options = { name: singleLine_(data.fromName).slice(0, LIMITS.name) || 'お問い合わせフォーム' };
    if (isEmail_(data.replyTo)) options.replyTo = data.replyTo;

    const to = props.getProperty('MAIL_TO') || Session.getEffectiveUser().getEmail();
    MailApp.sendEmail(to, subject, body, options);
    return reply_({ ok: true });
  } catch (error) {
    // 1日の送信の上限を超えたときなど。理由はサイトのサーバーのログに残る
    return reply_({ ok: false, error: String((error && error.message) || error).slice(0, 200) });
  }
}

/**
 * エディタで一度だけ実行し、メールを送る権限を許可する。持ち主（MAIL_TO があればそのアドレス）にテストのメールが届く
 */
function authorize() {
  const to = PropertiesService.getScriptProperties().getProperty('MAIL_TO') || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(
    to,
    '【テスト】射撃場お問い合わせの中継',
    'Apps Script からメールを送れることを確かめるためのテストのメールです。',
  );
  Logger.log(
    'テストのメールを ' + to + ' に送りました。今日あと ' + MailApp.getRemainingDailyQuota() + ' 通送れます。',
  );
}

function reply_(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

/** 合言葉を、一致するまでの時間で推し量られないように比べる */
function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** 件名・差出人の名前に入れる文字（改行を入れさせない） */
function singleLine_(value) {
  return typeof value === 'string' ? value.replace(/[\r\n]+/g, ' ').trim() : '';
}

function isEmail_(value) {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value);
}

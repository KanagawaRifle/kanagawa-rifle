import { intlLocales, type Locale } from './i18n';
import { formatFullDate, yearEndClosure } from './range-days';
import { classNoteText } from './range-schedule';
import {
  accessSummary,
  airGunPermit,
  arrivalOrder,
  arrivalStops,
  barrierFree,
  beamRifleExperience,
  beamRifleHoursLabel,
  certifications,
  disabilityDiscount,
  facility,
  feeRevisionDate,
  formatDate,
  formatTime,
  formatYen,
  hourlyFees,
  openingHours,
  openingHoursLabel,
  overflowWalk,
  parkFlowers,
  parkingNote,
  parkLinks,
  parkingSummary,
  parkManagement,
  parkSiteLabel,
  rangeHistory,
  rangePhotos,
  scheduleRules,
  type Season,
  shootingRange,
  shootingRangeAddress,
  shootingRangePlaceSchema,
  ticketFlow,
  visitInfo,
  youthPrograms,
} from './shooting-range';

/**
 * 射撃場の案内の文（言語ごと）
 *
 * 日本語は lib/shooting-range.ts の文をそのまま使う（ここで書き直さない）。ほかの言語の文は、時刻・料金・台数・距離などの数を
 * 同じ lib/shooting-range.ts から埋め込んで作るので、開場時間や料金を改定しても言語の間で食い違わない
 * （日本語の文を書き換えたら、ほかの言語の文も同じ意味に書き直す）。
 * 予定表の予定名・お知らせ・大会の資料は担当者が日本語で書くので、ここでは扱わない（どの言語のページでも日本語のまま出す）。
 */
export interface RangeInfo {
  name: string;
  alternateName: string;
  park: string;
  /** 所在地（「神奈川県横須賀市神明町1番地」） */
  address: string;
  /** 都道府県と市（「神奈川県横須賀市」） */
  regionLocality: string;
  heroAlt: string;
  hours: {
    /** 開場時間（「8:30〜21:00」） */
    open: string;
    /** ビームライフル体験の受付時間（「9:00〜15:00」） */
    beamRifle: string;
    /** 団体で利用できる時間 */
    group: string;
    lastEntry: string;
    closedDay: string;
    closedDayNote: string;
    yearEndClosure: string;
    busy: string;
    beamEligibility: string;
  };
  /** 料金表の区分（hourlyFees の category の順） */
  feeCategories: readonly string[];
  feeRevisionDate: string;
  parkSiteLabel: string;
  visitInfo: Record<keyof typeof visitInfo, string>;
  ticketFlow: Record<keyof typeof ticketFlow, string>;
  disabilityDiscount: string;
  youthPrograms: readonly {
    key: (typeof youthPrograms)[number]['key'];
    name: string;
    target: string;
    schedule: string;
    application: string;
    note?: string;
  }[];
  classNote: string;
  photoCaptions: Record<keyof typeof rangePhotos, string>;
  arrivalStops: Record<keyof typeof arrivalStops, { mark: string; name: string }>;
  arrivalOrder: readonly string[];
  overflowWalk: Record<keyof typeof overflowWalk, string>;
  beamRifleExperience: Record<keyof typeof beamRifleExperience, string>;
  airGunPermit: { requirement: string; procedure: string; policeGuideLabel: string };
  facility: {
    lanes: string;
    distance: string;
    targets: readonly string[];
    beamPistolNote: string;
    guns: string;
    structure: string;
    structureNote: string;
    airConditioning: string;
    supplies: string;
    parkingName: string;
    overflow: string;
    overflowName: string;
  };
  accessSummary: Record<Exclude<keyof typeof accessSummary, 'busTimetableUrl'>, string>;
  parkManagement: { owner: string; manager: string; officeName: string; officeHours: string };
  parkingSummary: string;
  parkingNote: string;
  barrierFree: Record<keyof typeof barrierFree, string>;
  rangeHistory: string;
  certifications: readonly string[];
  seasons: Record<Season, string>;
  /** 公園の花（parkFlowers の順） */
  parkFlowers: readonly { name: string; season: string; place: string }[];
  /** 0 円は「無料」 */
  formatYen: (amount: number) => string;
  /** 2026-12-05 → 2026年12月5日 / December 5, 2026 */
  formatDate: (date: string) => string;
}

const enRange = (from: string, to: string) => `${formatTime(from)}–${formatTime(to)}`;
const enMonthShort = (month: number) => formatFullDate(`2000-${String(month).padStart(2, '0')}-01`, 'en').slice(0, 3);

function formatDateEn(date: string): string {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  return formatFullDate(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, 'en');
}

function formatYenEn(amount: number): string {
  return amount === 0 ? 'Free' : `¥${amount.toLocaleString(intlLocales.en)}`;
}

const wheelchairEn = 'Wheelchair users can go to the firing point and shoot without leaving their wheelchair';
const parkingSummaryEn = `${facility.parking.regular} regular + ${facility.parking.accessible} accessible spaces, free`;
const overflowWalkEn = {
  distance: 'about 500 m',
  minutes: 'about 8 min',
  route:
    'From Parking Lot 2, walk north about 350 m along the road outside the park, then turn toward the park and walk about 120 m',
  source: 'Estimate based on the Google Maps walking route',
};

const ja: RangeInfo = {
  name: shootingRange.name,
  alternateName: shootingRange.alternateName,
  park: shootingRange.park,
  address: shootingRangeAddress,
  regionLocality: `${shootingRange.address.region}${shootingRange.address.locality}`,
  heroAlt: shootingRange.heroImage.alt,
  hours: {
    open: openingHoursLabel,
    beamRifle: beamRifleHoursLabel,
    group: `${formatTime(openingHours.group.opens)}〜${formatTime(openingHours.group.closes)}`,
    lastEntry: formatTime(openingHours.lastEntry),
    closedDay: openingHours.closedDay,
    closedDayNote: openingHours.closedDayNote,
    yearEndClosure: openingHours.yearEndClosure,
    busy: openingHours.busy,
    beamEligibility: openingHours.beamRifle.eligibility,
  },
  feeCategories: hourlyFees.map((fee) => fee.category),
  feeRevisionDate,
  parkSiteLabel,
  visitInfo,
  ticketFlow,
  disabilityDiscount,
  youthPrograms,
  classNote: scheduleRules.classNote,
  photoCaptions: Object.fromEntries(
    Object.entries(rangePhotos).map(([key, photo]) => [key, photo.caption]),
  ) as RangeInfo['photoCaptions'],
  arrivalStops,
  arrivalOrder,
  overflowWalk,
  beamRifleExperience,
  airGunPermit: {
    requirement: airGunPermit.requirement,
    procedure: airGunPermit.procedure,
    policeGuideLabel: airGunPermit.policeGuide.label,
  },
  facility: {
    lanes: facility.lanes,
    distance: facility.distance,
    targets: facility.targets,
    beamPistolNote: facility.beamPistol.note,
    guns: facility.guns,
    structure: facility.structure,
    structureNote: facility.structureNote,
    airConditioning: facility.airConditioning,
    supplies: facility.supplies,
    parkingName: facility.parking.name,
    overflow: facility.parking.overflow,
    overflowName: facility.parking.overflowName,
  },
  accessSummary: {
    transit: accessSummary.transit,
    busStopWalk: accessSummary.busStopWalk,
    car: accessSummary.car,
    inPark: accessSummary.inPark,
    inParkNote: accessSummary.inParkNote,
  },
  parkManagement: {
    owner: parkManagement.owner,
    manager: parkManagement.manager,
    officeName: parkManagement.office.name,
    officeHours: parkManagement.office.hours,
  },
  parkingSummary,
  parkingNote,
  barrierFree,
  rangeHistory,
  certifications,
  seasons: { 春: '春', 夏: '夏', 秋: '秋', 冬: '冬' },
  parkFlowers: parkFlowers.map(({ name, season, place }) => ({ name, season, place })),
  formatYen,
  formatDate,
};

const en: RangeInfo = {
  name: 'Kurihama Flower Park Air Rifle Range',
  alternateName: 'Kurihama Air Rifle Range',
  park: 'Kurihama Flower Park',
  address: `1 Shinmei-cho, Yokosuka, Kanagawa ${shootingRange.address.postalCode}`,
  regionLocality: 'Yokosuka, Kanagawa',
  heroAlt:
    'The shooting hall of the Kurihama Flower Park Air Rifle Range, with targets lined up for firing points 1 to 8',
  hours: {
    open: enRange(openingHours.opens, openingHours.closes),
    beamRifle: enRange(openingHours.beamRifle.opens, openingHours.beamRifle.closes),
    group: enRange(openingHours.group.opens, openingHours.group.closes),
    lastEntry: formatTime(openingHours.lastEntry),
    closedDay: 'Mondays',
    closedDayNote: 'the next weekday if Monday is a national holiday',
    yearEndClosure: `New Year holidays (${enMonthShort(yearEndClosure.start.month)} ${yearEndClosure.start.day} – ${enMonthShort(yearEndClosure.end.month)} ${yearEndClosure.end.day})`,
    busy: 'On Tuesdays and Thursdays from 17:00 to 20:00, the range may be busy because of the rifle shooting class.',
    beamEligibility: '5th grade and up (about age 10)',
  },
  feeCategories: ['Adults', 'High school students', 'Elementary & junior high students'],
  feeRevisionDate: formatDateEn(feeRevisionDate.replace(/^(\d+)年(\d+)月(\d+)日$/, '$1-$2-$3')),
  parkSiteLabel: 'the Kurihama Flower Park website',
  visitInfo: {
    ticket: 'Tickets are sold by the hour',
    payment: 'Pay at the ticket machine, cash only',
    beginner: 'A beam rifle session lasts 1 hour, and staff show you how to shoot',
    children: 'Children may use the range on their own. A parent or guardian may also come with them',
    observation: 'You are welcome to watch',
    dress: 'There is no dress code. You can keep your outdoor shoes on',
    food: 'You may eat and drink inside',
    wheelchair: wheelchairEn,
    reservation: 'No reservation is needed for regular use',
    closure:
      'Temporary closures, for example due to bad weather, are announced on the Kurihama Flower Park website and on this website',
  },
  ticketFlow: {
    buy: 'Buy a ticket from the ticket machine in the office just before the archery range (cash only)',
    notAtReception: 'Tickets are not sold at the range reception',
    reception: 'The air rifle range is beyond the archery range. Hand your ticket to the reception',
    leave: 'Staff write your time of use on the ticket and give it back to you',
  },
  disabilityDiscount: 'Holders of a disability certificate pay half price',
  youthPrograms: [
    {
      key: 'experience',
      name: 'Beam rifle experience (open to everyone)',
      target: '5th grade and up (about age 10)',
      schedule: `Check-in ${enRange(openingHours.beamRifle.opens, openingHours.beamRifle.closes)} on open days (paused on some days for competitions)`,
      application: 'No reservation or application. Buy a ticket from the ticket machine on the day',
    },
    {
      key: 'class',
      name: 'Rifle Shooting Class (Junior Academy)',
      target: 'Elementary 4th grade to junior high 3rd year (about ages 9–15)',
      schedule: 'Tuesdays and Thursdays, about 1 hour between 17:00 and 20:00 (the next day if the range is closed)',
      application: 'Apply by phone or email',
      note: 'Children who live or go to school in Yokosuka, from elementary 5th grade to junior high 1st year, can get a subsidy. Please ask us',
    },
    {
      key: 'kids',
      name: 'Kids competition (Kids Rifle Shooting Competition)',
      target: 'Up to junior high 2nd year (about age 14)',
      schedule: 'Dates are announced on the schedule',
      application: 'Apply by phone, fax or email',
    },
  ],
  classNote: classNoteText('en'),
  photoCaptions: {
    carSign:
      'The intersection with the "Kurihama Flower Park" sign. Turn right here and the range is right there on your right',
    parking: 'The entrance of the parking lot. Park if there is space, then go to the office with the ticket machine',
    overflowJunction:
      'About 350 m north of Parking Lot 2 on the road outside the park. Turn toward the park here; the range parking lot is about 120 m ahead',
    ticketMachine: 'The office before the archery range. Buy your ticket here, then go to the range reception',
    archeryPath: 'The path through the archery range. The air rifle range is beyond it',
    reception: 'The air rifle range beyond the archery range. Hand your ticket in here',
    accessibleParking: 'The accessible parking space in the range parking lot',
    rangeEntrance: 'The range entrance, showing whether there is a step and how wide the doorway is',
    beamExperience: 'A beam rifle session. You can shoot seated, with the rifle on a stand',
    beamScreen: 'The screen that shows where each shot hit and its score',
  },
  arrivalStops: {
    parking: { mark: arrivalStops.parking.mark, name: 'Range parking lot' },
    office: { mark: arrivalStops.office.mark, name: 'Ticket machine (office)' },
    reception: { mark: arrivalStops.reception.mark, name: 'Range reception' },
    overflow: { mark: arrivalStops.overflow.mark, name: 'Parking Lot 2' },
    turn: { mark: arrivalStops.turn.mark, name: 'Corner' },
  },
  arrivalOrder: [
    `${arrivalStops.parking.mark} Range parking lot`,
    `${arrivalStops.office.mark} Buy a ticket from the ticket machine in the office before the archery range`,
    `${arrivalStops.reception.mark} Hand the ticket to the range reception beyond the archery range`,
  ],
  overflowWalk: overflowWalkEn,
  beamRifleExperience: {
    seated: 'Beginners and children can shoot seated, with the rifle resting on a stand',
    score: 'After every shot, a screen shows where it hit and your score',
    record: 'You get a printed record of your scores to take home',
  },
  airGunPermit: {
    requirement:
      'To shoot an air rifle or air pistol, you need an air gun possession license under the Firearms and Swords Control Law, or a junior shooter certification',
    procedure: 'Applications are made through the police',
    policeGuideLabel: 'Kanagawa Prefectural Police: firearm procedures (in Japanese)',
  },
  facility: {
    lanes: `${facility.lanes.replace(/\D/g, '')} firing points`,
    distance: facility.distance.replace(/(\d+)m/, '$1 m'),
    targets: ['Electronic targets (Meyton)', 'Beam targets (Koto Denshi)'],
    beamPistolNote: `${facility.beamPistol.lanes} firing point for beam pistols (no pistol rental)`,
    guns: 'Air guns',
    structure: 'Enclosed range',
    structureNote: 'A roof and walls cover the whole way from the firing points to the targets, like a tunnel',
    airConditioning: 'Heating and air conditioning',
    supplies: 'Pellets and target paper are available',
    parkingName: 'Range parking lot',
    overflow: 'Parking Lot 2',
    overflowName: 'Kurihama Flower Park Parking Lot 2',
  },
  accessSummary: {
    transit: '5 min by bus from Keikyu Kurihama Station',
    busStopWalk: '6 min walk from the JVC Kenwood-mae bus stop',
    car: 'From Sawara IC on the Yokohama-Yokosuka Road, head toward Kurihama Port',
    inPark: 'Come through the connecting path from the herb garden',
    inParkNote: 'There is no direct way in from inside the park',
  },
  parkManagement: {
    owner: 'Yokosuka City',
    manager: 'Kurihama Flower Partners',
    officeName: 'Kurihama Flower Park management office',
    officeHours: parkManagement.office.hours.replace('〜', '–'),
  },
  parkingSummary: parkingSummaryEn,
  parkingNote: `The range has its own parking lot (${parkingSummaryEn}). Spaces are limited, so if it is full, please use Parking Lot 2.`,
  barrierFree: {
    parking: `The range parking lot has ${facility.parking.accessible} accessible space at the near end (free)`,
    overflowParking: "Parking Lot 2 (the park's paid parking) also has accessible spaces",
    overflowRoute: `From Parking Lot 2 you walk ${overflowWalkEn.distance} on the road outside the park. There is a sidewalk you can use with a wheelchair. According to the Google Maps walking route, it is almost flat`,
    parkPath:
      'From the herb garden to the connecting path beside the archery range is about a 10-minute walk, with stairs and steep slopes',
    route:
      'There are no steps between the range parking lot, the ticket machine in the office, the range reception and the firing points. There is a slope on the way',
    ticketMachine: 'The ticket machine in the office can be used from a wheelchair',
    passages: 'Passages and doorways are wide enough for a wheelchair',
    lanes: wheelchairEn,
    toilet: 'There is a wheelchair-accessible toilet',
    carer: 'Caregivers pay nothing unless they shoot',
  },
  rangeHistory:
    'Built in 1999 on the site of a former Imperial Japanese Navy facility. Renovated in 2016 with Meyton electronic targets',
  certifications: [
    'Kanagawa Prefectural Public Safety Commission Directive No. 10 (May 2, 1999)',
    'Certified range No. 305 of the Japan Rifle Shooting Association (February 19, 2000)',
  ],
  seasons: { 春: 'Spring', 夏: 'Summer', 秋: 'Autumn', 冬: 'Winter' },
  parkFlowers: [
    { name: 'Poppies', season: 'Spring', place: 'Poppy & Cosmos Garden' },
    { name: 'Nemophila', season: 'Spring', place: 'Sky Flower Field' },
    { name: 'Sunflowers', season: 'Summer', place: 'Sky Flower Field' },
    { name: 'Cosmos', season: 'Autumn', place: 'Poppy & Cosmos Garden' },
    { name: 'Canola flowers', season: 'Winter–Spring', place: 'Sky Flower Field' },
  ],
  formatYen: formatYenEn,
  formatDate: formatDateEn,
};

export const rangeInfo: Record<Locale, RangeInfo> = { ja, en };

/**
 * 射撃場の SportsActivityLocation ノード（言語ごと）
 *
 * 日本語は lib/shooting-range.ts の shootingRangePlaceSchema のまま。英語のページでは、同じノード（同じ @id・営業時間・料金・位置）の
 * 名前・説明・住所・設備の名前を英語にし、日本語の名前を別名に入れる。
 */
export function rangePlaceSchema(locale: Locale) {
  const schema = shootingRangePlaceSchema();
  if (locale === 'ja') return schema;
  const info = rangeInfo[locale];
  const amenities: [string, string | number | boolean][] = [
    ['Parking', `${info.facility.parkingName}: ${info.parkingSummary}`],
    ['Firing points', info.facility.lanes],
    ['Shooting distance', info.facility.distance],
    ['Targets', info.facility.targets.join(', ')],
    ['Beam rifle rental', true],
    ['Beam pistol firing points', facility.beamPistol.lanes],
    ['Wheelchair users can shoot from their wheelchair', true],
    ['Wheelchair-accessible toilet', true],
    ['Visitors can watch', true],
    ['Eating and drinking allowed', true],
    ['Heating and air conditioning', true],
    ['Pellets and target paper available', true],
  ];
  return {
    ...schema,
    name: info.name,
    alternateName: [shootingRange.name, shootingRange.alternateName, info.alternateName],
    description:
      'A public air rifle range run by Yokosuka City in Kanagawa, Japan, certified by the Japan Rifle Shooting Association. Air rifles, air pistols, beam rifles and beam pistols can be used for practice and competitions.',
    address: {
      ...schema.address,
      streetAddress: '1 Shinmei-cho',
      addressLocality: 'Yokosuka',
      addressRegion: 'Kanagawa',
    },
    containedInPlace: {
      ...schema.containedInPlace,
      name: info.park,
      alternateName: shootingRange.park,
      url: parkLinks.official,
    },
    amenityFeature: amenities.map(([name, value]) => ({ '@type': 'LocationFeatureSpecification', name, value })),
  };
}

(function(){
'use strict';

/* ================= constants ================= */
var OZ = 31.1034768;
var API = 'https://api.gold-api.com/price/';
var FX_URL = 'https://open.er-api.com/v6/latest/USD';
var FX_BACKUP = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';
var LS = { country:'gp_country_v2', base:'gp_base_v2', last:'gp_last_v2', hist:'gp_hist_v2',
           lang:'gp_lang_v1', theme:'gp_theme_v1', mk:'gp_mk_v1', alerts:'gp_alerts_v1' };
var H_STEP = 10*60*1000, H_KEEP = 31*24*3600*1000, H_MAX = 4200;

var CUR = {
  USD:{ar:'دولار أمريكي',en:'US Dollar',d:2}, EGP:{ar:'جنيه مصري',en:'Egyptian Pound',d:0},
  SAR:{ar:'ريال سعودي',en:'Saudi Riyal',d:2}, AED:{ar:'درهم إماراتي',en:'UAE Dirham',d:2},
  KWD:{ar:'دينار كويتي',en:'Kuwaiti Dinar',d:3}, QAR:{ar:'ريال قطري',en:'Qatari Riyal',d:2},
  BHD:{ar:'دينار بحريني',en:'Bahraini Dinar',d:3}, OMR:{ar:'ريال عماني',en:'Omani Rial',d:3},
  JOD:{ar:'دينار أردني',en:'Jordanian Dinar',d:3}, LBP:{ar:'ليرة لبنانية',en:'Lebanese Pound',d:0},
  LYD:{ar:'دينار ليبي',en:'Libyan Dinar',d:2}, TND:{ar:'دينار تونسي',en:'Tunisian Dinar',d:3},
  DZD:{ar:'دينار جزائري',en:'Algerian Dinar',d:0}, MAD:{ar:'درهم مغربي',en:'Moroccan Dirham',d:2},
  SDG:{ar:'جنيه سوداني',en:'Sudanese Pound',d:0}, IQD:{ar:'دينار عراقي',en:'Iraqi Dinar',d:0},
  TRY:{ar:'ليرة تركية',en:'Turkish Lira',d:2}, GBP:{ar:'جنيه إسترليني',en:'British Pound',d:2},
  EUR:{ar:'يورو',en:'Euro',d:2}, CAD:{ar:'دولار كندي',en:'Canadian Dollar',d:2},
  AUD:{ar:'دولار أسترالي',en:'Australian Dollar',d:2}, INR:{ar:'روبية هندية',en:'Indian Rupee',d:0},
  PKR:{ar:'روبية باكستانية',en:'Pakistani Rupee',d:0}, IDR:{ar:'روبية إندونيسية',en:'Indonesian Rupiah',d:0},
  MYR:{ar:'رينغيت ماليزي',en:'Malaysian Ringgit',d:2}, NGN:{ar:'نيرة نيجيرية',en:'Nigerian Naira',d:0},
  ZAR:{ar:'راند جنوب أفريقي',en:'South African Rand',d:2}
};
var CURKEYS = Object.keys(CUR);
var RIDX = {}; CURKEYS.forEach(function(c,i){ RIDX[c] = i; });

var K_GULF = [24,21,18], K_EU = [24,18,14], K_ASIA = [24,22,18];

var COUNTRIES = [
  {c:'EG',ar:'مصر',en:'Egypt',cur:'EGP',flag:'🇪🇬',k:K_GULF,mk:21,tz:'Africa/Cairo',
   units:[{ar:'جنيه دهب',en:'Gold pound',g:8,k:21},{ar:'نصف جنيه',en:'Half pound',g:4,k:21},{ar:'ربع جنيه',en:'Quarter pound',g:2,k:21}]},
  {c:'SA',ar:'السعودية',en:'Saudi Arabia',cur:'SAR',flag:'🇸🇦',k:K_GULF,mk:21,tz:'Asia/Riyadh'},
  {c:'AE',ar:'الإمارات',en:'UAE',cur:'AED',flag:'🇦🇪',k:K_GULF,mk:21,tz:'Asia/Dubai'},
  {c:'KW',ar:'الكويت',en:'Kuwait',cur:'KWD',flag:'🇰🇼',k:K_GULF,mk:21,tz:'Asia/Kuwait'},
  {c:'QA',ar:'قطر',en:'Qatar',cur:'QAR',flag:'🇶🇦',k:K_GULF,mk:21,tz:'Asia/Qatar'},
  {c:'BH',ar:'البحرين',en:'Bahrain',cur:'BHD',flag:'🇧🇭',k:K_GULF,mk:21,tz:'Asia/Bahrain'},
  {c:'OM',ar:'عمان',en:'Oman',cur:'OMR',flag:'🇴🇲',k:K_GULF,mk:21,tz:'Asia/Muscat'},
  {c:'JO',ar:'الأردن',en:'Jordan',cur:'JOD',flag:'🇯🇴',k:K_GULF,mk:21,tz:'Asia/Amman'},
  {c:'LB',ar:'لبنان',en:'Lebanon',cur:'LBP',flag:'🇱🇧',k:K_GULF,mk:21,tz:'Asia/Beirut',
   units:[{ar:'ليرة ذهبية',en:'Gold lira',g:8,k:21}]},
  {c:'LY',ar:'ليبيا',en:'Libya',cur:'LYD',flag:'🇱🇾',k:K_GULF,mk:21,tz:'Africa/Tripoli'},
  {c:'TN',ar:'تونس',en:'Tunisia',cur:'TND',flag:'🇹🇳',k:K_GULF,mk:21,tz:'Africa/Tunis'},
  {c:'DZ',ar:'الجزائر',en:'Algeria',cur:'DZD',flag:'🇩🇿',k:K_GULF,mk:21,tz:'Africa/Algiers'},
  {c:'MA',ar:'المغرب',en:'Morocco',cur:'MAD',flag:'🇲🇦',k:K_GULF,mk:21,tz:'Africa/Casablanca'},
  {c:'SD',ar:'السودان',en:'Sudan',cur:'SDG',flag:'🇸🇩',k:K_GULF,mk:21,tz:'Africa/Khartoum',
   units:[{ar:'جنيه دهب',en:'Gold pound',g:8,k:21}]},
  {c:'IQ',ar:'العراق',en:'Iraq',cur:'IQD',flag:'🇮🇶',k:K_GULF,mk:21,tz:'Asia/Baghdad'},
  {c:'TR',ar:'تركيا',en:'Turkey',cur:'TRY',flag:'🇹🇷',k:K_ASIA,mk:22,tz:'Europe/Istanbul',
   units:[{ar:'ربع ليرة',en:'Quarter lira',g:1.75,k:22},{ar:'ليرة كاملة',en:'Full lira',g:7.216,k:22}]},
  {c:'US',ar:'أمريكا',en:'United States',cur:'USD',flag:'🇺🇸',k:K_EU,mk:18,tz:'America/New_York',
   units:[{ar:'إيجل أونصة',en:'1 oz Eagle',oz:1},{ar:'نصف إيجل',en:'Half Eagle',oz:.5}]},
  {c:'GB',ar:'بريطانيا',en:'United Kingdom',cur:'GBP',flag:'🇬🇧',k:K_EU,mk:18,tz:'Europe/London',
   units:[{ar:'سوفرين',en:'Sovereign',g:7.322,k:22},{ar:'نصف سوفرين',en:'Half sovereign',g:3.661,k:22}]},
  {c:'DE',ar:'ألمانيا',en:'Germany',cur:'EUR',flag:'🇩🇪',k:K_EU,mk:18,tz:'Europe/Berlin'},
  {c:'FR',ar:'فرنسا',en:'France',cur:'EUR',flag:'🇫🇷',k:K_EU,mk:18,tz:'Europe/Paris'},
  {c:'IT',ar:'إيطاليا',en:'Italy',cur:'EUR',flag:'🇮🇹',k:K_EU,mk:18,tz:'Europe/Rome'},
  {c:'ES',ar:'إسبانيا',en:'Spain',cur:'EUR',flag:'🇪🇸',k:K_EU,mk:18,tz:'Europe/Madrid'},
  {c:'CA',ar:'كندا',en:'Canada',cur:'CAD',flag:'🇨🇦',k:K_EU,mk:18,tz:'America/Toronto',
   units:[{ar:'مابل ليف أونصة',en:'1 oz Maple Leaf',oz:1}]},
  {c:'AU',ar:'أستراليا',en:'Australia',cur:'AUD',flag:'🇦🇺',k:K_EU,mk:18,tz:'Australia/Sydney',
   units:[{ar:'ناجت أونصة',en:'1 oz Nugget',oz:1}]},
  {c:'IN',ar:'الهند',en:'India',cur:'INR',flag:'🇮🇳',k:K_ASIA,mk:22,tz:'Asia/Kolkata',
   units:[{ar:'تولة',en:'Tola',g:11.6638,k:22},{ar:'سوفرين',en:'Sovereign',g:7.322,k:22}]},
  {c:'PK',ar:'باكستان',en:'Pakistan',cur:'PKR',flag:'🇵🇰',k:K_ASIA,mk:22,tz:'Asia/Karachi',
   units:[{ar:'تولة',en:'Tola',g:11.6638,k:22}]},
  {c:'ID',ar:'إندونيسيا',en:'Indonesia',cur:'IDR',flag:'🇮🇩',k:K_ASIA,mk:22,tz:'Asia/Jakarta',
   units:[{ar:'دينار ذهب',en:'Gold dinar',g:4.25,k:22}]},
  {c:'MY',ar:'ماليزيا',en:'Malaysia',cur:'MYR',flag:'🇲🇾',k:K_ASIA,mk:22,tz:'Asia/Kuala_Lumpur',
   units:[{ar:'دينار ذهب',en:'Gold dinar',g:4.25,k:22}]},
  {c:'NG',ar:'نيجيريا',en:'Nigeria',cur:'NGN',flag:'🇳🇬',k:K_ASIA,mk:22,tz:'Africa/Lagos'},
  {c:'ZA',ar:'جنوب أفريقيا',en:'South Africa',cur:'ZAR',flag:'🇿🇦',k:K_ASIA,mk:22,tz:'Africa/Johannesburg',
   units:[{ar:'كروجراند',en:'Krugerrand',oz:1}]}
];
var CMAP = {}; COUNTRIES.forEach(function(c){ CMAP[c.c] = c; });
var TZMAP = {}; COUNTRIES.forEach(function(c){ TZMAP[c.tz] = c.c; });
var LANGMAP = {EG:'EG',SA:'SA',AE:'AE',KW:'KW',QA:'QA',BH:'BH',OM:'OM',JO:'JO',LB:'LB',LY:'LY',
  TN:'TN',DZ:'DZ',MA:'MA',SD:'SD',IQ:'IQ',TR:'TR',US:'US',GB:'GB',DE:'DE',FR:'FR',IT:'IT',ES:'ES',
  CA:'CA',AU:'AU',IN:'IN',PK:'PK',ID:'ID',MY:'MY',NG:'NG',ZA:'ZA'};

var METALS = [
  {sym:'XAU', ar:'الدهب', en:'Gold'},
  {sym:'XAG', ar:'الفضة', en:'Silver'},
  {sym:'XPT', ar:'البلاتين', en:'Platinum'},
  {sym:'XPD', ar:'البلاديوم', en:'Palladium'}
];

/* ================= i18n ================= */
var D = {
ar:{
  appTitle:'أسعار الدهب', autoLbl:'سعر المعدن كل ٣٠ ثانية · سعر الصرف كل ساعة', loading:'جارٍ تحميل الأسعار…',
  refreshTitle:'تحديث الآن', themeTitle:'الوضع النهاري', themeTitleOn:'الوضع الليلي', langTitle:'English',
  shareLbl:'شارك الأسعار', copied:'تم نسخ الأسعار', shared:'تم فتح المشاركة',
  alertsTitle:'تنبيهات السعر', alertAbove:'يوصل لـ', alertBelow:'ينزل تحت', alertKarat:'العيار',
  alertPrice:'السعر', alertAdd:'أضف تنبيه', alertPermBtn:'فعّل الإشعارات',
  alertPermOn:'الإشعارات مفعّلة', alertPermOff:'الإشعارات مقفولة', alertPermDenied:'الإشعارات مرفوضة',
  alertPermNA:'الإشعارات مش مدعومة',
  alertHintDefault:'التنبيه بيتحقق كل ما التطبيق يفتح أو يحدّث، من غير سيرفر. فعّل الإشعارات عشان يوصلك بره الصفحة.',
  alertHintGranted:'التنبيه بيتحقق كل ما التطبيق يفتح أو يحدّث. الإشعارات مفعّلة، فهيوصلك إشعار حتى لو التطبيق في الخلفية.',
  alertHintDenied:'المتصفح رافض إشعارات الموقع، فهنبهك جوه الصفحة. تقدر تسمح بيها من إعدادات الموقع في المتصفح.',
  alertHintNA:'المتصفح ده مش بيدعم الإشعارات، فهنبهك جوه الصفحة.',
  alertEmpty:'مفيش تنبيهات لسه. اختار عيار، اكتب سعر، وحدد فوق ولا تحت.',
  alertWaiting:'لسه ما وصلش', alertFiredAt:'تم التنبيه', alertCurrentIs:'السعر الحالي',
  alertNeedValue:'اكتب سعر أكبر من صفر', notifTitle:'تنبيه سعر الدهب',
  mkTitle:'المصنعية (تقديري)', mkPct:'نسبة %', mkAmt:'مبلغ / جرام', mkValue:'القيمة',
  mkHintZero:'المصنعية صفر — اللي فوق سعر المعدن بس، من غير أي زيادة.',
  mkHintOn:'المصنعية رقم تقديري إنت اللي كتبته وبيتضاف على سعر المعدن. ده مش سعر محل حقيقي ولا حاجة من المصدر، والمحلات بتختلف في المصنعية والدمغة والضريبة.',
  mkMetal:'المعدن', mkShop:'سعر المحل التقديري',
  allPrices:'كل الأسعار', metalsTitle:'المعادن', metalsHint:'الأسعار محسوبة من سعر الأونصة العالمي × سعر الصرف الرسمي. البلاتين والبلاديوم والفضة من نفس مصدر الدهب، ولما مصدر معدن ما يردش بنكتب «غير متاح».',
  gram:'جرام', ounce:'أونصة', goldOunce:'أونصة الذهب', ounceUsd:'الأونصة بالدولار', globalRef:'المرجع العالمي',
  silverGram:'فضة ٩٩٩ — جرام', silverOunce:'أونصة الفضة',
  chartsTitle:'الرسم البياني', range7:'٧ أيام', range30:'٣٠ يوم', savedReadings:'قراءات محفوظة',
  last7:'آخر ٧ أيام', last30:'آخر ٣٠ يوم', chartHigh:'أعلى', chartLow:'أقل',
  chartEmptyT:'لسه مفيش قراءات كفاية في المدة دي.',
  chartEmptyB:'الرسم بيتبني من قراءات التطبيق المحفوظة على جهازك، وبيتراكم كل ما تفتحه.',
  chartCount:'عدد القراءات', chartSpan:'المدة المغطاة', chartLast:'آخر قراءة', chartDays:'يوم',
  chartHintTouch:'المس الرسم عشان تشوف تاريخ وسعر أي نقطة.',
  cmpTitle:'مقارنة بين بلدين', cmpVs:'ضد', cmpItem:'البند', cmpLocal:'الفرق محليًا', cmpUsd:'بالدولار',
  cmpNote:'المقارنة بين سعر المعدن نفسه بعملتين مختلفتين، من غير مصنعية ولا دمغة، فمفيش فيها سعر سوق سوداء.',
  cmpNoData:'مفيش سعر متاح للمقارنة دلوقتي.',
  cvTitle:'تحويل سريع', amount:'مبلغ', equals:'يساوي', swapDir:'⇅ اعكس الاتجاه',
  curVs:'العملات مقابل', change:'تغيير',
  curHint:'سعر الصرف الرسمي من المصدر المعلن، مش سعر السوق الموازي.',
  curHint2:'العمود يعني: وحدة واحدة من العملة بتساوي كام من عملة البلد المختار.',
  calcTitle:'حاسبة الدهب', weight:'الوزن', value:'القيمة', backK:'يقابلها وزن',
  calcHint:'الحساب بسعر المعدن المعروض فوق (أونصة عالمية × سعر الصرف × معامل العيار)، من غير مصنعية ولا دمغة ولا ضريبة محلات.',
  footTitle:'مصادر الأسعار وتوقيتها', footGold:'سعر الذهب العالمي (أونصة)', footSilver:'سعر الفضة العالمي (أونصة)',
  footFx:'أسعار الصرف الرسمية',
  footNote:'كل رقم في التطبيق محسوب من سعر الأونصة العالمي وسعر الصرف الرسمي، مفيش أرقام مكتوبة بالإيد. الأسعار استرشادية لقيمة المعدن، وسعر المحلات بيزيد عليها مصنعية ودمغة وضريبة. مفيش هنا سعر سوق سوداء.',
  install:'ثبّت التطبيق على الشاشة الرئيسية',
  tabHome:'الأسعار', tabMetals:'المعادن', tabCharts:'الرسم', tabCmp:'مقارنة', tabCur:'العملات', tabCalc:'الحاسبة',
  sheetCountry:'اختار البلد', sheetA:'البلد الأول', sheetB:'البلد التاني',
  searchPh:'ابحث باسم البلد أو العملة…', noRes:'مفيش بلد بالاسم ده',
  errGold:'تعذر تحديث سعر الدهب', errFx:'تعذر تحديث أسعار الصرف', offline:'الجهاز مش متصل بالإنترنت',
  offlineNote:'بتشوف آخر قراءة محفوظة', shownSaved:'المعروض آخر قراءة محفوظة من',
  cachedSrc:'محفوظ من gold-api.com', notAvailable:'غير متاح', noSilver:'المصدر مش راجع الفضة دلوقتي',
  agoNow:'الآن', agoSec:'قبل {n} ثانية', agoMin:'قبل {n} دقيقة', agoHour:'قبل {n} ساعة', agoDay:'قبل {n} يوم',
  flat:'ثابت', perGram:'/ جرام', perOunce:'/ أونصة', usd:'دولار', curTag:'العملة',
  karat:'عيار', gramKarat:'جرام · عيار {k}', pureOunce:'{n} أونصة ذهب خالص', gramOf:'{n} جرام عيار {k}',
  shareOunce:'أونصة الدهب', shareUpdated:'وقت التحديث', shareSource:'المصدر', shareFrom:'التطبيق',
  estShop:'تقديري مع مصنعية {v}', delLbl:'حذف', closeLbl:'إغلاق', upLbl:'فوق', downLbl:'تحت',
  chartTooltip:'{d} — {v}',
  histReadings:'عدد القراءات المحفوظة', srcStamp:'وقت المصدر', fxRate:'الدولار = {r} {c}',
  curOneUnit:'1 {c} = {r} {b}', unitPer:'وحدة',
  alertBodyAbove:'{k} وصل {v}', alertBodyBelow:'{k} نزل تحت {v}',
  yLabel:'دولار'
},
en:{
  appTitle:'Gold Prices', autoLbl:'Metal every 30s · FX every hour', loading:'Loading prices…',
  refreshTitle:'Refresh now', themeTitle:'Light mode', themeTitleOn:'Dark mode', langTitle:'العربية',
  shareLbl:'Share prices', copied:'Prices copied', shared:'Share sheet opened',
  alertsTitle:'Price alerts', alertAbove:'Reaches', alertBelow:'Drops below', alertKarat:'Karat',
  alertPrice:'Price', alertAdd:'Add alert', alertPermBtn:'Enable notifications',
  alertPermOn:'Notifications on', alertPermOff:'Notifications off', alertPermDenied:'Notifications blocked',
  alertPermNA:'Notifications unsupported',
  alertHintDefault:'Alerts are checked every time the app opens or refreshes, with no server. Enable notifications to hear about it outside the page.',
  alertHintGranted:'Alerts are checked every time the app opens or refreshes. Notifications are on, so you will get one even when the app is in the background.',
  alertHintDenied:'The browser has blocked notifications for this site, so alerts show inside the page. You can allow them from the browser site settings.',
  alertHintNA:'This browser does not support notifications, so alerts show inside the page.',
  alertEmpty:'No alerts yet. Pick a karat, type a price, and choose above or below.',
  alertWaiting:'Not reached yet', alertFiredAt:'Alerted', alertCurrentIs:'Current price',
  alertNeedValue:'Enter a price above zero', notifTitle:'Gold price alert',
  mkTitle:'Making charge (estimate)', mkPct:'Percent %', mkAmt:'Amount / gram', mkValue:'Value',
  mkHintZero:'Making charge is zero — the prices above are metal value only.',
  mkHintOn:'The making charge is your own estimate added on top of the metal price. It is not a real shop price and not from the source; shops differ on making charge, hallmark and tax.',
  mkMetal:'Metal', mkShop:'Estimated shop price',
  allPrices:'All prices', metalsTitle:'Metals', metalsHint:'Prices are computed from the global ounce price × the official FX rate. Platinum, palladium and silver come from the same source as gold; when a metal does not answer we show "Unavailable".',
  gram:'gram', ounce:'ounce', goldOunce:'Gold ounce', ounceUsd:'Ounce in USD', globalRef:'Global benchmark',
  silverGram:'Silver 999 — gram', silverOunce:'Silver ounce',
  chartsTitle:'Chart', range7:'7 days', range30:'30 days', savedReadings:'Saved readings',
  last7:'Last 7 days', last30:'Last 30 days', chartHigh:'High', chartLow:'Low',
  chartEmptyT:'Not enough readings in this period yet.',
  chartEmptyB:'The chart is built from readings this app saved on your device, and grows each time you open it.',
  chartCount:'Readings', chartSpan:'Span', chartLast:'Last reading', chartDays:'days',
  chartHintTouch:'Touch the chart to see the date and price of any point.',
  cmpTitle:'Compare two countries', cmpVs:'vs', cmpItem:'Item', cmpLocal:'Local difference', cmpUsd:'In USD',
  cmpNote:'This compares the same metal price in two currencies, with no making charge or hallmark, so there is no black-market price in it.',
  cmpNoData:'No price available to compare right now.',
  cvTitle:'Quick convert', amount:'Amount', equals:'Equals', swapDir:'⇅ Swap direction',
  curVs:'Currencies vs', change:'Change',
  curHint:'The official rate from the published source, not the parallel-market rate.',
  curHint2:'The column means: one unit of the currency equals how much of the selected country currency.',
  calcTitle:'Gold calculator', weight:'Weight', value:'Value', backK:'Equals weight',
  calcHint:'The calculation uses the metal price shown above (global ounce × FX rate × karat factor), with no making charge, hallmark or shop tax.',
  footTitle:'Sources and timestamps', footGold:'Global gold price (ounce)', footSilver:'Global silver price (ounce)',
  footFx:'Official FX rates',
  footNote:'Every number in the app is computed from the global ounce price and the official FX rate; nothing is typed by hand. Prices are indicative metal value, and shop prices add making charge, hallmark and tax. There is no black-market price here.',
  install:'Install the app on your home screen',
  tabHome:'Prices', tabMetals:'Metals', tabCharts:'Chart', tabCmp:'Compare', tabCur:'FX', tabCalc:'Calc',
  sheetCountry:'Choose country', sheetA:'First country', sheetB:'Second country',
  searchPh:'Search by country or currency…', noRes:'No country matches that name',
  errGold:'Could not update the gold price', errFx:'Could not update FX rates', offline:'You are offline',
  offlineNote:'showing the last saved reading', shownSaved:'Showing the last saved reading from',
  cachedSrc:'cached from gold-api.com', notAvailable:'Unavailable', noSilver:'The source is not returning silver right now',
  agoNow:'now', agoSec:'{n}s ago', agoMin:'{n} min ago', agoHour:'{n}h ago', agoDay:'{n}d ago',
  flat:'flat', perGram:'/ gram', perOunce:'/ ounce', usd:'USD', curTag:'Currency',
  karat:'Karat', gramKarat:'gram · {k}K', pureOunce:'{n} oz pure gold', gramOf:'{n} g · {k}K',
  shareOunce:'Gold ounce', shareUpdated:'Updated', shareSource:'Source', shareFrom:'App',
  estShop:'estimate with {v} making charge', delLbl:'Delete', closeLbl:'Close', upLbl:'above', downLbl:'below',
  chartTooltip:'{d} — {v}',
  histReadings:'Saved readings', srcStamp:'Source time', fxRate:'USD = {r} {c}',
  curOneUnit:'1 {c} = {r} {b}', unitPer:'unit',
  alertBodyAbove:'{k} reached {v}', alertBodyBelow:'{k} dropped below {v}',
  yLabel:'USD'
}
};
function t(k, vars){
  var s = (D[state.lang] && D[state.lang][k]) || D.ar[k] || k;
  if (vars) Object.keys(vars).forEach(function(v){ s = s.split('{' + v + '}').join(vars[v]); });
  return s;
}
function nm(c){ return state.lang === 'ar' ? c.ar : c.en; }
function curName(code){ return state.lang === 'ar' ? CUR[code].ar : CUR[code].en; }

/* ================= state ================= */
var state = {
  cc:'EG', base:'EGP', tab:'home', range:7, chartKey:null,
  x:null, xAt:0, s:null, sAt:0, r:null, fxAt:0, metals:{},
  goldSrc:'', fxSrc:'', live:false, lastOk:0, loading:false,
  pickFor:'main', prev:null, hist:[], installEvt:null, flash:false,
  lang:'ar', theme:'dark', mk:{mode:'pct', val:0}, alerts:[], cmpA:'EG', cmpB:'SA', alertDir:'above'
};

/* ================= helpers ================= */
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/[&<>"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }
function an(n){ return String(n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
function loc(n){ return state.lang === 'ar' ? an(n) : String(n); }
function nf(v,d){
  if (v === null || v === undefined || !isFinite(v)) return '—';
  return new Intl.NumberFormat('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).format(v);
}
function priceDec(v){
  var a = Math.abs(v);
  if (!isFinite(a)) return 0;
  if (a >= 1000) return 0;
  if (a >= 1) return 2;
  return 3;
}
function fmtPrice(v, cur){
  if (v === null || v === undefined || !isFinite(v)) return '—';
  var d = priceDec(v);
  var cd = CUR[cur] ? CUR[cur].d : 2;
  if (v < 10 && cd > d) d = Math.min(cd, 4);
  return nf(v, d);
}
function fmtRate(v){
  if (!isFinite(v) || v === 0) return '—';
  var a = Math.abs(v);
  if (a >= 10000) return nf(v, 0);
  if (a >= 100) return nf(v, 2);
  if (a >= 1) return nf(v, 4);
  return nf(v, 6);
}
function fmtPct(p){
  if (!isFinite(p)) return '';
  if (Math.abs(p) < 0.005) return t('flat');
  return (p > 0 ? '▲ ' : '▼ ') + nf(Math.abs(p), 2) + '%';
}
function pctCls(p){
  if (!isFinite(p)) return 'flat';
  if (Math.abs(p) < 0.005) return 'flat';
  return p > 0 ? 'up' : 'down';
}
function tLocal(ms){
  if (!ms) return '—';
  try{ return new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms)); }
  catch(e){ return new Date(ms).toTimeString().slice(0,5); }
}
function tDate(ms){
  try{ return new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit'}).format(new Date(ms)); }
  catch(e){ return new Date(ms).toLocaleDateString(); }
}
function dtFull(ms){
  try{ return new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms)); }
  catch(e){ return tDate(ms) + ' ' + tLocal(ms); }
}
function ago(ms){
  var s = Math.round((Date.now()-ms)/1000);
  if (s < 5) return t('agoNow');
  if (s < 60) return t('agoSec',{n:loc(s)});
  var m = Math.round(s/60);
  if (m < 60) return t('agoMin',{n:loc(m)});
  var h = Math.round(m/60);
  if (h < 24) return t('agoHour',{n:loc(h)});
  return t('agoDay',{n:loc(Math.round(h/24))});
}
function utcTime(ms){
  try{ return new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'}).format(new Date(ms)); }
  catch(e){ return '—'; }
}
function reduced(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
function getJSON(url, ms){
  var ctl = new AbortController();
  var tm = setTimeout(function(){ ctl.abort(); }, ms || 12000);
  return fetch(url, {cache:'no-store', signal:ctl.signal}).then(function(r){
    clearTimeout(tm);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }, function(e){ clearTimeout(tm); throw e; });
}
function lsGet(k, dflt){
  try{ var v = localStorage.getItem(k); return v === null ? dflt : v; }catch(e){ return dflt; }
}
function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function lsJSON(k, dflt){
  try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? dflt : v; }catch(e){ return dflt; }
}

/* ================= math ================= */
function rt(s, cur){ var i = RIDX[cur]; return i === undefined ? null : s.r[i]; }
function unitVal(s, cur, u){
  var r = rt(s, cur); if (!r) return null;
  if (u.oz) return s.x * u.oz * r;
  return s.x / OZ * u.g * (u.k/24) * r;
}
function valOf(s, cc, key){
  var c = CMAP[cc]; if (!c) return null;
  var r = rt(s, c.cur); if (!r) return null;
  if (key === 'oz') return s.x * r;
  if (key === 'ag') return s.s ? s.s / OZ * r : null;
  if (key === 'agoz') return s.s ? s.s * r : null;
  if (key.charAt(0) === 'k'){ var k = +key.slice(1); return s.x / OZ * (k/24) * r; }
  if (key.charAt(0) === 'u'){ var u = (c.units || [])[+key.slice(1)]; return u ? unitVal(s, c.cur, u) : null; }
  return null;
}
function liveSnap(){ return {t: Date.now(), x: state.x, s: state.s, r: state.r}; }

function karatLabel(k){ return state.lang === 'ar' ? ('عيار ' + an(k)) : (k + 'K'); }
function itemsOf(cc){
  var c = CMAP[cc], out = [];
  c.k.forEach(function(k){
    out.push({key:'k'+k, label:karatLabel(k),
      sub: state.lang === 'ar' ? t('gramKarat',{k:an(k)}) : t('gramKarat',{k:k})});
  });
  out.push({key:'oz', label:t('goldOunce'),
    sub: state.lang === 'ar' ? '٣١.١٠٣٥ جرام عيار ٢٤' : '31.1035 g · 24K'});
  (c.units || []).forEach(function(u,i){
    out.push({key:'u'+i, label: state.lang === 'ar' ? u.ar : u.en,
      sub: u.oz ? t('pureOunce',{n:loc(u.oz)}) : t('gramOf',{n:loc(u.g), k:loc(u.k)})});
  });
  return out;
}
function allItemsOf(cc){
  var out = itemsOf(cc);
  out.push({key:'ag', label: t('silverGram'), sub: t('gram')});
  return out;
}

/* ================= history ================= */
function loadHist(){
  var h = lsJSON(LS.hist, []);
  if (!Array.isArray(h)) return [];
  return h.filter(function(p){ return p && p.t && isFinite(p.x) && Array.isArray(p.r); });
}
function saveHist(){ lsSet(LS.hist, JSON.stringify(state.hist)); }
function pushSnap(){
  if (!(state.x > 0) || !state.r) return;
  var s = liveSnap(), last = state.hist[state.hist.length-1];
  if (last && s.t - last.t < H_STEP) state.hist[state.hist.length-1] = s;
  else state.hist.push(s);
  var cut = Date.now() - H_KEEP;
  state.hist = state.hist.filter(function(p){ return p.t >= cut; });
  if (state.hist.length > H_MAX) state.hist = state.hist.slice(-H_MAX);
  saveHist();
}
function series(cc, key, days){
  var cut = Date.now() - days*864e5, out = [];
  for (var i = 0; i < state.hist.length; i++){
    var p = state.hist[i];
    if (p.t < cut) continue;
    var v = valOf(p, cc, key);
    if (v !== null && isFinite(v)) out.push({t:p.t, v:v});
  }
  return out;
}
function thin(pts, max){
  if (pts.length <= max) return pts;
  var step = (pts.length-1)/(max-1), out = [];
  for (var i = 0; i < max; i++) out.push(pts[Math.round(i*step)]);
  return out;
}

/* ================= network ================= */
function loadMarket(){
  var errs = {};
  return Promise.all(METALS.map(function(m){
    return getJSON(API + m.sym, 12000).then(function(j){
      var p = j && (j.price || j.price_usd);
      if (!(p > 0)) throw new Error('bad ' + m.sym + ' payload');
      var at = j.updatedAt ? Date.parse(j.updatedAt) : Date.now();
      state.metals[m.sym] = {p:+p, at: isFinite(at) ? at : Date.now()};
    }).catch(function(e){ errs[m.sym] = e; });
  })).then(function(){
    if (state.metals.XAU && state.metals.XAU.p > 0){ state.x = state.metals.XAU.p; state.xAt = state.metals.XAU.at; state.goldSrc = 'api.gold-api.com'; }
    if (state.metals.XAG && state.metals.XAG.p > 0){ state.s = state.metals.XAG.p; state.sAt = state.metals.XAG.at; }
    return errs;
  });
}
function loadFx(){
  return getJSON(FX_URL).then(function(j){
    if (!(j && j.result === 'success' && j.rates && j.rates.EGP > 0)) throw new Error('bad fx payload');
    var arr = [];
    for (var i = 0; i < CURKEYS.length; i++){ var v = j.rates[CURKEYS[i]]; arr.push(v > 0 ? v : null); }
    state.r = arr;
    state.fxAt = j.time_last_update_unix ? j.time_last_update_unix*1000 : Date.now();
    state.fxSrc = 'open.er-api.com';
  }).catch(function(){
    return getJSON(FX_BACKUP).then(function(j){
      var u = j && j.usd;
      if (!(u && u.egp > 0)) throw new Error('bad fx backup');
      var arr2 = [];
      CURKEYS.forEach(function(c){
        var v = (c === 'USD') ? 1 : u[c.toLowerCase()];
        arr2.push(v > 0 ? v : null);
      });
      state.r = arr2;
      state.fxAt = j.date ? Date.parse(j.date + 'T00:00:00Z') : Date.now();
      state.fxSrc = 'currency-api (backup)';
    });
  });
}

/* ================= status / banner ================= */
function banner(html){
  var b = $('banner');
  if (!html){ b.hidden = true; b.innerHTML = ''; return; }
  b.hidden = false; b.innerHTML = html;
}
function statusLine(){
  if (!state.lastOk) return;
  var age = Date.now() - state.lastOk;
  $('dot').className = 'dot' + (age > 5*60*1000 ? ' warn' : '');
  $('last').innerHTML = (state.lang === 'ar' ? 'آخر تحديث ' : 'Updated ') + '<b>' + tLocal(state.lastOk) + '</b> · ' + ago(state.lastOk);
}
function toast(msg){
  var el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  el.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(function(){ el.classList.remove('on'); setTimeout(function(){ el.hidden = true; }, 260); }, 2200);
}
function showAlertBar(title, body){
  $('alertBarTxt').innerHTML = '<b>' + esc(title) + '</b> ' + esc(body);
  $('alertBar').hidden = false;
  requestAnimationFrame(function(){ $('alertBar').classList.add('on'); });
}

/* ================= making charge ================= */
function mkVal(){ return isFinite(state.mk.val) && state.mk.val > 0 ? state.mk.val : 0; }
function mkApply(v){
  if (!(v > 0)) return null;
  var val = mkVal();
  if (!val) return v;
  if (state.mk.mode === 'pct') return v * (1 + val/100);
  return v + val;
}
function mkText(){
  var val = mkVal();
  if (!val) return '';
  if (state.mk.mode === 'pct') return nf(val, 0) + '%';
  return fmtPrice(val, CMAP[state.cc].cur) + ' ' + CMAP[state.cc].cur;
}
function renderMk(){
  var c = CMAP[state.cc], cur = c.cur, snap = liveSnap();
  $('mkUnit').textContent = state.mk.mode === 'pct' ? '%' : cur;
  $('mkChip').textContent = mkVal() ? mkText() : '0';
  $('mkPctBtn').classList.toggle('on', state.mk.mode === 'pct');
  $('mkAmtBtn').classList.toggle('on', state.mk.mode === 'amt');
  if (!mkVal()){
    $('mkRows').innerHTML = '';
    $('mkHint').textContent = t('mkHintZero');
    return;
  }
  var html = '<div class="mk-head"><span></span><span>' + esc(t('mkMetal')) + '</span><span>' + esc(t('mkShop')) + '</span></div>';
  c.k.forEach(function(k){
    var v = valOf(snap, state.cc, 'k'+k), s = mkApply(v);
    html += '<div class="mk-row"><b>' + esc(karatLabel(k)) + '</b>' +
      '<span class="num">' + fmtPrice(v, cur) + '</span>' +
      '<span class="num hi">' + fmtPrice(s, cur) + '</span></div>';
  });
  $('mkRows').innerHTML = html;
  $('mkHint').textContent = t('mkHintOn');
}

/* ================= home render ================= */
function paintFlash(el, key, v){
  if (!el) return;
  if (state.flash && state.prev){
    var old = valOf(state.prev, state.cc, key);
    if (old !== null && isFinite(old) && isFinite(v) && Math.abs(old - v) > 1e-9){
      el.classList.remove('fu','fd'); void el.offsetWidth;
      el.classList.add(v > old ? 'fu' : 'fd');
    }
  }
}
function deltaFor(key, v){
  if (!state.prev) return {txt:'', cls:'flat'};
  var old = valOf(state.prev, state.cc, key);
  if (old === null || !isFinite(old) || old <= 0 || !isFinite(v)) return {txt:'', cls:'flat'};
  var p = (v - old) / old * 100;
  return {txt: fmtPct(p), cls: pctCls(p)};
}
function sparkSVG(cc, key, w, h){
  var pts = thin(series(cc, key, 7), 26);
  var pad = 2;
  if (pts.length < 2) return '';
  var min = Infinity, max = -Infinity;
  pts.forEach(function(p){ if (p.v < min) min = p.v; if (p.v > max) max = p.v; });
  var rng = (max - min) || 1;
  var d = pts.map(function(p,i){
    var x = pad + i*(w-2*pad)/(pts.length-1);
    var y = h - pad - ((p.v-min)/rng)*(h-2*pad);
    return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }).join(' ');
  var col = pts[pts.length-1].v >= pts[0].v ? '#39d98a' : '#ff6b60';
  var area = d + ' L ' + (w-pad).toFixed(1) + ' ' + (h-pad) + ' L ' + pad + ' ' + (h-pad) + ' Z';
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
    '<path d="' + area + '" fill="' + col + '" opacity=".12"/>' +
    '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function renderHome(){
  var c = CMAP[state.cc], cur = c.cur, snap = liveSnap();
  var mainKey = 'k' + c.mk;
  $('hdrSub').textContent = nm(c) + ' · ' + curName(cur);
  $('cpFlag').innerHTML = flagOf(c);
  $('cpName').textContent = nm(c);
  $('cpCur').textContent = curName(cur) + ' · ' + cur;
  $('heroTitle').textContent = (state.lang === 'ar' ? 'الدهب في ' : 'Gold in ') + nm(c);

  var v = valOf(snap, state.cc, mainKey);
  $('heroK').textContent = karatLabel(c.mk);
  var heroEl = $('heroV');
  setHeroText(heroEl, v, cur);
  paintFlash(heroEl, mainKey, v);
  $('heroU').textContent = curName(cur) + ' ' + t('perGram');
  var dl = deltaFor(mainKey, v);
  var hd = $('heroD');
  hd.textContent = dl.txt;
  hd.className = 'hero-d d ' + dl.cls;
  $('heroSp').innerHTML = sparkSVG(state.cc, mainKey, 92, 46);

  var hv = mkApply(v), mkEl = $('heroMk');
  if (mkVal() && hv){
    mkEl.hidden = false;
    var mkLab = state.mk.mode === 'pct'
      ? '<bdi dir="ltr">' + nf(mkVal(), 0) + '%</bdi>'
      : '<bdi dir="ltr">' + fmtPrice(mkVal(), cur) + ' ' + esc(cur) + '</bdi>';
    mkEl.innerHTML = (state.lang === 'ar' ? 'تقديري مع مصنعية ' : 'estimate with ') + mkLab +
      (state.lang === 'ar' ? ': ' : ' making charge: ') +
      '<b class="num" dir="ltr">' + fmtPrice(hv, cur) + ' ' + esc(cur) + '</b>';
  } else { mkEl.hidden = true; mkEl.innerHTML = ''; }

  $('heroNote').innerHTML = t('goldOunce') + ' <bdi>$' + nf(state.x, 2) + '</bdi> · ' +
    (state.lang === 'ar' ? 'الدولار = ' : 'USD = ') + '<bdi>' + fmtRate(rt(snap, cur)) + ' ' + esc(curName(cur)) + '</bdi> · ' +
    t('srcStamp') + ' <bdi>' + utcTime(state.xAt) + ' UTC</bdi>';

  var html = '';
  itemsOf(state.cc).forEach(function(it){
    if (it.key === mainKey) return;
    var val = valOf(snap, state.cc, it.key);
    var d = deltaFor(it.key, val);
    html += '<div class="row"><div class="lb"><b>' + esc(it.label) + '</b><small>' + esc(it.sub) + '</small></div>' +
      '<div class="rv"><span class="v num">' + fmtPrice(val, cur) + '</span><span class="d ' + d.cls + '">' + d.txt + '</span></div>' +
      '<div class="sp">' + sparkSVG(state.cc, it.key, 54, 24) + '</div></div>';
  });
  html += '<div class="row"><div class="lb"><b>' + esc(t('ounceUsd')) + '</b><small>' + esc(t('globalRef')) + '</small></div>' +
    '<div class="rv"><span class="v num">$' + nf(state.x, 2) + '</span><span class="d flat"></span></div>' +
    '<div class="sp">' + sparkSVG('US', 'oz', 54, 24) + '</div></div>';
  $('priceList').innerHTML = html;

  $('srcGold').textContent = 'api.gold-api.com · ' + utcTime(state.xAt) + ' UTC';
  $('srcRow').textContent = state.fxSrc + ' · ' + tLocal(state.fxAt);
  $('srcCmp').textContent = state.fxSrc;
  $('srcCalc').textContent = 'api.gold-api.com';
  $('srcFx').textContent = state.fxSrc + ' · ' + tLocal(state.fxAt);
  $('srcMetals').textContent = 'api.gold-api.com · ' + utcTime(state.xAt) + ' UTC';
  $('alertCur').textContent = cur;

  $('fGold').innerHTML = '<bdi>' + esc(state.goldSrc || 'api.gold-api.com') + '</bdi> — <bdi>$' + nf(state.x, 2) +
    '</bdi> ' + (state.lang === 'ar' ? 'للأونصة' : 'per ounce') + ' · ' + t('srcStamp') + ' <bdi>' + utcTime(state.xAt) + ' UTC</bdi>';
  $('fSilver').innerHTML = state.s ? '<bdi>api.gold-api.com</bdi> — <bdi>$' + nf(state.s, 2) +
    '</bdi> ' + (state.lang === 'ar' ? 'للأونصة' : 'per ounce') + ' · ' + t('srcStamp') + ' <bdi>' + utcTime(state.sAt) + ' UTC</bdi>' : esc(t('noSilver'));
  $('fFx').innerHTML = '<bdi>' + esc(state.fxSrc) + '</bdi> — ' + esc(t('fxRate',{r:fmtRate(rt(snap,'EGP')), c:(state.lang==='ar'?'جنيه':'EGP')})) +
    ' · <bdi>1 ' + cur + ' = ' + fmtRate(1/rt(snap, cur)) + ' ' + t('yLabel') + '</bdi><br>' + t('srcStamp') + ' <bdi>' +
    tLocal(state.fxAt) + '</bdi> · <bdi>' + utcTime(state.fxAt) + ' UTC</bdi>';
  $('fFormula').innerHTML = state.lang === 'ar'
    ? ('جرام ٢٤ = (سعر الأونصة ÷ <bdi>31.1034768</bdi>) × سعر الصرف<br>' +
       'عيار ٢١ = جرام ٢٤ × <bdi>0.875</bdi> · عيار ٢٢ = × <bdi>0.9167</bdi> · عيار ١٨ = × <bdi>0.75</bdi> · عيار ١٤ = × <bdi>0.5833</bdi><br>' +
       'جنيه الدهب ٨ جرام عيار ٢١ · التولة <bdi>11.6638</bdi> جرام · الأونصة <bdi>31.1035</bdi> جرام')
    : ('24K gram = (ounce price ÷ <bdi>31.1034768</bdi>) × FX rate<br>' +
       '21K = 24K × <bdi>0.875</bdi> · 22K = × <bdi>0.9167</bdi> · 18K = × <bdi>0.75</bdi> · 14K = × <bdi>0.5833</bdi><br>' +
       'Gold pound 8 g of 21K · Tola <bdi>11.6638</bdi> g · Ounce <bdi>31.1035</bdi> g');
  renderMk();
}

/* ================= metals render ================= */
function renderMetals(){
  var c = CMAP[state.cc], cur = c.cur, r = rt(liveSnap(), cur);
  var html = '';
  METALS.forEach(function(m){
    var d = state.metals[m.sym];
    var name = state.lang === 'ar' ? m.ar : m.en;
    var have = d && d.p > 0 && r;
    html += '<div class="metal">' +
      '<div class="metal-h"><b>' + esc(name) + '</b><span class="sym">' + m.sym + '</span>' +
      '<span class="chip2">' + (have ? 'api.gold-api.com · ' + utcTime(d.at) + ' UTC' : esc(t('notAvailable'))) + '</span></div>';
    if (have){
      var g = d.p / OZ * r, oz = d.p * r;
      var gLbl = m.sym === 'XAU' ? (state.lang === 'ar' ? 'جرام عيار ٢٤' : 'gram · 24K')
        : m.sym === 'XAG' ? (state.lang === 'ar' ? 'جرام ٩٩٩' : 'gram · 999') : t('gram');
      var uLbl = state.lang === 'ar' ? 'أونصة (دولار)' : 'ounce (USD)';
      html += '<div class="metal-g">' +
        '<div><span class="k">' + esc(gLbl) + '</span><span class="v num">' + fmtPrice(g, cur) + ' ' + cur + '</span></div>' +
        '<div><span class="k">' + esc(t('ounce')) + '</span><span class="v num">' + fmtPrice(oz, cur) + ' ' + cur + '</span></div>' +
        '<div><span class="k">' + esc(uLbl) + '</span><span class="v num">$' + nf(d.p, 2) + '</span></div>' +
        '</div>';
    } else {
      html += '<div class="metal-g"><div class="miss">' + esc(t('notAvailable')) + '</div></div>';
    }
    html += '</div>';
  });
  $('metalList').innerHTML = html;
  $('metalsHint').textContent = t('metalsHint');
}

/* ================= chart ================= */
var chartGeo = null;
function chartSVG(pts, cur){
  var W = 340, H = 178, L = 46, R = 8, T = 16, B = 26;
  var iw = W-L-R, ih = H-T-B;
  var min = Infinity, max = -Infinity, iMin = 0, iMax = 0;
  pts.forEach(function(p,i){
    if (p.v < min){ min = p.v; iMin = i; }
    if (p.v > max){ max = p.v; iMax = i; }
  });
  var lo = min, hi = max;
  if (lo === hi){ lo = lo*0.999; hi = hi*1.001; }
  var rng = hi - lo;
  var xy = pts.map(function(p,i){
    return [ L + i*iw/(pts.length-1), T + ih - ((p.v-lo)/rng)*ih ];
  });
  var d = xy.map(function(p,i){ return (i?'L':'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  var area = d + ' L ' + (L+iw).toFixed(1) + ' ' + (T+ih) + ' L ' + L + ' ' + (T+ih) + ' Z';
  var up = pts[pts.length-1].v >= pts[0].v;
  var col = up ? '#39d98a' : '#ff6b60';
  var g = '';
  for (var i = 0; i <= 3; i++){
    var gy = T + ih*i/3;
    g += '<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + (L+iw) + '" y2="' + gy.toFixed(1) +
      '" stroke="var(--grid)" stroke-width="1"/>';
  }
  function short(v){
    var a = Math.abs(v);
    if (a >= 1e6) return nf(v/1e6, 2) + 'M';
    if (a >= 1e4) return nf(v/1e3, 1) + 'k';
    if (a >= 1000) return nf(v, 0);
    if (a >= 10) return nf(v, 1);
    return nf(v, 2);
  }
  var TXT = ' direction="ltr"';
  var lab = '<text x="3" y="' + (T-5) + '" fill="var(--axis)" font-size="9.5"' + TXT + '>' + short(max) + '</text>' +
            '<text x="3" y="' + (T+ih/2+3) + '" fill="var(--axis2)" font-size="9.5"' + TXT + '>' + short((max+min)/2) + '</text>' +
            '<text x="3" y="' + (T+ih+3) + '" fill="var(--axis)" font-size="9.5"' + TXT + '>' + short(min) + '</text>';
  var xl = '<text x="' + L + '" y="' + (H-6) + '" fill="var(--axis2)" font-size="9"' + TXT + '>' + tDate(pts[0].t) + '</text>' +
           '<text x="' + (L+iw) + '" y="' + (H-6) + '" fill="var(--axis2)" font-size="9" text-anchor="end"' + TXT + '>' +
           tDate(pts[pts.length-1].t) + '</text>';
  var hiP = xy[iMax], loP = xy[iMin];
  var hl = '<circle cx="' + hiP[0].toFixed(1) + '" cy="' + hiP[1].toFixed(1) + '" r="3" fill="#f8ecc4"/>' +
           '<circle cx="' + loP[0].toFixed(1) + '" cy="' + loP[1].toFixed(1) + '" r="3" fill="#8ea0b8"/>' +
           '<text x="' + Math.min(W-30, hiP[0]+5).toFixed(1) + '" y="' + Math.max(9, hiP[1]-5).toFixed(1) +
             '" fill="#f8ecc4" font-size="8.5" text-anchor="start">' + esc(t('chartHigh')) + '</text>' +
           '<text x="' + Math.min(W-30, loP[0]+5).toFixed(1) + '" y="' + Math.min(H-10, loP[1]+11).toFixed(1) +
             '" fill="#a9b7c9" font-size="8.5" text-anchor="start">' + esc(t('chartLow')) + '</text>';
  var dot = '<circle cx="' + xy[xy.length-1][0].toFixed(1) + '" cy="' + xy[xy.length-1][1].toFixed(1) +
    '" r="3.2" fill="' + col + '" stroke="var(--bg)" stroke-width="1.4"/>';
  var guide = '<line id="cgLine" x1="0" y1="' + T + '" x2="0" y2="' + (T+ih) +
    '" stroke="#e9c877" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>' +
    '<circle id="cgDot" cx="0" cy="0" r="4" fill="#f8ecc4" stroke="var(--bg)" stroke-width="1.4" opacity="0"/>';
  chartGeo = {W:W, H:H, L:L, T:T, pts:pts, xy:xy};
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('chartsTitle')) + '">' +
    '<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="' + col + '" stop-opacity=".34"/>' +
    '<stop offset="100%" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>' +
    g + '<path d="' + area + '" fill="url(#ag)"/>' +
    '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    dot + hl + guide + lab + xl + '</svg>';
}
function bindChart(cur){
  var box = $('chartBox'), tip = $('chartTip');
  var svg = box.querySelector('svg');
  if (!svg || !chartGeo || !tip) return;
  function show(ev){
    var rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    var px = (ev.clientX - rect.left) / rect.width * chartGeo.W;
    var best = 0, bd = 1e9;
    for (var i = 0; i < chartGeo.xy.length; i++){
      var dd = Math.abs(chartGeo.xy[i][0] - px);
      if (dd < bd){ bd = dd; best = i; }
    }
    var p = chartGeo.pts[best], c = chartGeo.xy[best];
    var line = svg.querySelector('#cgLine'), dot = svg.querySelector('#cgDot');
    if (line){ line.setAttribute('x1', c[0].toFixed(1)); line.setAttribute('x2', c[0].toFixed(1)); line.setAttribute('opacity','.55'); }
    if (dot){ dot.setAttribute('cx', c[0].toFixed(1)); dot.setAttribute('cy', c[1].toFixed(1)); dot.setAttribute('opacity','1'); }
    tip.hidden = false;
    tip.innerHTML = '<b class="num">' + fmtPrice(p.v, cur) + ' ' + esc(cur) + '</b><span>' + dtFull(p.t) + '</span>';
    var left = c[0] / chartGeo.W * rect.width;
    var top = c[1] / chartGeo.H * rect.height;
    var tw = tip.offsetWidth || 90;
    left = Math.max(4, Math.min(rect.width - tw - 4, left - tw/2));
    tip.style.left = left + 'px';
    tip.style.top = Math.max(2, top - 52) + 'px';
  }
  function hide(){
    tip.hidden = true;
    var line = svg.querySelector('#cgLine'), dot = svg.querySelector('#cgDot');
    if (line) line.setAttribute('opacity','0');
    if (dot) dot.setAttribute('opacity','0');
  }
  box.addEventListener('pointermove', show);
  box.addEventListener('pointerdown', show);
  box.addEventListener('pointerleave', hide);
}
function renderCharts(){
  var c = CMAP[state.cc], cur = c.cur, snap = liveSnap();
  var items = allItemsOf(state.cc);
  var ok = false;
  items.forEach(function(it){ if (it.key === state.chartKey) ok = true; });
  if (!ok) state.chartKey = 'k' + c.mk;

  var ch = '';
  items.forEach(function(it){
    ch += '<button class="chip-b' + (it.key === state.chartKey ? ' on' : '') + '" data-k="' + it.key + '">' + esc(it.label) + '</button>';
  });
  $('chartChips').innerHTML = ch;

  var pts = series(state.cc, state.chartKey, state.range);
  var curV = valOf(snap, state.cc, state.chartKey);
  var last = pts[pts.length-1];
  if (curV !== null && isFinite(curV) && (!last || Date.now() - last.t > 60000)) pts.push({t:Date.now(), v:curV});
  pts = thin(pts, 120);

  var label = '';
  items.forEach(function(it){ if (it.key === state.chartKey) label = it.label; });
  $('chartNow').textContent = fmtPrice(curV, cur);
  var pctEl = $('chartPct');
  if (pts.length >= 2){
    var p = (pts[pts.length-1].v - pts[0].v) / pts[0].v * 100;
    pctEl.textContent = fmtPct(p);
    pctEl.className = 'pct d ' + pctCls(p);
  } else { pctEl.textContent = ''; pctEl.className = 'pct'; }
  $('chartSub').textContent = label + ' · ' + curName(cur);
  $('chartRangeChip').textContent = state.range === 7 ? t('last7') : t('last30');
  var tipEl = $('chartTip');
  if (tipEl) tipEl.hidden = true;

  var hl = $('chartHL');
  if (pts.length < 2){
    $('chartBox').innerHTML = '<div class="empty">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 16.5l5-5.5 4 3.5 8-9"/><path d="M3.5 20.5h17"/></svg>' +
      '<div>' + esc(t('chartEmptyT')) + '<br>' + esc(t('chartEmptyB')) + '</div></div>';
    hl.hidden = true;
    $('chartHint').textContent = t('histReadings') + ': ' + loc(series(state.cc, state.chartKey, 30).length);
    return;
  }
  $('chartBox').innerHTML = chartSVG(pts, cur) + '<div class="chart-tip" id="chartTip" hidden></div>';
  bindChart(cur);

  var iHi = 0, iLo = 0;
  pts.forEach(function(p,i){ if (p.v > pts[iHi].v) iHi = i; if (p.v < pts[iLo].v) iLo = i; });
  hl.hidden = false;
  hl.innerHTML = '<span class="hl up"><i></i>' + esc(t('chartHigh')) + ' <b class="num">' + fmtPrice(pts[iHi].v, cur) + ' ' + esc(cur) +
    '</b> <span class="when">' + dtFull(pts[iHi].t) + '</span></span>' +
    '<span class="hl down"><i></i>' + esc(t('chartLow')) + ' <b class="num">' + fmtPrice(pts[iLo].v, cur) + ' ' + esc(cur) +
    '</b> <span class="when">' + dtFull(pts[iLo].t) + '</span></span>';
  var days = Math.round((pts[pts.length-1].t - pts[0].t) / 864e5 * 10) / 10;
  $('chartHint').innerHTML = t('chartCount') + ': <bdi>' + loc(pts.length) + '</bdi> · ' + t('chartSpan') + ': <bdi>' +
    loc(days) + '</bdi> ' + t('chartDays') + ' · ' + t('chartLast') + ' <bdi>' + tLocal(pts[pts.length-1].t) +
    '</bdi> · ' + esc(t('chartHintTouch'));
}

/* ================= comparison ================= */
function cmpVal(cc, key){ return valOf(liveSnap(), cc, key); }
function renderCmp(){
  var a = CMAP[state.cmpA || state.cc], b = CMAP[state.cmpB || 'SA'];
  $('cmpAFlag').innerHTML = flagOf(a); $('cmpAName').textContent = nm(a);
  $('cmpBFlag').innerHTML = flagOf(b); $('cmpBName').textContent = nm(b);
  $('cmpAHead').textContent = nm(a) + ' (' + a.cur + ')';
  $('cmpBHead').textContent = nm(b) + ' (' + b.cur + ')';
  var snap = liveSnap(), ra = rt(snap, a.cur), rb = rt(snap, b.cur);
  var rows = [
    {k:karatLabel(24), key:'k24'},
    {k:karatLabel(21), key:'k21'},
    {k:karatLabel(18), key:'k18'},
    {k:t('goldOunce'), key:'oz'},
    {k:t('silverGram'), key:'ag'}
  ];
  var html = '';
  rows.forEach(function(r){
    var va = cmpVal(a.c, r.key), vb = cmpVal(b.c, r.key);
    var localPct = (va > 0 && vb > 0) ? (vb - va) / va * 100 : null;
    var ua = (va > 0 && ra) ? va / ra : null;
    var ub = (vb > 0 && rb) ? vb / rb : null;
    var usdPct = (ua > 0 && ub > 0) ? (ub - ua) / ua * 100 : null;
    html += '<div class="crow"><span class="k">' + esc(r.k) + '</span>' +
      '<span class="a">' + fmtPrice(va, a.cur) + '</span>' +
      '<span class="b">' + fmtPrice(vb, b.cur) + '</span></div>' +
      '<div class="crow-sub">' + esc(t('cmpLocal')) + ' <b class="d ' + pctCls(localPct) + '">' +
      (localPct === null ? '—' : fmtPct(localPct)) + '</b> · ' + esc(t('cmpUsd')) + ' <b class="d ' +
      pctCls(usdPct) + '">' + (usdPct === null ? '—' : fmtPct(usdPct)) + '</b></div>';
  });
  $('cmpRows').innerHTML = html;
  $('cmpItemLbl').textContent = t('cmpItem');
  $('cmpVs').textContent = t('cmpVs');
  $('cmpNote').textContent = t('cmpNote');

  var ga = cmpVal(a.c, 'k24'), gb = cmpVal(b.c, 'k24');
  if (ga > 0 && gb > 0 && ra && rb){
    var d = (gb - ga) / ga * 100;
    var hi = d > 0 ? nm(b) : nm(a);
    $('cmpVerdict').innerHTML = (state.lang === 'ar'
      ? 'سعر المعدن واحد في البلدين: الجرام عيار ٢٤ = <b>' + nf(ga / ra, 2) + ' دولار</b> في ' + a.ar +
        '، و <b>' + nf(gb / rb, 2) + ' دولار</b> في ' + b.ar + '. الفرق اللي فوق (<b>' + nf(Math.abs(d), 2) +
        '%</b> أعلى في ' + hi + ') هو فرق عملة: الدولار = <b>' + fmtRate(ra) + ' ' + a.cur + '</b> = <b>' + fmtRate(rb) + ' ' + b.cur + '</b>.'
      : 'The metal price is the same in both countries: the 24K gram is <b>$' + nf(ga / ra, 2) + '</b> in ' + a.en +
        ' and <b>$' + nf(gb / rb, 2) + '</b> in ' + b.en + '. The difference above (<b>' + nf(Math.abs(d), 2) +
        '%</b> higher in ' + hi + ') is a currency difference: USD = <b>' + fmtRate(ra) + ' ' + a.cur + '</b> = <b>' + fmtRate(rb) + ' ' + b.cur + '</b>.');
  } else {
    $('cmpVerdict').textContent = t('cmpNoData');
  }
}

/* ================= currencies ================= */
function fillCurSelects(){
  var opts = '';
  CURKEYS.forEach(function(k){ opts += '<option value="' + k + '">' + esc(curName(k)) + ' (' + k + ')</option>'; });
  var pf = $('cvFrom').value, pt = $('cvTo').value;
  $('cvFrom').innerHTML = opts;
  $('cvTo').innerHTML = opts;
  $('cvFrom').value = (pf && CUR[pf]) ? pf : state.base;
  $('cvTo').value = (pt && CUR[pt]) ? pt : 'USD';
  var btn = $('baseBtn');
  if (btn){
    var bs = document.createElement('select');
    bs.id = 'baseSel'; bs.className = 'chip';
    bs.style.fontFamily = 'inherit'; bs.style.cursor = 'pointer';
    bs.innerHTML = opts;
    btn.parentNode.replaceChild(bs, btn);
    bs.value = state.base;
    bs.addEventListener('change', function(){
      state.base = this.value;
      lsSet(LS.base, state.base);
      renderCur();
    });
  } else {
    var sel = $('baseSel');
    if (sel){ sel.innerHTML = opts; sel.value = state.base; }
  }
  $('cvTitle').textContent = t('cvTitle');
  $('cvAmtLbl').textContent = t('amount');
  $('cvOutLbl').textContent = t('equals');
  $('cvSwap').textContent = t('swapDir');
  $('curVsLbl').textContent = t('curVs');
  $('curHint').textContent = t('curHint2');
}
function renderCur(){
  var snap = liveSnap(), base = state.base;
  var rb = rt(snap, base);
  $('baseName').textContent = curName(base);
  var html = '';
  CURKEYS.forEach(function(k){
    if (k === base) return;
    var r = rt(snap, k);
    var v = (r && rb) ? rb / r : null;
    html += '<div class="cur-row"><span class="badge">' + k + '</span>' +
      '<div class="n"><b>' + esc(curName(k)) + '</b><small>' + k + ' · ' + esc(t('curOneUnit',{c:base, r:fmtRate(v ? 1/v : null), b:k})) + '</small></div>' +
      '<span class="val num">' + fmtRate(v) + '</span></div>';
  });
  $('curList').innerHTML = html;
  convCalc();
}
function convCalc(){
  var snap = liveSnap();
  var amt = parseFloat($('cvAmt').value);
  var f = $('cvFrom').value, to = $('cvTo').value;
  var rf = rt(snap, f), rtt = rt(snap, to);
  var out = (isFinite(amt) && rf && rtt) ? amt / rf * rtt : null;
  $('cvOut').value = out === null ? '—' : nf(out, out >= 1000 ? 0 : (out >= 10 ? 2 : 4));
  $('cvHint').innerHTML = (rf && rtt) ?
    '1 ' + f + ' = <bdi>' + fmtRate(rtt/rf) + '</bdi> ' + to + ' · 1 ' + to + ' = <bdi>' + fmtRate(rf/rtt) + '</bdi> ' + f +
    ' · ' + esc(t('curHint')) : '—';
}

/* ================= calculator ================= */
function calcUnits(){
  var c = CMAP[state.cc], out = [];
  c.k.forEach(function(k){ out.push({key:'k'+k, label:karatLabel(k) + ' · ' + t('gram')}); });
  (c.units || []).forEach(function(u,i){ out.push({key:'u'+i, label: state.lang === 'ar' ? u.ar : u.en}); });
  out.push({key:'oz', label:t('ounce')});
  [1,5,10,20,50,100].forEach(function(g){
    out.push({key:'b'+g, label:(state.lang === 'ar' ? 'سبيكة ' + an(g) + ' جرام' : 'Bar ' + g + ' g')});
  });
  return out;
}
function unitPrice(key){
  var c = CMAP[state.cc], r = rt(liveSnap(), c.cur);
  if (!r) return null;
  if (key.charAt(0) === 'b') return state.x / OZ * (+key.slice(1)) * r;
  return valOf(liveSnap(), state.cc, key);
}
function renderCalc(){
  var c = CMAP[state.cc], cur = c.cur;
  $('calcCountry').textContent = nm(c);
  $('cCurLbl').textContent = curName(cur);
  $('calcTitleLbl').textContent = t('calcTitle');
  $('cWeightLbl').textContent = t('weight');
  $('cValueLbl').textContent = t('value');
  $('cAmountLbl').textContent = t('amount');
  $('calcHint').textContent = t('calcHint');
  var sel = $('cUnit');
  var prev = sel.value;
  var units = calcUnits();
  var html = '';
  units.forEach(function(u){ html += '<option value="' + u.key + '">' + esc(u.label) + '</option>'; });
  sel.innerHTML = html;
  var keep = false;
  units.forEach(function(u){ if (u.key === prev) keep = true; });
  sel.value = keep ? prev : ('k' + c.mk);
  calcRun();
}
function calcRun(){
  var c = CMAP[state.cc], cur = c.cur;
  var key = $('cUnit').value || ('k' + c.mk);
  var per = unitPrice(key);
  var w = parseFloat($('cWeight').value);
  var val = (isFinite(w) && w > 0 && per) ? w * per : null;
  $('cValue').textContent = val === null ? '—' : fmtPrice(val, cur) + ' ' + cur;
  var amt = parseFloat($('cAmount').value);
  var back = (isFinite(amt) && amt > 0 && per) ? amt / per : null;
  var selTxt = $('cUnit').selectedOptions[0] ? $('cUnit').selectedOptions[0].text : '';
  $('cBackK').textContent = t('backK') + ' (' + selTxt + ')';
  $('cBack').textContent = back === null ? '—' : nf(back, back >= 100 ? 1 : 3) + (key.charAt(0) === 'k' ? ' ' + t('gram') : '');
}

/* ================= country sheet ================= */
function buildCountryList(q){
  var qq = (q || '').trim().toLowerCase();
  var html = '';
  COUNTRIES.forEach(function(c){
    var hay = (c.ar + ' ' + c.en + ' ' + c.cur + ' ' + c.c + ' ' + CUR[c.cur].ar + ' ' + CUR[c.cur].en).toLowerCase();
    if (qq && hay.indexOf(qq) < 0) return;
    var on = (state.pickFor === 'main' ? state.cc : (state.pickFor === 'A' ? (state.cmpA || state.cc) : (state.cmpB || 'SA'))) === c.c;
    html += '<button class="crow2' + (on ? ' on' : '') + '" data-cc="' + c.c + '">' +
      '<span class="flag">' + flagOf(c) + '</span>' +
      '<span class="n"><b>' + esc(nm(c)) + '</b><small>' + esc(state.lang === 'ar' ? c.en : c.ar) + ' · ' + c.cur + '</small></span>' +
      '<span class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></span></button>';
  });
  $('cList').innerHTML = html || '<div class="no-res">' + esc(t('noRes')) + '</div>';
}
function openSheet(which){
  state.pickFor = which;
  $('sheetTitle').textContent = which === 'main' ? t('sheetCountry') : (which === 'A' ? t('sheetA') : t('sheetB'));
  $('searchIn').value = '';
  $('searchIn').placeholder = t('searchPh');
  buildCountryList('');
  $('bd').hidden = false; $('sheet').hidden = false;
  requestAnimationFrame(function(){
    $('bd').classList.add('on'); $('sheet').classList.add('on');
  });
  setTimeout(function(){ try{ $('searchIn').focus(); }catch(e){} }, 260);
}
function closeSheet(){
  $('bd').classList.remove('on'); $('sheet').classList.remove('on');
  setTimeout(function(){ $('bd').hidden = true; $('sheet').hidden = true; }, 300);
}
function setCountry(cc){
  if (!CMAP[cc]) return;
  state.cc = cc;
  state.chartKey = 'k' + CMAP[cc].mk;
  lsSet(LS.country, cc);
  var home = $('tab-home');
  home.classList.remove('swap'); void home.offsetWidth; home.classList.add('swap');
  renderAll(false);
}

/* ================= alerts ================= */
function loadAlerts(){
  var a = lsJSON(LS.alerts, []);
  if (!Array.isArray(a)) return [];
  return a.filter(function(x){ return x && CMAP[x.cc] && isFinite(x.target) && x.target > 0 && isFinite(x.k) && x.k > 0; });
}
function saveAlerts(){ lsSet(LS.alerts, JSON.stringify(state.alerts)); }
function alertValue(a){ return valOf(liveSnap(), a.cc, 'k' + a.k); }
function alertMet(a, v){ return a.dir === 'above' ? v >= a.target : v <= a.target; }
function alertText(a, v){
  var c = CMAP[a.cc], cur = c.cur;
  var dirTxt = state.lang === 'ar' ? (a.dir === 'above' ? 'وصل' : 'نزل تحت') : (a.dir === 'above' ? 'reached' : 'dropped below');
  return karatLabel(a.k) + ' ' + dirTxt + ' ' + fmtPrice(a.target, cur) + ' ' + cur +
    ' — ' + t('alertCurrentIs') + ' ' + fmtPrice(v, cur) + ' ' + cur + ' · ' + nm(c) + ' · ' + tLocal(Date.now());
}
function permState(){
  if (!('Notification' in window)) return 'na';
  return Notification.permission;
}
function notifyAlert(a, v){
  var title = t('notifTitle'), body = alertText(a, v), sent = false;
  try{
    if ('Notification' in window && Notification.permission === 'granted'){
      var opts = {body:body, icon:'icon.svg', badge:'icon.svg', tag:'gp-alert-' + a.id, renotify:true,
        lang:state.lang, dir: state.lang === 'ar' ? 'rtl' : 'ltr', data:{url:'./'}};
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration){
        navigator.serviceWorker.getRegistration().then(function(reg){
          if (reg && reg.showNotification){
            try{ reg.showNotification(title, opts); sent = true; return; }catch(e){}
          }
          try{ new Notification(title, {body:body, icon:'icon.svg'}); sent = true; }catch(e){}
        }).catch(function(){
          try{ new Notification(title, {body:body, icon:'icon.svg'}); sent = true; }catch(e){}
        });
      } else {
        try{ new Notification(title, {body:body, icon:'icon.svg'}); sent = true; }catch(e){}
      }
    }
  }catch(e){ sent = false; }
  showAlertBar(title, body);
  return sent;
}
function renderPerm(){
  var p = permState();
  $('alertPermChip').textContent = p === 'granted' ? t('alertPermOn') : p === 'denied' ? t('alertPermDenied')
    : p === 'na' ? t('alertPermNA') : t('alertPermOff');
  $('alertPermBtn').hidden = p !== 'default';
  $('alertPermBtn').textContent = t('alertPermBtn');
  $('alertHint').textContent = p === 'granted' ? t('alertHintGranted') : p === 'denied' ? t('alertHintDenied')
    : p === 'na' ? t('alertHintNA') : t('alertHintDefault');
}
function renderAlerts(){
  var c = CMAP[state.cc], cur = c.cur, snap = liveSnap();
  var sel = $('alertKarat'), prev = sel.value;
  var opts = '';
  c.k.forEach(function(k){ opts += '<option value="' + k + '">' + esc(karatLabel(k)) + '</option>'; });
  sel.innerHTML = opts;
  var keep = false;
  c.k.forEach(function(k){ if (String(k) === prev) keep = true; });
  sel.value = keep ? prev : String(c.mk);
  $('alertAboveBtn').classList.toggle('on', state.alertDir === 'above');
  $('alertBelowBtn').classList.toggle('on', state.alertDir === 'below');
  $('alertAboveBtn').textContent = t('alertAbove');
  $('alertBelowBtn').textContent = t('alertBelow');
  $('alertKLbl').textContent = t('alertKarat');
  $('alertTLbl').textContent = t('alertPrice');
  $('alertAdd').textContent = t('alertAdd');
  $('alertCur').textContent = cur;

  if (!state.alerts.length){
    $('alertList').innerHTML = '<div class="hint" style="margin-top:10px">' + esc(t('alertEmpty')) + '</div>';
    return;
  }
  var html = '';
  state.alerts.forEach(function(a){
    var ac = CMAP[a.cc], acur = ac.cur;
    var v = valOf(snap, a.cc, 'k' + a.k);
    var met = (v > 0) && alertMet(a, v);
    var dirTxt = a.dir === 'above' ? t('alertAbove') : t('alertBelow');
    html += '<div class="al-row' + (a.fired ? ' fired' : '') + '">' +
      '<div class="al-l">' +
        '<b>' + esc(karatLabel(a.k)) + ' ' + esc(dirTxt) + ' <span class="num" dir="ltr">' + fmtPrice(a.target, acur) + ' ' + esc(acur) + '</span></b>' +
        '<small>' + esc(t('alertCurrentIs')) + ' <span class="num" dir="ltr">' + (v > 0 ? fmtPrice(v, acur) + ' ' + acur : '—') + '</span> · ' +
        (a.fired ? '<span class="ok">' + esc(t('alertFiredAt')) + ' ' + tLocal(a.fired) + '</span>'
                 : (met ? '<span class="ok">' + esc(t('alertFiredAt')) + '</span>' : esc(t('alertWaiting')))) + '</small>' +
      '</div>' +
      '<button class="al-x" data-del="' + esc(a.id) + '" aria-label="' + esc(t('delLbl')) + '">✕</button>' +
    '</div>';
  });
  $('alertList').innerHTML = html;
}
function checkAlerts(){
  if (!(state.x > 0) || !state.r) return;
  var changed = false;
  state.alerts.forEach(function(a){
    var v = alertValue(a);
    if (!(v > 0)) return;
    var met = alertMet(a, v);
    if (met && !a.fired){ a.fired = Date.now(); changed = true; notifyAlert(a, v); }
    else if (!met && a.fired){ a.fired = 0; changed = true; }
  });
  if (changed) saveAlerts();
  renderAlerts();
}
function addAlert(){
  var k = +$('alertKarat').value;
  var target = parseFloat($('alertTarget').value);
  if (!(target > 0) || !isFinite(target)){
    toast(t('alertNeedValue'));
    try{ $('alertTarget').focus(); }catch(e){}
    return;
  }
  state.alerts.push({id:'a' + Date.now() + Math.floor(Math.random()*1000), cc: state.cc, k: k,
    dir: state.alertDir, target: target, fired: 0, at: Date.now()});
  saveAlerts();
  $('alertTarget').value = '';
  renderAlerts();
  checkAlerts();
}
function askPerm(){
  if (!('Notification' in window)){ renderPerm(); return; }
  try{
    Notification.requestPermission().then(function(){ renderPerm(); }).catch(function(){ renderPerm(); });
  }catch(e){ renderPerm(); }
}

/* ================= share ================= */
function shareText(){
  var c = CMAP[state.cc], cur = c.cur, snap = liveSnap();
  var lines = [];
  c.k.forEach(function(k){
    var v = valOf(snap, state.cc, 'k' + k);
    if (v > 0) lines.push((state.lang === 'ar' ? 'جرام ' + an(k) : k + 'K gram') + ': ' + fmtPrice(v, cur) + ' ' + cur);
  });
  var head = state.lang === 'ar' ? ('سعر الدهب في ' + c.ar) : ('Gold price in ' + c.en);
  var txt = head + '\n' + lines.join('\n');
  var ozLocal = valOf(snap, state.cc, 'oz');
  txt += '\n' + t('shareOunce') + ': $' + nf(state.x, 2) + ' (' + fmtPrice(ozLocal, cur) + ' ' + cur + ')';
  txt += '\n' + t('shareUpdated') + ': ' + dtFull(Date.now()) + ' (' + c.tz + ')';
  txt += '\n' + t('shareSource') + ': api.gold-api.com · ' + state.fxSrc;
  txt += '\nhttps://mahmoud11ashraf22-code.github.io/gold-prices/';
  return txt;
}
function legacyCopy(txt, done){
  var ta = document.createElement('textarea');
  ta.value = txt;
  ta.setAttribute('readonly','');
  ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
  document.body.appendChild(ta);
  try{ ta.select(); document.execCommand('copy'); if (done) done(); }catch(e){}
  document.body.removeChild(ta);
}
function copyText(txt){
  function done(){ toast(t('copied')); }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(done, function(){ legacyCopy(txt, done); });
  } else legacyCopy(txt, done);
}
function doShare(){
  var txt = shareText();
  if (navigator.share){
    try{
      navigator.share({text: txt}).then(function(){ toast(t('shared')); }, function(e){
        if (e && e.name === 'AbortError') return;
        copyText(txt);
      });
      return;
    }catch(e){}
  }
  copyText(txt);
}

/* ================= theme / language ================= */
function setTheme(th, save){
  state.theme = th === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', state.theme === 'light' ? '#f7f2e7' : '#07070a');
  $('themeBtn').title = state.theme === 'light' ? t('themeTitleOn') : t('themeTitle');
  $('themeBtn').setAttribute('aria-label', $('themeBtn').title);
  $('themeIcon').innerHTML = state.theme === 'light'
    ? '<path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/>'
    : '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M4.4 12H2.2M21.8 12h-2.2M6.4 6.4L4.8 4.8M19.2 19.2l-1.6-1.6M17.6 6.4l1.6-1.6M4.8 19.2l1.6-1.6"/>';
  if (save) lsSet(LS.theme, state.theme);
}
var LBL = {
  appTitle:'appTitle', autoLbl:'autoLbl', shareLbl:'shareLbl', alertTitle:'alertsTitle',
  alertAboveBtn:'alertAbove', alertBelowBtn:'alertBelow', alertKLbl:'alertKarat', alertTLbl:'alertPrice',
  alertAdd:'alertAdd', mkTitle:'mkTitle', mkPctBtn:'mkPct', mkAmtBtn:'mkAmt', mkLbl:'mkValue',
  allPricesTitle:'allPrices', metalsTitle:'metalsTitle', chartsTitle:'chartsTitle', r7Btn:'range7',
  r30Btn:'range30', cmpTitle:'cmpTitle', footTitle:'footTitle', fGoldLbl:'footGold',
  fSilverLbl:'footSilver', fFxLbl:'footFx', footNote:'footNote', install:'install',
  tabLblHome:'tabHome', tabLblMetals:'tabMetals', tabLblCharts:'tabCharts', tabLblCmp:'tabCmp',
  tabLblCur:'tabCur', tabLblCalc:'tabCalc'
};
function applyLang(){
  Object.keys(LBL).forEach(function(id){
    var el = $(id);
    if (el) el.textContent = t(LBL[id]);
  });
  $('refresh').title = t('refreshTitle');
  $('refresh').setAttribute('aria-label', t('refreshTitle'));
  $('langBtn').textContent = state.lang === 'ar' ? 'EN' : 'ع';
  $('langBtn').title = t('langTitle');
  $('langBtn').setAttribute('aria-label', t('langTitle'));
  $('searchIn').placeholder = t('searchPh');
  document.title = state.lang === 'ar' ? 'أسعار الدهب والفضة في العالم — ٣٠ بلد' : 'Gold and silver prices worldwide — 30 countries';
  setTheme(state.theme, false);
  fillCurSelects();
}
function setLang(lg, save){
  state.lang = lg === 'en' ? 'en' : 'ar';
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  if (save) lsSet(LS.lang, state.lang);
  applyLang();
  renderPerm();
  if (state.x > 0 && state.r) renderAll(false);
  else renderAlerts();
}

/* ================= refresh ================= */
function refresh(){
  if (state.loading) return;
  state.loading = true;
  var prevSnap = (state.x > 0 && state.r) ? liveSnap() : null;
  $('refresh').classList.add('busy');
  var errs = {}, fErr = null;
  loadMarket().then(function(e){ errs = e; return loadFx().catch(function(x){ fErr = x; }); })
    .then(function(){
      var cached = lsJSON(LS.last, null);
      if (cached && cached.x > 0 && Array.isArray(cached.r)){
        if (errs.XAU && !(state.x > 0)){
          state.x = cached.x; state.xAt = cached.xAt; state.goldSrc = t('cachedSrc');
          if (cached.s > 0){ state.s = cached.s; state.sAt = cached.sAt; }
          if (cached.metals) state.metals = cached.metals;
        }
        if (fErr && !state.r){ state.r = cached.r; state.fxAt = cached.fxAt; state.fxSrc = cached.fxSrc || 'cached'; }
      }
      state.live = !errs.XAU && !fErr;
      state.prev = prevSnap;
      if (state.x > 0 && state.r) renderAll(!!prevSnap);
      var msgs = [];
      if (errs.XAU) msgs.push('<b>' + esc(t('errGold')) + '</b>' + (state.x > 0 ? ' — ' + esc(t('shownSaved')) + ' ' + tLocal(state.xAt) : ''));
      if (fErr) msgs.push('<b>' + esc(t('errFx')) + '</b>' + (state.r ? ' — ' + esc(t('shownSaved')) + ' ' + tLocal(state.fxAt) : ''));
      if (!navigator.onLine) msgs.push('<b>' + esc(t('offline')) + '</b> — ' + esc(t('offlineNote')) + '.');
      banner(msgs.length ? msgs.join('<br>') : '');
      if (!errs.XAU && !fErr && state.x > 0 && state.r){
        state.lastOk = Date.now();
        pushSnap();
        lsSet(LS.last, JSON.stringify({x:state.x, xAt:state.xAt, s:state.s, sAt:state.sAt,
          r:state.r, fxAt:state.fxAt, goldSrc:state.goldSrc, fxSrc:state.fxSrc, metals:state.metals}));
        statusLine();
        checkAlerts();
      }
      $('refresh').classList.remove('busy');
      state.loading = false;
    });
}

/* fast tick: metals only (every 30s). FX rates refresh hourly in refresh(). */
function refreshFast(){
  if (state.loading) return;
  state.loading = true;
  var prevSnap = (state.x > 0 && state.r) ? liveSnap() : null;
  loadMarket().then(function(errs){
    state.prev = prevSnap;
    if (state.x > 0 && state.r) renderAll(!!prevSnap);
    if (errs.XAU){
      banner('<b>' + esc(t('errGold')) + '</b>' + (state.x > 0 ? ' — ' + esc(t('shownSaved')) + ' ' + tLocal(state.xAt) : ''));
    } else {
      banner('');
      state.lastOk = Date.now();
      pushSnap();
      lsSet(LS.last, JSON.stringify({x:state.x, xAt:state.xAt, s:state.s, sAt:state.sAt,
        r:state.r, fxAt:state.fxAt, goldSrc:state.goldSrc, fxSrc:state.fxSrc, metals:state.metals}));
      statusLine();
      checkAlerts();
    }
    state.loading = false;
  }).catch(function(){ state.loading = false; });
}

/* ================= orchestration ================= */
var heroShown = null, heroRaf = 0;
function setHeroText(el, v, cur){
  if (!(v > 0) || !isFinite(v)){ el.textContent = '—'; return; }
  if (reduced() || heroShown === null || !isFinite(heroShown)){
    el.textContent = fmtPrice(v, cur); heroShown = v; return;
  }
  var from = heroShown, to = v;
  if (Math.abs(to - from) < 1e-9){ el.textContent = fmtPrice(to, cur); return; }
  var t0 = performance.now(), dur = 460;
  if (heroRaf) cancelAnimationFrame(heroRaf);
  function step(now){
    var p = Math.min(1, (now - t0) / dur);
    var e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmtPrice(from + (to - from) * e, cur);
    if (p < 1) heroRaf = requestAnimationFrame(step);
    else { heroShown = to; heroRaf = 0; el.textContent = fmtPrice(to, cur); }
  }
  heroRaf = requestAnimationFrame(step);
}
function renderAll(flash){
  if (!(state.x > 0) || !state.r) return;
  state.flash = !!flash;
  renderHome();
  renderMetals();
  renderCharts();
  renderCmp();
  renderCur();
  renderCalc();
  renderAlerts();
  renderPerm();
  state.flash = false;
  statusLine();
}

var FLAG_OK = null;
function hasEmojiFlags(){
  try{
    var cv = document.createElement('canvas'); cv.width = 20; cv.height = 20;
    var ctx = cv.getContext('2d');
    if (!ctx) return false;
    ctx.font = '16px sans-serif'; ctx.textBaseline = 'top';
    ctx.fillText('\uD83C\uDDEA\uD83C\uDDEC', 0, 0);
    var d = ctx.getImageData(0, 0, 20, 20).data, colored = 0;
    for (var i = 0; i < d.length; i += 4){
      if (d[i+3] > 40 && (Math.abs(d[i]-d[i+1]) > 18 || Math.abs(d[i+1]-d[i+2]) > 18)) colored++;
    }
    return colored > 12;
  }catch(e){ return false; }
}
function flagOf(c){
  if (FLAG_OK === null) FLAG_OK = hasEmojiFlags();
  return FLAG_OK ? c.flag : '<span class="fcode">' + c.c + '</span>';
}
function detectCountry(){
  var saved = lsGet(LS.country, '');
  if (saved && CMAP[saved]) return saved;
  try{
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TZMAP[tz]) return TZMAP[tz];
    var pre = String(tz || '').split('/')[0];
    if (pre === 'Europe') return 'DE';
    if (pre === 'America') return 'US';
    if (pre === 'Australia') return 'AU';
  }catch(e){}
  try{
    var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var li = 0; li < langs.length; li++){
      var m = String(langs[li]).match(/[-_]([A-Za-z]{2})$/);
      if (m && LANGMAP[m[1].toUpperCase()]) return LANGMAP[m[1].toUpperCase()];
    }
  }catch(e){}
  return 'EG';
}
function switchTab(tb){
  state.tab = tb;
  ['home','metals','charts','cmp','cur','calc'].forEach(function(k){
    var el = $('tab-' + k);
    if (el) el.hidden = (k !== tb);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(b){
    b.classList.toggle('on', b.getAttribute('data-tab') === tb);
  });
  window.scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
  if (tb === 'charts') renderCharts();
}

/* ================= init ================= */
function init(){
  state.lang = lsGet(LS.lang, 'ar') === 'en' ? 'en' : 'ar';
  state.theme = lsGet(LS.theme, 'dark') === 'light' ? 'light' : 'dark';
  state.hist = loadHist();
  state.alerts = loadAlerts();
  var mk = lsJSON(LS.mk, null);
  if (mk && (mk.mode === 'pct' || mk.mode === 'amt') && isFinite(mk.val)) state.mk = {mode:mk.mode, val:Math.max(0, +mk.val)};
  state.cc = detectCountry();
  state.cmpA = state.cc;
  state.cmpB = (state.cc === 'SA' ? 'AE' : 'SA');
  var b = lsGet(LS.base, '');
  state.base = (b && CUR[b]) ? b : CMAP[state.cc].cur;
  state.chartKey = 'k' + CMAP[state.cc].mk;

  var c0 = lsJSON(LS.last, null);
  if (c0 && c0.x > 0 && Array.isArray(c0.r)){
    state.x = c0.x; state.xAt = c0.xAt; state.s = c0.s; state.sAt = c0.sAt;
    state.r = c0.r; state.fxAt = c0.fxAt;
    state.goldSrc = c0.goldSrc || 'api.gold-api.com';
    state.fxSrc = c0.fxSrc || 'open.er-api.com';
    state.lastOk = c0.xAt || 0;
    if (c0.metals) state.metals = c0.metals;
  }

  setLang(state.lang, false);
  setTheme(state.theme, false);
  $('mkVal').value = state.mk.val ? state.mk.val : 0;
  renderAll(false);
  renderPerm();
  if (state.lastOk){
    $('last').innerHTML = (state.lang === 'ar' ? 'بيانات محفوظة من ' : 'Saved data from ') + '<b>' + tLocal(state.lastOk) + '</b> · ' +
      (state.lang === 'ar' ? 'بيتم التحديث…' : 'refreshing…');
  }

  $('pickBtn').addEventListener('click', function(){ openSheet('main'); });
  $('cmpA').addEventListener('click', function(){ openSheet('A'); });
  $('cmpB').addEventListener('click', function(){ openSheet('B'); });
  $('sheetX').addEventListener('click', closeSheet);
  $('bd').addEventListener('click', closeSheet);
  $('searchIn').addEventListener('input', function(){ buildCountryList(this.value); });
  $('cList').addEventListener('click', function(e){
    var btn = e.target.closest ? e.target.closest('.crow2') : null;
    if (!btn) return;
    var cc = btn.getAttribute('data-cc');
    if (state.pickFor === 'main') setCountry(cc);
    else {
      if (state.pickFor === 'A') state.cmpA = cc; else state.cmpB = cc;
      renderCmp();
    }
    closeSheet();
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(b){
    b.addEventListener('click', function(){ switchTab(b.getAttribute('data-tab')); });
  });
  $('refresh').addEventListener('click', function(){ refresh(); });
  $('rangeSeg').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    state.range = +b.getAttribute('data-r');
    Array.prototype.forEach.call(this.querySelectorAll('button'), function(x){ x.classList.toggle('on', x === b); });
    renderCharts();
  });
  $('chartChips').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('.chip-b') : null;
    if (!b) return;
    state.chartKey = b.getAttribute('data-k');
    renderCharts();
  });
  $('cvAmt').addEventListener('input', convCalc);
  $('cvFrom').addEventListener('change', convCalc);
  $('cvTo').addEventListener('change', convCalc);
  $('cvSwap').addEventListener('click', function(){
    var f = $('cvFrom').value, to = $('cvTo').value;
    $('cvFrom').value = to; $('cvTo').value = f;
    convCalc();
  });
  ['cWeight','cAmount'].forEach(function(id){ $(id).addEventListener('input', calcRun); });
  $('cUnit').addEventListener('change', calcRun);
  $('quickW').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    $('cUnit').value = 'k24';
    $('cWeight').value = b.getAttribute('data-w');
    calcRun();
  });

  /* alerts */
  $('alertDirSeg').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    state.alertDir = b.getAttribute('data-dir');
    renderAlerts();
  });
  $('alertAdd').addEventListener('click', addAlert);
  $('alertPermBtn').addEventListener('click', askPerm);
  $('alertList').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-del]') : null;
    if (!b) return;
    var id = b.getAttribute('data-del');
    state.alerts = state.alerts.filter(function(a){ return a.id !== id; });
    saveAlerts();
    renderAlerts();
  });
  $('alertBarX').addEventListener('click', function(){
    $('alertBar').classList.remove('on');
    setTimeout(function(){ $('alertBar').hidden = true; }, 240);
  });

  /* making charge */
  $('mkSeg').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    state.mk.mode = b.getAttribute('data-m');
    lsSet(LS.mk, JSON.stringify(state.mk));
    renderMk(); renderHome();
  });
  $('mkVal').addEventListener('input', function(){
    var v = parseFloat(this.value);
    state.mk.val = (isFinite(v) && v > 0) ? v : 0;
    lsSet(LS.mk, JSON.stringify(state.mk));
    renderMk(); renderHome();
  });

  /* share / theme / lang */
  $('shareBtn').addEventListener('click', doShare);
  $('themeBtn').addEventListener('click', function(){ setTheme(state.theme === 'light' ? 'dark' : 'light', true); });
  $('langBtn').addEventListener('click', function(){ setLang(state.lang === 'ar' ? 'en' : 'ar', true); });

  window.addEventListener('online', function(){ banner(''); refresh(); });
  window.addEventListener('offline', function(){
    banner('<b>' + esc(t('offline')) + '</b> — ' + esc(t('offlineNote')) + (state.xAt ? ' ' + tLocal(state.xAt) : '') + '.');
  });
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault(); state.installEvt = e; $('install').hidden = false;
  });
  $('install').addEventListener('click', function(){
    if (!state.installEvt) return;
    state.installEvt.prompt(); state.installEvt = null; $('install').hidden = true;
  });
  if ('serviceWorker' in navigator){
    window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
  }

  refresh();
  setInterval(function(){ if (!document.hidden) refreshFast(); }, 30000);
  setInterval(function(){ if (!document.hidden) refresh(); }, 3600000);
  setInterval(statusLine, 15000);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) refresh(); });
  setInterval(function(){ if (state.tab === 'charts') renderCharts(); }, 60000);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();

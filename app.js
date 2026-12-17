(function(){
'use strict';

/* ================= constants ================= */
var OZ = 31.1034768;
var API = 'https://api.gold-api.com/price/';
var FX_URL = 'https://open.er-api.com/v6/latest/USD';
var FX_BACKUP = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';
var LS = { country:'gp_country_v2', base:'gp_base_v2', last:'gp_last_v2', hist:'gp_hist_v2',
           lang:'gp_lang_v1', theme:'gp_theme_v1', mk:'gp_mk_v1', alerts:'gp_alerts_v1',
           maink:'gp_maink_v1', zk:'gp_zk_v1', daily:'gp_daily_v1',
           prem:'gp_prem_v1', kasr:'gp_kasr_v1', shabka:'gp_shabka_v1', units:'gp_units_v1' };
var H_STEP = 10*60*1000, H_KEEP = 91*24*3600*1000, H_MAX = 14000;

var CUR = {
  AED:{ar:"درهم إماراتي",en:"UAE Dirham",d:2},
  AFN:{ar:"أفغاني",en:"Afghan Afghani",d:0},
  ALL:{ar:"ليك ألباني",en:"Albanian Lek",d:0},
  AMD:{ar:"درام أرميني",en:"Armenian Dram",d:0},
  ANG:{ar:"غيلدر أنتيلي",en:"Antillean Guilder",d:2},
  AOA:{ar:"كوانزا أنغولي",en:"Angolan Kwanza",d:0},
  ARS:{ar:"بيزو أرجنتيني",en:"Argentine Peso",d:2},
  AUD:{ar:"دولار أسترالي",en:"Australian Dollar",d:2},
  AWG:{ar:"فلورين أروبي",en:"Aruban Florin",d:2},
  AZN:{ar:"مانات أذربيجاني",en:"Azerbaijani Manat",d:2},
  BAM:{ar:"مارك بوسني",en:"Bosnian Mark",d:2},
  BBD:{ar:"دولار بربادوسي",en:"Barbadian Dollar",d:2},
  BDT:{ar:"تاكا بنغلاديشي",en:"Bangladeshi Taka",d:0},
  BGN:{ar:"ليف بلغاري",en:"Bulgarian Lev",d:2},
  BHD:{ar:"دينار بحريني",en:"Bahraini Dinar",d:3},
  BIF:{ar:"فرنك بوروندي",en:"Burundian Franc",d:0},
  BMD:{ar:"دولار برمودي",en:"Bermudian Dollar",d:2},
  BND:{ar:"دولار بروناي",en:"Brunei Dollar",d:2},
  BOB:{ar:"بوليفيانو بوليفي",en:"Bolivian Boliviano",d:2},
  BRL:{ar:"ريال برازيلي",en:"Brazilian Real",d:2},
  BSD:{ar:"دولار باهامي",en:"Bahamian Dollar",d:2},
  BTN:{ar:"نغولترم بوتاني",en:"Bhutanese Ngultrum",d:0},
  BWP:{ar:"بولا بوتسواني",en:"Botswana Pula",d:2},
  BYN:{ar:"روبل بيلاروسي",en:"Belarusian Ruble",d:2},
  BZD:{ar:"دولار بليزي",en:"Belize Dollar",d:2},
  CAD:{ar:"دولار كندي",en:"Canadian Dollar",d:2},
  CDF:{ar:"فرنك كونغولي",en:"Congolese Franc",d:0},
  CHF:{ar:"فرنك سويسري",en:"Swiss Franc",d:2},
  CLF:{ar:"وحدة حساب تشيلي",en:"Chilean Unit of Account",d:4},
  CLP:{ar:"بيزو تشيلي",en:"Chilean Peso",d:0},
  CNH:{ar:"يوان خارجي (هونغ كونغ)",en:"Offshore Yuan",d:2},
  CNY:{ar:"يوان صيني",en:"Chinese Yuan",d:2},
  COP:{ar:"بيزو كولومبي",en:"Colombian Peso",d:0},
  CRC:{ar:"كولون كوستاريكي",en:"Costa Rican Colón",d:0},
  CUP:{ar:"بيزو كوبي",en:"Cuban Peso",d:2},
  CVE:{ar:"إسكودو كابو فيردي",en:"Cape Verdean Escudo",d:2},
  CZK:{ar:"كرونة تشيكية",en:"Czech Koruna",d:2},
  DJF:{ar:"فرنك جيبوتي",en:"Djiboutian Franc",d:0},
  DKK:{ar:"كرونة دنماركية",en:"Danish Krone",d:2},
  DOP:{ar:"بيزو دومنيكاني",en:"Dominican Peso",d:2},
  DZD:{ar:"دينار جزائري",en:"Algerian Dinar",d:0},
  EGP:{ar:"جنيه مصري",en:"Egyptian Pound",d:0},
  ERN:{ar:"ناكفا إريتري",en:"Eritrean Nakfa",d:2},
  ETB:{ar:"بير إثيوبي",en:"Ethiopian Birr",d:0},
  EUR:{ar:"يورو",en:"Euro",d:2},
  FJD:{ar:"دولار فيجي",en:"Fijian Dollar",d:2},
  FKP:{ar:"جنيه جزر فوكلاند",en:"Falkland Islands Pound",d:2},
  FOK:{ar:"كرونة فاروية",en:"Faroese Króna",d:2},
  GBP:{ar:"جنيه إسترليني",en:"British Pound",d:2},
  GEL:{ar:"لاري جورجي",en:"Georgian Lari",d:2},
  GGP:{ar:"جنيه غيرنسي",en:"Guernsey Pound",d:2},
  GHS:{ar:"سيدي غاني",en:"Ghanaian Cedi",d:2},
  GIP:{ar:"جنيه جبل طارق",en:"Gibraltar Pound",d:2},
  GMD:{ar:"دالاسي غامبي",en:"Gambian Dalasi",d:2},
  GNF:{ar:"فرنك غيني",en:"Guinean Franc",d:0},
  GTQ:{ar:"كتزال غواتيمالي",en:"Guatemalan Quetzal",d:2},
  GYD:{ar:"دولار غياني",en:"Guyanese Dollar",d:2},
  HKD:{ar:"دولار هونغ كونغ",en:"Hong Kong Dollar",d:2},
  HNL:{ar:"لمبيرة هندوراسية",en:"Honduran Lempira",d:2},
  HRK:{ar:"كونا كرواتية",en:"Croatian Kuna",d:2},
  HTG:{ar:"غورد هايتي",en:"Haitian Gourde",d:2},
  HUF:{ar:"فورنت هنغاري",en:"Hungarian Forint",d:0},
  IDR:{ar:"روبية إندونيسية",en:"Indonesian Rupiah",d:0},
  ILS:{ar:"شيكل",en:"Israeli Shekel",d:2},
  IMP:{ar:"جنيه مانكس",en:"Manx Pound",d:2},
  INR:{ar:"روبية هندية",en:"Indian Rupee",d:0},
  IQD:{ar:"دينار عراقي",en:"Iraqi Dinar",d:0},
  IRR:{ar:"ريال إيراني",en:"Iranian Rial",d:0},
  ISK:{ar:"كرونة آيسلندية",en:"Icelandic Króna",d:0},
  JEP:{ar:"جنيه جيرزي",en:"Jersey Pound",d:2},
  JMD:{ar:"دولار جامايكي",en:"Jamaican Dollar",d:2},
  JOD:{ar:"دينار أردني",en:"Jordanian Dinar",d:3},
  JPY:{ar:"ين ياباني",en:"Japanese Yen",d:0},
  KES:{ar:"شلن كيني",en:"Kenyan Shilling",d:2},
  KGS:{ar:"سوم قيرغيزي",en:"Kyrgyzstani Som",d:2},
  KHR:{ar:"رييل كمبودي",en:"Cambodian Riel",d:0},
  KID:{ar:"دولار كيريباتي",en:"Kiribati Dollar",d:2},
  KMF:{ar:"فرنك قمري",en:"Comorian Franc",d:0},
  KRW:{ar:"وون كوري جنوبي",en:"South Korean Won",d:0},
  KWD:{ar:"دينار كويتي",en:"Kuwaiti Dinar",d:3},
  KYD:{ar:"دولار كايماني",en:"Cayman Islands Dollar",d:2},
  KZT:{ar:"تنغي كازاخي",en:"Kazakhstani Tenge",d:2},
  LAK:{ar:"كيب لاوسي",en:"Lao Kip",d:0},
  LBP:{ar:"ليرة لبنانية",en:"Lebanese Pound",d:0},
  LKR:{ar:"روبية سريلانكية",en:"Sri Lankan Rupee",d:0},
  LRD:{ar:"دولار ليبيري",en:"Liberian Dollar",d:2},
  LSL:{ar:"لوتي ليسوتو",en:"Lesotho Loti",d:2},
  LYD:{ar:"دينار ليبي",en:"Libyan Dinar",d:3},
  MAD:{ar:"درهم مغربي",en:"Moroccan Dirham",d:2},
  MDL:{ar:"ليو مولدوفي",en:"Moldovan Leu",d:2},
  MGA:{ar:"أرياري ملغاشي",en:"Malagasy Ariary",d:0},
  MKD:{ar:"دينار مقدوني",en:"Macedonian Denar",d:2},
  MMK:{ar:"كيات ميانمار",en:"Myanmar Kyat",d:0},
  MNT:{ar:"توغروغ منغولي",en:"Mongolian Tögrög",d:0},
  MOP:{ar:"باتاكا ماكاو",en:"Macanese Pataca",d:2},
  MRU:{ar:"أوقية موريتانية",en:"Mauritanian Ouguiya",d:2},
  MUR:{ar:"روبية موريشيوسية",en:"Mauritian Rupee",d:0},
  MVR:{ar:"روفيا مالديفية",en:"Maldivian Rufiyaa",d:2},
  MWK:{ar:"كواشا مالاوي",en:"Malawian Kwacha",d:2},
  MXN:{ar:"بيزو مكسيكي",en:"Mexican Peso",d:2},
  MYR:{ar:"رينغيت ماليزي",en:"Malaysian Ringgit",d:2},
  MZN:{ar:"متكال موزمبيقي",en:"Mozambican Metical",d:2},
  NAD:{ar:"دولار ناميبي",en:"Namibian Dollar",d:2},
  NGN:{ar:"نيرة نيجيرية",en:"Nigerian Naira",d:0},
  NIO:{ar:"كوردوبا نيكاراغوي",en:"Nicaraguan Córdoba",d:2},
  NOK:{ar:"كرونة نرويجية",en:"Norwegian Krone",d:2},
  NPR:{ar:"روبية نيبالية",en:"Nepalese Rupee",d:0},
  NZD:{ar:"دولار نيوزيلندي",en:"New Zealand Dollar",d:2},
  OMR:{ar:"ريال عماني",en:"Omani Rial",d:3},
  PAB:{ar:"بالبوا بنمي",en:"Panamanian Balboa",d:2},
  PEN:{ar:"سول بيروفي",en:"Peruvian Sol",d:2},
  PGK:{ar:"كينا بابوا غينيا",en:"Papua New Guinean Kina",d:2},
  PHP:{ar:"بيزو فلبيني",en:"Philippine Peso",d:2},
  PKR:{ar:"روبية باكستانية",en:"Pakistani Rupee",d:0},
  PLN:{ar:"زلوتي بولندي",en:"Polish Złoty",d:2},
  PYG:{ar:"غواراني باراغوي",en:"Paraguayan Guaraní",d:0},
  QAR:{ar:"ريال قطري",en:"Qatari Riyal",d:2},
  RON:{ar:"ليو روماني",en:"Romanian Leu",d:2},
  RSD:{ar:"دينار صربي",en:"Serbian Dinar",d:2},
  RUB:{ar:"روبل روسي",en:"Russian Ruble",d:2},
  RWF:{ar:"فرنك رواندي",en:"Rwandan Franc",d:0},
  SAR:{ar:"ريال سعودي",en:"Saudi Riyal",d:2},
  SBD:{ar:"دولار جزر سليمان",en:"Solomon Islands Dollar",d:2},
  SCR:{ar:"روبية سيشيلية",en:"Seychellois Rupee",d:2},
  SDG:{ar:"جنيه سوداني",en:"Sudanese Pound",d:0},
  SEK:{ar:"كرونة سويدية",en:"Swedish Krona",d:2},
  SGD:{ar:"دولار سنغافوري",en:"Singapore Dollar",d:2},
  SHP:{ar:"جنيه سانت هيلانة",en:"Saint Helena Pound",d:2},
  SLE:{ar:"ليون سيراليوني",en:"Sierra Leonean Leone",d:2},
  SLL:{ar:"ليون سيراليوني (قديم)",en:"Sierra Leonean Leone (old)",d:0},
  SOS:{ar:"شلن صومالي",en:"Somali Shilling",d:0},
  SRD:{ar:"دولار سورينامي",en:"Surinamese Dollar",d:2},
  SSP:{ar:"جنيه جنوب السودان",en:"South Sudanese Pound",d:2},
  STN:{ar:"دوبرا ساو تومي",en:"São Tomé Dobra",d:2},
  SYP:{ar:"ليرة سورية",en:"Syrian Pound",d:0},
  SZL:{ar:"ليلانغيني إسواتيني",en:"Eswatini Lilangeni",d:2},
  THB:{ar:"بات تايلاندي",en:"Thai Baht",d:2},
  TJS:{ar:"سوموني طاجيكي",en:"Tajikistani Somoni",d:2},
  TMT:{ar:"مانات تركماني",en:"Turkmenistani Manat",d:2},
  TND:{ar:"دينار تونسي",en:"Tunisian Dinar",d:3},
  TOP:{ar:"بانغا تونغا",en:"Tongan Paʻanga",d:2},
  TRY:{ar:"ليرة تركية",en:"Turkish Lira",d:2},
  TTD:{ar:"دولار ترينيدادي",en:"Trinidad & Tobago Dollar",d:2},
  TVD:{ar:"دولار توفالو",en:"Tuvaluan Dollar",d:2},
  TWD:{ar:"دولار تايواني",en:"New Taiwan Dollar",d:2},
  TZS:{ar:"شلن تنزاني",en:"Tanzanian Shilling",d:0},
  UAH:{ar:"هريفنيا أوكرانية",en:"Ukrainian Hryvnia",d:2},
  UGX:{ar:"شلن أوغندي",en:"Ugandan Shilling",d:0},
  USD:{ar:"دولار أمريكي",en:"US Dollar",d:2},
  UYU:{ar:"بيزو أوروغوياني",en:"Uruguayan Peso",d:2},
  UZS:{ar:"سوم أوزبكي",en:"Uzbekistani Som",d:0},
  VES:{ar:"بوليفار فنزويلي",en:"Venezuelan Bolívar",d:2},
  VND:{ar:"دونغ فيتنامي",en:"Vietnamese Đồng",d:0},
  VUV:{ar:"فاتو فانواتو",en:"Vanuatu Vatu",d:0},
  WST:{ar:"تالا ساموا",en:"Samoan Tālā",d:2},
  XAF:{ar:"فرنك وسط أفريقيا",en:"Central African CFA Franc",d:0},
  XCD:{ar:"دولار شرق الكاريبي",en:"East Caribbean Dollar",d:2},
  XCG:{ar:"غيلدر كاريبي",en:"Caribbean Guilder",d:2},
  XDR:{ar:"حقوق السحب الخاصة",en:"IMF Special Drawing Rights",d:4},
  XOF:{ar:"فرنك غرب أفريقيا",en:"West African CFA Franc",d:0},
  XPF:{ar:"فرنك المحيط الهادئ",en:"CFP Franc",d:0},
  YER:{ar:"ريال يمني",en:"Yemeni Rial",d:0},
  ZAR:{ar:"راند جنوب أفريقي",en:"South African Rand",d:2},
  ZMW:{ar:"كواشا زامبي",en:"Zambian Kwacha",d:2},
  ZWG:{ar:"دولار زيمبابوي (ذهب)",en:"Zimbabwe Gold",d:2},
  ZWL:{ar:"دولار زيمبابوي (قديم)",en:"Zimbabwean Dollar (old)",d:2}
};
var CURKEYS = Object.keys(CUR);
var RIDX = {}; CURKEYS.forEach(function(c,i){ RIDX[c] = i; });

var REGIONS = [
  {k:"gulf",ar:"الخليج",en:"Gulf"},
  {k:"sham",ar:"الشام",en:"Levant"},
  {k:"nafrica",ar:"شمال أفريقيا",en:"North Africa"},
  {k:"europe",ar:"أوروبا",en:"Europe"},
  {k:"asia",ar:"آسيا",en:"Asia"},
  {k:"americas",ar:"الأمريكيتين",en:"Americas"},
  {k:"africa",ar:"أفريقيا",en:"Africa"},
  {k:"oceania",ar:"أوقيانوسيا",en:"Oceania"}
];

var COUNTRIES = [
  {c:"SA",ar:"السعودية",en:"Saudi Arabia",cur:"SAR",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Riyadh"},
  {c:"AE",ar:"الإمارات",en:"United Arab Emirates",cur:"AED",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Dubai"},
  {c:"KW",ar:"الكويت",en:"Kuwait",cur:"KWD",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Kuwait"},
  {c:"QA",ar:"قطر",en:"Qatar",cur:"QAR",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Qatar"},
  {c:"BH",ar:"البحرين",en:"Bahrain",cur:"BHD",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Bahrain"},
  {c:"OM",ar:"عُمان",en:"Oman",cur:"OMR",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Muscat"},
  {c:"YE",ar:"اليمن",en:"Yemen",cur:"YER",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Aden"},
  {c:"IQ",ar:"العراق",en:"Iraq",cur:"IQD",rg:"gulf",k:[24,22,21,18],mk:22,kd:1,tz:"Asia/Baghdad"},
  {c:"JO",ar:"الأردن",en:"Jordan",cur:"JOD",rg:"sham",k:[24,21,18],mk:21,kd:1,tz:"Asia/Amman"},
  {c:"LB",ar:"لبنان",en:"Lebanon",cur:"LBP",rg:"sham",k:[24,21,18],mk:21,kd:1,tz:"Asia/Beirut",units:[{ar:"ليرة ذهبية",en:"Gold lira",g:8,k:21}]},
  {c:"SY",ar:"سوريا",en:"Syria",cur:"SYP",rg:"sham",k:[24,21,18],mk:21,kd:1,tz:"Asia/Damascus"},
  {c:"PS",ar:"فلسطين",en:"Palestine",cur:"ILS",rg:"sham",k:[24,21,18],mk:21,kd:1,tz:"Asia/Hebron"},
  {c:"EG",ar:"مصر",en:"Egypt",cur:"EGP",rg:"nafrica",k:[24,21,18],mk:21,kd:1,tz:"Africa/Cairo",units:[{ar:"جنيه دهب",en:"Gold pound",g:8,k:21},{ar:"نصف جنيه",en:"Half pound",g:4,k:21},{ar:"ربع جنيه",en:"Quarter pound",g:2,k:21}]},
  {c:"LY",ar:"ليبيا",en:"Libya",cur:"LYD",rg:"nafrica",k:[24,21,18],mk:21,kd:1,tz:"Africa/Tripoli"},
  {c:"TN",ar:"تونس",en:"Tunisia",cur:"TND",rg:"nafrica",k:[24,21,18],mk:21,kd:1,tz:"Africa/Tunis"},
  {c:"DZ",ar:"الجزائر",en:"Algeria",cur:"DZD",rg:"nafrica",k:[24,21,18],mk:21,kd:1,tz:"Africa/Algiers"},
  {c:"MA",ar:"المغرب",en:"Morocco",cur:"MAD",rg:"nafrica",k:[24,21,18],mk:21,kd:1,tz:"Africa/Casablanca"},
  {c:"SD",ar:"السودان",en:"Sudan",cur:"SDG",rg:"nafrica",k:[24,21,18],mk:21,kd:1,tz:"Africa/Khartoum",units:[{ar:"جنيه دهب",en:"Gold pound",g:8,k:21}]},
  {c:"MR",ar:"موريتانيا",en:"Mauritania",cur:"MRU",rg:"nafrica",k:[24,21,18],mk:21,kd:1,tz:"Africa/Nouakchott"},
  {c:"EH",ar:"الصحراء الغربية",en:"Western Sahara",cur:"MAD",rg:"nafrica",k:[24,21,18],mk:21,kd:0,tz:"Africa/El_Aaiun"},
  {c:"GB",ar:"بريطانيا",en:"United Kingdom",cur:"GBP",rg:"europe",k:[24,22,18,9],mk:22,kd:1,tz:"Europe/London",units:[{ar:"سوفرين",en:"Sovereign",g:7.322,k:22},{ar:"نصف سوفرين",en:"Half sovereign",g:3.661,k:22}]},
  {c:"IE",ar:"أيرلندا",en:"Ireland",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Dublin"},
  {c:"FR",ar:"فرنسا",en:"France",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Paris"},
  {c:"DE",ar:"ألمانيا",en:"Germany",cur:"EUR",rg:"europe",k:[24,18,14,8],mk:18,kd:1,tz:"Europe/Berlin"},
  {c:"IT",ar:"إيطاليا",en:"Italy",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Rome"},
  {c:"ES",ar:"إسبانيا",en:"Spain",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Madrid"},
  {c:"PT",ar:"البرتغال",en:"Portugal",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Lisbon"},
  {c:"NL",ar:"هولندا",en:"Netherlands",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Amsterdam"},
  {c:"BE",ar:"بلجيكا",en:"Belgium",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Brussels"},
  {c:"LU",ar:"لوكسمبورغ",en:"Luxembourg",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Luxembourg"},
  {c:"CH",ar:"سويسرا",en:"Switzerland",cur:"CHF",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Zurich"},
  {c:"AT",ar:"النمسا",en:"Austria",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Vienna"},
  {c:"SE",ar:"السويد",en:"Sweden",cur:"SEK",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Stockholm"},
  {c:"NO",ar:"النرويج",en:"Norway",cur:"NOK",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Oslo"},
  {c:"DK",ar:"الدنمارك",en:"Denmark",cur:"DKK",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Copenhagen"},
  {c:"FI",ar:"فنلندا",en:"Finland",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Helsinki"},
  {c:"IS",ar:"آيسلندا",en:"Iceland",cur:"ISK",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Atlantic/Reykjavik"},
  {c:"PL",ar:"بولندا",en:"Poland",cur:"PLN",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Warsaw"},
  {c:"CZ",ar:"التشيك",en:"Czechia",cur:"CZK",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Prague"},
  {c:"SK",ar:"سلوفاكيا",en:"Slovakia",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Bratislava"},
  {c:"HU",ar:"المجر",en:"Hungary",cur:"HUF",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Budapest"},
  {c:"RO",ar:"رومانيا",en:"Romania",cur:"RON",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Bucharest"},
  {c:"BG",ar:"بلغاريا",en:"Bulgaria",cur:"BGN",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Sofia"},
  {c:"GR",ar:"اليونان",en:"Greece",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Athens"},
  {c:"HR",ar:"كرواتيا",en:"Croatia",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Zagreb"},
  {c:"SI",ar:"سلوفينيا",en:"Slovenia",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Ljubljana"},
  {c:"RS",ar:"صربيا",en:"Serbia",cur:"RSD",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Belgrade"},
  {c:"BA",ar:"البوسنة والهرسك",en:"Bosnia and Herzegovina",cur:"BAM",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Sarajevo"},
  {c:"ME",ar:"الجبل الأسود",en:"Montenegro",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Podgorica"},
  {c:"MK",ar:"مقدونيا الشمالية",en:"North Macedonia",cur:"MKD",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Skopje"},
  {c:"AL",ar:"ألبانيا",en:"Albania",cur:"ALL",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Tirane"},
  {c:"EE",ar:"إستونيا",en:"Estonia",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Tallinn"},
  {c:"LV",ar:"لاتفيا",en:"Latvia",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Riga"},
  {c:"LT",ar:"ليتوانيا",en:"Lithuania",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Vilnius"},
  {c:"UA",ar:"أوكرانيا",en:"Ukraine",cur:"UAH",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Kyiv"},
  {c:"BY",ar:"بيلاروسيا",en:"Belarus",cur:"BYN",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Minsk"},
  {c:"MD",ar:"مولدوفا",en:"Moldova",cur:"MDL",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Chisinau"},
  {c:"RU",ar:"روسيا",en:"Russia",cur:"RUB",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Moscow"},
  {c:"MT",ar:"مالطا",en:"Malta",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Europe/Malta"},
  {c:"CY",ar:"قبرص",en:"Cyprus",cur:"EUR",rg:"europe",k:[24,18,14],mk:18,kd:1,tz:"Asia/Nicosia"},
  {c:"GI",ar:"جبل طارق",en:"Gibraltar",cur:"GIP",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Gibraltar"},
  {c:"AD",ar:"أندورا",en:"Andorra",cur:"EUR",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Andorra"},
  {c:"MC",ar:"موناكو",en:"Monaco",cur:"EUR",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Monaco"},
  {c:"SM",ar:"سان مارينو",en:"San Marino",cur:"EUR",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/San_Marino"},
  {c:"VA",ar:"الفاتيكان",en:"Vatican City",cur:"EUR",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Vatican"},
  {c:"LI",ar:"ليختنشتاين",en:"Liechtenstein",cur:"CHF",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Vaduz"},
  {c:"FO",ar:"جزر فارو",en:"Faroe Islands",cur:"FOK",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Atlantic/Faroe"},
  {c:"IM",ar:"جزيرة مان",en:"Isle of Man",cur:"IMP",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Isle_of_Man"},
  {c:"JE",ar:"جيرزي",en:"Jersey",cur:"JEP",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Jersey"},
  {c:"GG",ar:"غيرنسي",en:"Guernsey",cur:"GGP",rg:"europe",k:[24,21,18],mk:21,kd:0,tz:"Europe/Guernsey"},
  {c:"TR",ar:"تركيا",en:"Turkey",cur:"TRY",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Europe/Istanbul",units:[{ar:"ربع ليرة",en:"Quarter lira",g:1.75,k:22},{ar:"ليرة كاملة",en:"Full lira",g:7.216,k:22}]},
  {c:"IR",ar:"إيران",en:"Iran",cur:"IRR",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Tehran",units:[{ar:"مثقال",en:"Mithqal",g:4.6083,k:24}]},
  {c:"AF",ar:"أفغانستان",en:"Afghanistan",cur:"AFN",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Kabul"},
  {c:"PK",ar:"باكستان",en:"Pakistan",cur:"PKR",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Karachi",units:[{ar:"تولة",en:"Tola",g:11.6638,k:22}]},
  {c:"IN",ar:"الهند",en:"India",cur:"INR",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Kolkata",units:[{ar:"تولة",en:"Tola",g:11.6638,k:22},{ar:"سوفرين",en:"Sovereign",g:7.322,k:22}]},
  {c:"BD",ar:"بنغلاديش",en:"Bangladesh",cur:"BDT",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Dhaka",units:[{ar:"تولة",en:"Tola",g:11.6638,k:22}]},
  {c:"LK",ar:"سريلانكا",en:"Sri Lanka",cur:"LKR",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Colombo"},
  {c:"NP",ar:"نيبال",en:"Nepal",cur:"NPR",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Kathmandu",units:[{ar:"تولة",en:"Tola",g:11.6638,k:22}]},
  {c:"BT",ar:"بوتان",en:"Bhutan",cur:"BTN",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Thimphu"},
  {c:"MV",ar:"المالديف",en:"Maldives",cur:"MVR",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Indian/Maldives"},
  {c:"CN",ar:"الصين",en:"China",cur:"CNY",rg:"asia",k:[24,18],mk:18,kd:1,tz:"Asia/Shanghai",units:[{ar:"باندا أونصة",en:"1 oz Panda",oz:1}]},
  {c:"HK",ar:"هونغ كونغ",en:"Hong Kong",cur:"HKD",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Hong_Kong"},
  {c:"MO",ar:"ماكاو",en:"Macau",cur:"MOP",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Macau"},
  {c:"TW",ar:"تايوان",en:"Taiwan",cur:"TWD",rg:"asia",k:[24,18],mk:18,kd:1,tz:"Asia/Taipei"},
  {c:"JP",ar:"اليابان",en:"Japan",cur:"JPY",rg:"asia",k:[24,18],mk:18,kd:1,tz:"Asia/Tokyo"},
  {c:"KR",ar:"كوريا الجنوبية",en:"South Korea",cur:"KRW",rg:"asia",k:[24,18],mk:18,kd:1,tz:"Asia/Seoul"},
  {c:"MN",ar:"منغوليا",en:"Mongolia",cur:"MNT",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Ulaanbaatar"},
  {c:"SG",ar:"سنغافورة",en:"Singapore",cur:"SGD",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Singapore"},
  {c:"MY",ar:"ماليزيا",en:"Malaysia",cur:"MYR",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Kuala_Lumpur",units:[{ar:"دينار ذهب",en:"Gold dinar",g:4.25,k:22}]},
  {c:"ID",ar:"إندونيسيا",en:"Indonesia",cur:"IDR",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Jakarta",units:[{ar:"دينار ذهب",en:"Gold dinar",g:4.25,k:22}]},
  {c:"PH",ar:"الفلبين",en:"Philippines",cur:"PHP",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Manila"},
  {c:"TH",ar:"تايلاند",en:"Thailand",cur:"THB",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Bangkok",units:[{ar:"บาททองคำ",en:"Gold baht",g:15.244,k:24}]},
  {c:"VN",ar:"فيتنام",en:"Vietnam",cur:"VND",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Ho_Chi_Minh"},
  {c:"KH",ar:"كمبوديا",en:"Cambodia",cur:"KHR",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Phnom_Penh"},
  {c:"LA",ar:"لاوس",en:"Laos",cur:"LAK",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Vientiane"},
  {c:"MM",ar:"ميانمار",en:"Myanmar",cur:"MMK",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Yangon"},
  {c:"BN",ar:"بروناي",en:"Brunei",cur:"BND",rg:"asia",k:[24,22,18],mk:22,kd:1,tz:"Asia/Brunei"},
  {c:"TL",ar:"تيمور الشرقية",en:"Timor-Leste",cur:"USD",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Dili"},
  {c:"KZ",ar:"كازاخستان",en:"Kazakhstan",cur:"KZT",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Almaty"},
  {c:"UZ",ar:"أوزبكستان",en:"Uzbekistan",cur:"UZS",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Tashkent"},
  {c:"KG",ar:"قيرغيزستان",en:"Kyrgyzstan",cur:"KGS",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Bishkek"},
  {c:"TJ",ar:"طاجيكستان",en:"Tajikistan",cur:"TJS",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Dushanbe"},
  {c:"TM",ar:"تركمانستان",en:"Turkmenistan",cur:"TMT",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Ashgabat"},
  {c:"AZ",ar:"أذربيجان",en:"Azerbaijan",cur:"AZN",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Baku"},
  {c:"GE",ar:"جورجيا",en:"Georgia",cur:"GEL",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Tbilisi"},
  {c:"AM",ar:"أرمينيا",en:"Armenia",cur:"AMD",rg:"asia",k:[24,21,18],mk:21,kd:0,tz:"Asia/Yerevan"},
  {c:"US",ar:"أمريكا",en:"United States",cur:"USD",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/New_York",units:[{ar:"إيجل أونصة",en:"1 oz Eagle",oz:1},{ar:"نصف إيجل",en:"Half Eagle",oz:0.5}]},
  {c:"CA",ar:"كندا",en:"Canada",cur:"CAD",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Toronto",units:[{ar:"مابل ليف أونصة",en:"1 oz Maple Leaf",oz:1}]},
  {c:"MX",ar:"المكسيك",en:"Mexico",cur:"MXN",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Mexico_City"},
  {c:"GT",ar:"غواتيمالا",en:"Guatemala",cur:"GTQ",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Guatemala"},
  {c:"BZ",ar:"بليز",en:"Belize",cur:"BZD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Belize"},
  {c:"SV",ar:"السلفادور",en:"El Salvador",cur:"USD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/El_Salvador"},
  {c:"HN",ar:"هندوراس",en:"Honduras",cur:"HNL",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Tegucigalpa"},
  {c:"NI",ar:"نيكاراغوا",en:"Nicaragua",cur:"NIO",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Managua"},
  {c:"CR",ar:"كوستاريكا",en:"Costa Rica",cur:"CRC",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Costa_Rica"},
  {c:"PA",ar:"بنما",en:"Panama",cur:"PAB",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Panama"},
  {c:"CU",ar:"كوبا",en:"Cuba",cur:"CUP",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Havana"},
  {c:"DO",ar:"الدومينيكان",en:"Dominican Republic",cur:"DOP",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Santo_Domingo"},
  {c:"HT",ar:"هايتي",en:"Haiti",cur:"HTG",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Port-au-Prince"},
  {c:"JM",ar:"جامايكا",en:"Jamaica",cur:"JMD",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Jamaica"},
  {c:"TT",ar:"ترينيداد وتوباغو",en:"Trinidad and Tobago",cur:"TTD",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Port_of_Spain"},
  {c:"BS",ar:"الباهاما",en:"Bahamas",cur:"BSD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Nassau"},
  {c:"BB",ar:"بربادوس",en:"Barbados",cur:"BBD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Barbados"},
  {c:"GD",ar:"غرينادا",en:"Grenada",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Grenada"},
  {c:"LC",ar:"سانت لوسيا",en:"Saint Lucia",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/St_Lucia"},
  {c:"VC",ar:"سانت فينسنت",en:"Saint Vincent",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/St_Vincent"},
  {c:"AG",ar:"أنتيغوا وبربودا",en:"Antigua and Barbuda",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Antigua"},
  {c:"DM",ar:"دومينيكا",en:"Dominica",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Dominica"},
  {c:"KN",ar:"سانت كيتس ونيفيس",en:"Saint Kitts and Nevis",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/St_Kitts"},
  {c:"KY",ar:"جزر كايمان",en:"Cayman Islands",cur:"KYD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Cayman"},
  {c:"BM",ar:"برمودا",en:"Bermuda",cur:"BMD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"Atlantic/Bermuda"},
  {c:"TC",ar:"جزر توركس وكايكوس",en:"Turks and Caicos",cur:"USD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Grand_Turk"},
  {c:"VG",ar:"جزر العذراء البريطانية",en:"British Virgin Islands",cur:"USD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Tortola"},
  {c:"AI",ar:"أنغيلا",en:"Anguilla",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Anguilla"},
  {c:"MS",ar:"مونتسيرات",en:"Montserrat",cur:"XCD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Montserrat"},
  {c:"AW",ar:"أروبا",en:"Aruba",cur:"AWG",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Aruba"},
  {c:"CW",ar:"كوراساو",en:"Curaçao",cur:"XCG",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Curacao"},
  {c:"SX",ar:"سينت مارتن",en:"Sint Maarten",cur:"ANG",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Lower_Princes"},
  {c:"SR",ar:"سورينام",en:"Suriname",cur:"SRD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Paramaribo"},
  {c:"GY",ar:"غيانا",en:"Guyana",cur:"GYD",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Guyana"},
  {c:"VE",ar:"فنزويلا",en:"Venezuela",cur:"VES",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Caracas"},
  {c:"CO",ar:"كولومبيا",en:"Colombia",cur:"COP",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Bogota"},
  {c:"EC",ar:"الإكوادور",en:"Ecuador",cur:"USD",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Guayaquil"},
  {c:"PE",ar:"بيرو",en:"Peru",cur:"PEN",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Lima"},
  {c:"BO",ar:"بوليفيا",en:"Bolivia",cur:"BOB",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/La_Paz"},
  {c:"BR",ar:"البرازيل",en:"Brazil",cur:"BRL",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Sao_Paulo"},
  {c:"PY",ar:"باراغواي",en:"Paraguay",cur:"PYG",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"America/Asuncion"},
  {c:"UY",ar:"أوروغواي",en:"Uruguay",cur:"UYU",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Montevideo"},
  {c:"AR",ar:"الأرجنتين",en:"Argentina",cur:"ARS",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Argentina/Buenos_Aires"},
  {c:"CL",ar:"تشيلي",en:"Chile",cur:"CLP",rg:"americas",k:[24,18,14],mk:18,kd:1,tz:"America/Santiago"},
  {c:"FK",ar:"جزر فوكلاند",en:"Falkland Islands",cur:"FKP",rg:"americas",k:[24,21,18],mk:21,kd:0,tz:"Atlantic/Stanley"},
  {c:"NG",ar:"نيجيريا",en:"Nigeria",cur:"NGN",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Lagos"},
  {c:"GH",ar:"غانا",en:"Ghana",cur:"GHS",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Accra"},
  {c:"KE",ar:"كينيا",en:"Kenya",cur:"KES",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Nairobi"},
  {c:"TZ",ar:"تنزانيا",en:"Tanzania",cur:"TZS",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Dar_es_Salaam"},
  {c:"UG",ar:"أوغندا",en:"Uganda",cur:"UGX",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Kampala"},
  {c:"ET",ar:"إثيوبيا",en:"Ethiopia",cur:"ETB",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Addis_Ababa"},
  {c:"ZA",ar:"جنوب أفريقيا",en:"South Africa",cur:"ZAR",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Johannesburg",units:[{ar:"كروجراند",en:"Krugerrand",oz:1}]},
  {c:"ZW",ar:"زيمبابوي",en:"Zimbabwe",cur:"ZWG",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Harare"},
  {c:"ZM",ar:"زامبيا",en:"Zambia",cur:"ZMW",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Lusaka"},
  {c:"MW",ar:"مالاوي",en:"Malawi",cur:"MWK",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Blantyre"},
  {c:"MZ",ar:"موزمبيق",en:"Mozambique",cur:"MZN",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Maputo"},
  {c:"AO",ar:"أنغولا",en:"Angola",cur:"AOA",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Luanda"},
  {c:"BW",ar:"بوتسوانا",en:"Botswana",cur:"BWP",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Gaborone"},
  {c:"NA",ar:"ناميبيا",en:"Namibia",cur:"NAD",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Windhoek"},
  {c:"LS",ar:"ليسوتو",en:"Lesotho",cur:"LSL",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Maseru"},
  {c:"SZ",ar:"إسواتيني",en:"Eswatini",cur:"SZL",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Mbabane"},
  {c:"MG",ar:"مدغشقر",en:"Madagascar",cur:"MGA",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Indian/Antananarivo"},
  {c:"MU",ar:"موريشيوس",en:"Mauritius",cur:"MUR",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Indian/Mauritius"},
  {c:"SC",ar:"سيشل",en:"Seychelles",cur:"SCR",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Indian/Mahe"},
  {c:"KM",ar:"جزر القمر",en:"Comoros",cur:"KMF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Indian/Comoro"},
  {c:"DJ",ar:"جيبوتي",en:"Djibouti",cur:"DJF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Djibouti"},
  {c:"SO",ar:"الصومال",en:"Somalia",cur:"SOS",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Mogadishu"},
  {c:"ER",ar:"إريتريا",en:"Eritrea",cur:"ERN",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Asmara"},
  {c:"SS",ar:"جنوب السودان",en:"South Sudan",cur:"SSP",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Juba"},
  {c:"CM",ar:"الكاميرون",en:"Cameroon",cur:"XAF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Douala"},
  {c:"GA",ar:"الغابون",en:"Gabon",cur:"XAF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Libreville"},
  {c:"CG",ar:"الكونغو",en:"Congo",cur:"XAF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Brazzaville"},
  {c:"CD",ar:"الكونغو الديمقراطية",en:"DR Congo",cur:"CDF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Kinshasa"},
  {c:"CF",ar:"أفريقيا الوسطى",en:"Central African Republic",cur:"XAF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Bangui"},
  {c:"TD",ar:"تشاد",en:"Chad",cur:"XAF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Ndjamena"},
  {c:"GQ",ar:"غينيا الاستوائية",en:"Equatorial Guinea",cur:"XAF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Malabo"},
  {c:"SN",ar:"السنغال",en:"Senegal",cur:"XOF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Dakar"},
  {c:"CI",ar:"كوت ديفوار",en:"Côte d'Ivoire",cur:"XOF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Abidjan"},
  {c:"ML",ar:"مالي",en:"Mali",cur:"XOF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Bamako"},
  {c:"BF",ar:"بوركينا فاسو",en:"Burkina Faso",cur:"XOF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Ouagadougou"},
  {c:"NE",ar:"النيجر",en:"Niger",cur:"XOF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Niamey"},
  {c:"TG",ar:"توغو",en:"Togo",cur:"XOF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Lome"},
  {c:"BJ",ar:"بنين",en:"Benin",cur:"XOF",rg:"africa",k:[24,22,18],mk:22,kd:1,tz:"Africa/Porto-Novo"},
  {c:"GW",ar:"غينيا بيساو",en:"Guinea-Bissau",cur:"XOF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Bissau"},
  {c:"GN",ar:"غينيا",en:"Guinea",cur:"GNF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Conakry"},
  {c:"SL",ar:"سيراليون",en:"Sierra Leone",cur:"SLE",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Freetown"},
  {c:"LR",ar:"ليبيريا",en:"Liberia",cur:"LRD",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Monrovia"},
  {c:"GM",ar:"غامبيا",en:"Gambia",cur:"GMD",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Banjul"},
  {c:"CV",ar:"الرأس الأخضر",en:"Cape Verde",cur:"CVE",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Atlantic/Cape_Verde"},
  {c:"ST",ar:"ساو تومي وبرينسيبي",en:"São Tomé and Príncipe",cur:"STN",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Sao_Tome"},
  {c:"RW",ar:"رواندا",en:"Rwanda",cur:"RWF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Kigali"},
  {c:"BI",ar:"بوروندي",en:"Burundi",cur:"BIF",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Africa/Bujumbura"},
  {c:"SH",ar:"سانت هيلانة",en:"Saint Helena",cur:"SHP",rg:"africa",k:[24,21,18],mk:21,kd:0,tz:"Atlantic/St_Helena"},
  {c:"AU",ar:"أستراليا",en:"Australia",cur:"AUD",rg:"oceania",k:[24,22,18],mk:22,kd:1,tz:"Australia/Sydney",units:[{ar:"ناجت أونصة",en:"1 oz Nugget",oz:1}]},
  {c:"NZ",ar:"نيوزيلندا",en:"New Zealand",cur:"NZD",rg:"oceania",k:[24,18,14],mk:18,kd:1,tz:"Pacific/Auckland"},
  {c:"FJ",ar:"فيجي",en:"Fiji",cur:"FJD",rg:"oceania",k:[24,18,14],mk:18,kd:1,tz:"Pacific/Fiji"},
  {c:"PG",ar:"بابوا غينيا الجديدة",en:"Papua New Guinea",cur:"PGK",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Port_Moresby"},
  {c:"SB",ar:"جزر سليمان",en:"Solomon Islands",cur:"SBD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Guadalcanal"},
  {c:"VU",ar:"فانواتو",en:"Vanuatu",cur:"VUV",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Efate"},
  {c:"WS",ar:"ساموا",en:"Samoa",cur:"WST",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Apia"},
  {c:"TO",ar:"تونغا",en:"Tonga",cur:"TOP",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Tongatapu"},
  {c:"KI",ar:"كيريباتي",en:"Kiribati",cur:"KID",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Kiritimati"},
  {c:"TV",ar:"توفالو",en:"Tuvalu",cur:"TVD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Funafuti"},
  {c:"NR",ar:"ناورو",en:"Nauru",cur:"AUD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Nauru"},
  {c:"FM",ar:"ميكرونيزيا",en:"Micronesia",cur:"USD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Pohnpei"},
  {c:"MH",ar:"جزر مارشال",en:"Marshall Islands",cur:"USD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Majuro"},
  {c:"PW",ar:"بالاو",en:"Palau",cur:"USD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Palau"},
  {c:"NC",ar:"كاليدونيا الجديدة",en:"New Caledonia",cur:"XPF",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Noumea"},
  {c:"PF",ar:"بولينيزيا الفرنسية",en:"French Polynesia",cur:"XPF",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Tahiti"},
  {c:"GU",ar:"غوام",en:"Guam",cur:"USD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Guam"},
  {c:"AS",ar:"ساموا الأمريكية",en:"American Samoa",cur:"USD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Pago_Pago"},
  {c:"MP",ar:"جزر ماريانا الشمالية",en:"Northern Mariana Islands",cur:"USD",rg:"oceania",k:[24,21,18],mk:21,kd:0,tz:"Pacific/Saipan"}
];
var CMAP = {}; COUNTRIES.forEach(function(c){ CMAP[c.c] = c; });
var TZMAP = {}; COUNTRIES.forEach(function(c){ if (c.tz) TZMAP[c.tz] = c.c; });
var RMAP = {}; REGIONS.forEach(function(r){ RMAP[r.k] = r; });
function flagOfCode(cc){ try{ return String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65); }catch(e){ return cc; } }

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
  allPrices:'كل الأسعار', metalsTitle:'المعادن', metalsHint:'الأسعار محسوبة من سعر الأونصة العالمي × سعر الصرف، والاتنين من المصدرين المكتوبين تحت. البلاتين والبلاديوم والفضة من نفس مصدر الدهب، ولما مصدر معدن ما يردش بنكتب «غير متاح».',
  gram:'جرام', ounce:'أونصة', goldOunce:'أونصة الذهب', ounceUsd:'الأونصة بالدولار', globalRef:'المرجع العالمي',
  silverGram:'فضة ٩٩٩ — جرام', silverOunce:'أونصة الفضة',
  chartsTitle:'الرسم البياني', range7:'٧ أيام', range30:'٣٠ يوم', savedReadings:'قراءات محفوظة',
  last7:'آخر ٧ أيام', last30:'آخر ٣٠ يوم', chartHigh:'أعلى', chartLow:'أقل',
  chartEmptyT:'لسه مفيش قراءات كفاية في المدة دي.',
  chartEmptyB:'الرسم بيتبني من قراءات التطبيق المحفوظة على جهازك، وبيتراكم كل ما تفتحه.',
  chartCount:'عدد القراءات', chartSpan:'المدة المغطاة', chartLast:'آخر قراءة', chartDays:'يوم',
  chartHintTouch:'المس الرسم عشان تشوف تاريخ وسعر أي نقطة.',
  cmpTitle:'مقارنة بين بلدين', cmpVs:'ضد', cmpItem:'البند', cmpLocal:'الفرق محليًا', cmpUsd:'بالدولار',
  cmpSame:'نفس السعر — مفيش فرق حقيقي',
  cmpReal:'فرق حقيقي: {b} أغلى بـ {p}٪ بعد التحويل',
  cmpNoDiff:'فرق السعر ٠٪',
  cmpPriceDiff:'فرق السعر {p}',
  cmpUsdBoth:'بالدولار: {a} مقابل {b}',
  cmpFxOnly:'فرق العملة {p}٪ — مش فرق سعر',
  cmpVerdictTxt:'الجرام عيار ٢٤ = {ua} دولار في {a} و {ub} دولار في {b}. الفرق اللي في الأرقام المحلية ({fx}٪) سببه سعر الصرف: الدولار = {ra} {ca} = {rb} {cb}، مش فرق في سعر الدهب.',
  cmpNote2:'المقارنة بتتحول للدولار الأول، فالفرق الحقيقي هو فرق سعر المعدن بس. الأرقام المحلية بتختلف بسبب العملة، والفرق بينها مكتوب كفرق عملة مش فرق سعر. لو عايز تعرف فرق السعر الحقيقي في بلدك، اكتب سعر المحل اللي شايفه في كارت «سعر المحل مقابل المعدن» في تبويب الأسعار.',
  cmpNote:'المقارنة بين سعر المعدن نفسه بعملتين مختلفتين، من غير مصنعية ولا دمغة، فمفيش فيها سعر سوق سوداء.',
  cmpNoData:'مفيش سعر متاح للمقارنة دلوقتي.',
  cvTitle:'تحويل سريع', amount:'مبلغ', equals:'يساوي', swapDir:'⇅ اعكس الاتجاه',
  curVs:'العملات مقابل', change:'تغيير',
  curHint:'سعر الصرف من open.er-api.com — أسعار مجمّعة من مصادر بنكية معلنة، مش سعر السوق الموازي.',
  curHint2:'العمود يعني: وحدة واحدة من العملة بتساوي كام من عملة البلد المختار.',
  calcTitle:'حاسبة الدهب', weight:'الوزن', value:'القيمة', backK:'يقابلها وزن',
  calcHint:'الحساب بسعر المعدن المعروض فوق (أونصة عالمية × سعر الصرف × معامل العيار)، من غير مصنعية ولا دمغة ولا ضريبة محلات.',
  footTitle:'مصادر الأسعار وتوقيتها', footGold:'سعر الذهب العالمي (أونصة)', footSilver:'سعر الفضة العالمي (أونصة)',
  footFx:'سعر الصرف (open.er-api.com)',
  footNote:'كل رقم في التطبيق محسوب من سعر الأونصة العالمي × سعر الصرف، مفيش أرقام مكتوبة بالإيد. سعر الأونصة من gold-api.com، وهو موقع مجاني بيجمّع سعر السوق العالمي الفوري — مش التسعير الرسمي بتاع LBMA. سعر الصرف من open.er-api.com، أسعار مجمّعة من مصادر بنكية — مش سعر السوق الموازي. الأسعار استرشادية لقيمة المعدن، وسعر المحلات بيزيد عليها مصنعية ودمغة وضريبة.',
  install:'ثبّت التطبيق على الشاشة الرئيسية',
  tabHome:'الأسعار', tabCalc:'الحاسبة', tabMore:'المزيد',
  karatMain:'العيار الأساسي', tapKarat:'اضغط على أي عيار يبقى هو الرقم الكبير',
  curNoCountry:'عملة حسابية أو قديمة مش ليها بلد، متاحة في تحويل العملات تحت.',
  regionsLbl:'المناطق',
  fairAbove:'أغلى من متوسط آخر ٣٠ يوم بـ {p}٪ (متوسط {n} قراءة)',
  fairBelow:'أرخص من متوسط آخر ٣٠ يوم بـ {p}٪ (متوسط {n} قراءة)',
  fairSame:'حوالين متوسط آخر ٣٠ يوم ({n} قراءة)',
  fairNoData:'لسه مفيش قراءات كفاية في آخر ٣٠ يوم عشان نقول غالي ولا رخيص — المؤشر بيتبني من قراءات التطبيق المحفوظة على جهازك.',
  fairTag:'مؤشر ٣٠ يوم',
  zkTitle:'حاسبة زكاة الدهب', zkWeight:'الوزن', zkKarat:'العيار',
  zkZakat:'الزكاة (٢.٥٪)', zkValue:'قيمة الدهب',
  zkUnder:'الوزن أقل من النصاب: ناقص {g} جرام من عيار {k}، فمفيش زكاة على الوزن ده.',
  zkOver:'الوزن عدّى النصاب ({g} جرام من عيار {k})، فالزكاة ٢.٥٪ من قيمة الدهب.',
  zkFormula:'النصاب = ٨٥ جرام عيار ٢١ = ٧٤.٣٧٥ جرام ذهب خالص، وبيساوي {g} جرام من عيار {k}. الزكاة = ٢.٥٪ × (الوزن × سعر الجرام من عيار {k}) بسعر المعدن المعروض، من غير مصنعية ولا دمغة.',
  dailyTitle:'إشعار يومي بالسعر', dailyTime:'الوقت',
  dailyOn:'مفعّل', dailyOff:'مقفول',
  dailyEnable:'فعّل الإشعار اليومي', dailyDisable:'اقفل الإشعار اليومي',
  dailyNotifTitle:'سعر الدهب النهاردة',
  dailyHint:'الإشعار بيتبعت من الـservice worker بالسعر وقت ما تختار. لو التطبيق مقفول والجهاز مش بيدعم التحديث في الخلفية، الإشعار مش مضمون — الأضمن إنك تفتح التطبيق في الوقت ده.',
  dailyNeedPerm:'لازم تسمح بالإشعارات من المتصفح عشان الإشعار اليومي يوصلك.',
  dailyBadTime:'اكتب وقت صحيح.', dailySent:'الإشعار اليومي اتفعّل على {t}.',
  dailyOffMsg:'الإشعار اليومي اتقفل.',
  range90:'٩٠ يوم', last90:'آخر ٩٠ يوم',
  premTitle:'سعر المحل مقابل المعدن العالمي', premShop:'سعر المحل / جرام',
  premEmpty:'اكتب سعر الجرام اللي شايفه في المحل، ونحسبهالك فرق عن قيمة المعدن العالمي بنفس العملة.',
  premDiff:'المعدن العالمي {m} {c} · سعر المحل {s} {c}',
  premAbove:'المحل أغلى من المعدن بـ {p}٪', premBelow:'المحل أرخص من المعدن بـ {p}٪', premSame:'المحل على سعر المعدن تقريبًا',
  kasrTitle:'حاسبة الكسر', kasrWeight:'الوزن', kasrKarat:'العيار', kasrVal:'قيمة المعدن',
  kasrHint:'ده سعر المعدن بس (وزن × سعر الجرام من العيار). المحلات بتخصم من سعر المعدن لما تشتري كسر، والخصم بيختلف من محل لمحل، فالتطبيق مش بيقدّره.',
  shabkaTitle:'حاسبة الشبكة', shabkaKarat:'العيار', shabkaGrams:'الوزن', shabkaMk:'مصنعية %',
  shabkaTotal:'إجمالي الشبكة', shabkaBudget:'أو ميزانيتك', shabkaGramsOut:'تجيب كام جرام',
  shabkaHint:'الإجمالي = (الوزن × سعر الجرام من العيار) × (١ + المصنعية٪). والجرامات من الميزانية = الميزانية ÷ (سعر الجرام × (١ + المصنعية٪)).',
  unitsTitle:'تحويل وحدات الوزن', unitsValue:'القيمة', unitsHint:'الوحدات: جرام = ١ · تولة = ١١.٦٦٣٨ جم · أونصة = ٣١.١٠٣٥ جم · قيراط وزن = ٠.٢ جم · كيلو = ١٠٠٠ جم.',
  daysTitle:'آخر ١٠ أيام', daysDate:'التاريخ', daysPrice:'سعر الجرام', daysChange:'التغير',
  daysNoData:'مفيش قراءات كفاية لآخر ١٠ أيام. الجدول بيتبني من قراءات التطبيق المحفوظة على جهازك (قراءة كل ١٠ دقايق على الأقل)، وبيظهر أول ما يبقى فيه يومين على الأقل.',
  daysHint:'كل صف: آخر سعر اتسجل في اليوم ده لجرام {k}، والتغير عن آخر سعر في اليوم اللي قبله.',
  footKarats:'العيارات الافتراضية ٢٤ / ٢١ / ١٨ للبلاد اللي سوقها مش متأكدين منه، ومكتوب جنب كل بلد العيارات اللي بيعرضها. القايمة كلها بالمنطقة: الخليج، الشام، شمال أفريقيا، أوروبا، آسيا، الأمريكتين، أفريقيا، أوقيانوسيا.',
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
  allPrices:'All prices', metalsTitle:'Metals', metalsHint:'Prices are computed from the global ounce price × the FX rate, both from the sources listed below. Platinum, palladium and silver come from the same source as gold; when a metal does not answer we show "Unavailable".',
  gram:'gram', ounce:'ounce', goldOunce:'Gold ounce', ounceUsd:'Ounce in USD', globalRef:'Global benchmark',
  silverGram:'Silver 999 — gram', silverOunce:'Silver ounce',
  chartsTitle:'Chart', range7:'7 days', range30:'30 days', savedReadings:'Saved readings',
  last7:'Last 7 days', last30:'Last 30 days', chartHigh:'High', chartLow:'Low',
  chartEmptyT:'Not enough readings in this period yet.',
  chartEmptyB:'The chart is built from readings this app saved on your device, and grows each time you open it.',
  chartCount:'Readings', chartSpan:'Span', chartLast:'Last reading', chartDays:'days',
  chartHintTouch:'Touch the chart to see the date and price of any point.',
  cmpTitle:'Compare two countries', cmpVs:'vs', cmpItem:'Item', cmpLocal:'Local difference', cmpUsd:'In USD',
  cmpSame:'Same price — no real difference',
  cmpReal:'Real difference: {b} is {p}% higher after conversion',
  cmpNoDiff:'Price difference 0%',
  cmpPriceDiff:'Price difference {p}',
  cmpUsdBoth:'In USD: {a} vs {b}',
  cmpFxOnly:'Currency difference {p}% — not a price difference',
  cmpVerdictTxt:'The 24K gram is ${ua} in {a} and ${ub} in {b}. The gap in the local numbers ({fx}%) comes from the exchange rate: USD = {ra} {ca} = {rb} {cb}, not from the gold price.',
  cmpNote2:'This comparison converts to USD first, so the real difference is the metal price only. The local numbers differ because of the currency, and their gap is shown as a currency difference, not a price difference. To see a real local gap, type the shop price in the “Shop price vs world metal” card on the Prices tab.',
  cmpNote:'This compares the same metal price in two currencies, with no making charge or hallmark, so there is no black-market price in it.',
  cmpNoData:'No price available to compare right now.',
  cvTitle:'Quick convert', amount:'Amount', equals:'Equals', swapDir:'⇅ Swap direction',
  curVs:'Currencies vs', change:'Change',
  curHint:'The rate comes from open.er-api.com, aggregated from published bank sources — not the parallel-market rate.',
  curHint2:'The column means: one unit of the currency equals how much of the selected country currency.',
  calcTitle:'Gold calculator', weight:'Weight', value:'Value', backK:'Equals weight',
  calcHint:'The calculation uses the metal price shown above (global ounce × FX rate × karat factor), with no making charge, hallmark or shop tax.',
  footTitle:'Sources and timestamps', footGold:'Global gold price (ounce)', footSilver:'Global silver price (ounce)',
  footFx:'FX rate (open.er-api.com)',
  footNote:'Every number in the app is computed from the global ounce price × the FX rate; nothing is typed by hand. The ounce price comes from gold-api.com, a free site that aggregates the live global market price — not the official LBMA benchmark. The FX rate comes from open.er-api.com, aggregated from published bank sources — not the parallel-market rate. Prices are indicative metal value, and shop prices add making charge, hallmark and tax.',
  install:'Install the app on your home screen',
  tabHome:'Prices', tabCalc:'Calc', tabMore:'More',
  karatMain:'Main karat', tapKarat:'Tap any karat to make it the big number',
  curNoCountry:'A unit-of-account or legacy currency with no country; it is available in the currency converter below.',
  regionsLbl:'Regions',
  fairAbove:'{p}% above the 30-day average ({n} readings)',
  fairBelow:'{p}% below the 30-day average ({n} readings)',
  fairSame:'Around the 30-day average ({n} readings)',
  fairNoData:'Not enough readings in the last 30 days to call it expensive or cheap — this uses the readings the app saved on your device.',
  fairTag:'30-day check',
  zkTitle:'Gold zakat calculator', zkWeight:'Weight', zkKarat:'Karat',
  zkZakat:'Zakat (2.5%)', zkValue:'Gold value',
  zkUnder:'Below the nisab: {g} g short at {k}K, so no zakat on this weight.',
  zkOver:'Above the nisab ({g} g at {k}K), so zakat is 2.5% of the gold value.',
  zkFormula:'Nisab = 85 g of 21K = 74.375 g of pure gold, which equals {g} g at {k}K. Zakat = 2.5% × (weight × price per gram at {k}K) at the metal price shown, with no making charge or hallmark.',
  dailyTitle:'Daily price notification', dailyTime:'Time',
  dailyOn:'On', dailyOff:'Off',
  dailyEnable:'Turn on the daily notification', dailyDisable:'Turn off the daily notification',
  dailyNotifTitle:'Gold price today',
  dailyHint:'The notification is sent by the service worker with the price at your chosen time. If the app is closed and the device does not support background updates, it is not guaranteed — the safe way is to open the app at that time.',
  dailyNeedPerm:'Allow notifications in the browser so the daily notification can reach you.',
  dailyBadTime:'Enter a valid time.', dailySent:'Daily notification set for {t}.',
  dailyOffMsg:'Daily notification turned off.',
  range90:'90 days', last90:'Last 90 days',
  premTitle:'Shop price vs world metal', premShop:'Shop price / gram',
  premEmpty:'Type the gram price you see in a shop and we show the gap from the world metal value in the same currency.',
  premDiff:'World metal {m} {c} · shop {s} {c}',
  premAbove:'The shop is {p}% above the metal', premBelow:'The shop is {p}% below the metal', premSame:'The shop is about at the metal price',
  kasrTitle:'Scrap gold calculator', kasrWeight:'Weight', kasrKarat:'Karat', kasrVal:'Metal value',
  kasrHint:'This is the metal value only (weight × price per gram at that karat). Shops pay less than the metal value for scrap, and the discount differs by shop, so the app does not estimate it.',
  shabkaTitle:'Bridal set calculator', shabkaKarat:'Karat', shabkaGrams:'Weight', shabkaMk:'Making charge %',
  shabkaTotal:'Set total', shabkaBudget:'Or your budget', shabkaGramsOut:'Grams you get',
  shabkaHint:'Total = (weight × price per gram at that karat) × (1 + making charge%). Grams from a budget = budget ÷ (price per gram × (1 + making charge%)).',
  unitsTitle:'Weight unit converter', unitsValue:'Value', unitsHint:'Units: gram = 1 · tola = 11.6638 g · ounce = 31.1035 g · qirat (weight) = 0.2 g · kilo = 1000 g.',
  daysTitle:'Last 10 days', daysDate:'Date', daysPrice:'Gram price', daysChange:'Change',
  daysNoData:'Not enough readings for the last 10 days. This table is built from the readings the app saved on your device (at least one every 10 minutes) and shows up once there are two days.',
  daysHint:'Each row is the last price saved that day for the {k} gram, and the change from the last price of the day before.',
  footKarats:'24 / 21 / 18 are the default karats where a market is not verified, and the karats shown next to each country are the ones it lists. The whole list is grouped by region: Gulf, Levant, North Africa, Europe, Asia, Americas, Africa, Oceania.',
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
  lang:'ar', theme:'dark', mk:{mode:'pct', val:0}, alerts:[], cmpA:'EG', cmpB:'SA', alertDir:'above',
  mainK:0, zk:{w:85, k:0}, daily:{on:false, time:'10:00', lastDay:''},
  prem:0, kasr:{w:0, k:0}, shabka:{k:0, g:0, mk:0, b:0}, units:{v:1, from:'g'}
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
function rt(s, cur){ var i = RIDX[cur]; if (i === undefined || !s || !s.r) return null; return s.r[i]; }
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
function mainK(c){ var k = +state.mainK; if (k && c && c.k && c.k.indexOf(k) >= 0) return k; return c ? c.mk : 24; }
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
  var c = CMAP[state.cc], cur = c.cur, snap = liveSnap(), mkk = mainK(c);
  var mainKey = 'k' + mkk;
  $('hdrSub').textContent = nm(c) + ' · ' + curName(cur);
  $('cpFlag').innerHTML = flagOf(c);
  $('cpName').textContent = nm(c);
  $('cpCur').textContent = curName(cur) + ' · ' + cur;
  $('heroTitle').textContent = (state.lang === 'ar' ? 'الدهب في ' : 'Gold in ') + nm(c);

  var v = valOf(snap, state.cc, mainKey);
  $('heroK').textContent = karatLabel(mkk) + ' · ' + (state.lang === 'ar' ? 'الأساسي' : 'main');
  var heroEl = $('heroV');
  setHeroText(heroEl, v, cur);
  paintFlash(heroEl, mainKey, v);
  $('heroU').textContent = curName(cur) + ' ' + t('perGram');
  var dl = deltaFor(mainKey, v);
  var hd = $('heroD');
  hd.textContent = dl.txt;
  hd.className = 'hero-d d ' + dl.cls;
  $('heroSp').innerHTML = sparkSVG(state.cc, mainKey, 92, 46);

  var tiles = '';
  c.k.forEach(function(k){
    var kv = valOf(snap, state.cc, 'k' + k);
    tiles += '<button class="ktile' + (k === mkk ? ' on' : '') + '" data-k="' + k + '">' +
      '<span class="kt-k">' + esc(karatLabel(k)) + '</span>' +
      '<span class="kt-v num">' + fmtPrice(kv, cur) + '</span>' +
      '<span class="kt-u">' + esc(cur) + '</span></button>';
  });
  $('karatTiles').innerHTML = tiles;
  renderFair();
  renderPrem();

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

  var fxRow = $('fxRow');
  if (fxRow){
    var rUsd = (cur === 'USD') ? null : rt(snap, cur);
    fxRow.style.display = rUsd ? '' : 'none';
    if (rUsd){
      $('fxVal').textContent = fmtRate(rUsd);
      $('fxLbl2').textContent = state.lang === 'ar' ? 'الدولار الأمريكي' : 'US dollar';
      $('fxUnit2').textContent = curName(cur) + ' · ' + cur;
      $('fxStamp').textContent = state.fxAt ? (t('srcStamp') + ' ' + tLocal(state.fxAt)) : '';
    }
  }
  $('alertCur').textContent = cur;

  $('fGold').innerHTML = '<bdi>' + esc(state.goldSrc || 'api.gold-api.com') + '</bdi> — <bdi>$' + nf(state.x, 2) +
    '</bdi> ' + (state.lang === 'ar' ? 'للأونصة' : 'per ounce') + ' · ' + t('srcStamp') + ' <bdi>' + utcTime(state.xAt) + ' UTC</bdi>';
  $('fSilver').innerHTML = state.s ? '<bdi>api.gold-api.com</bdi> — <bdi>$' + nf(state.s, 2) +
    '</bdi> ' + (state.lang === 'ar' ? 'للأونصة' : 'per ounce') + ' · ' + t('srcStamp') + ' <bdi>' + utcTime(state.sAt) + ' UTC</bdi>' : esc(t('noSilver'));
  $('fFx').innerHTML = '<bdi>' + esc(state.fxSrc) + '</bdi> — ' + esc(t('fxRate',{r:fmtRate(rt(snap,'EGP')), c:(state.lang==='ar'?'جنيه':'EGP')})) +
    ' · <bdi>1 ' + cur + ' = ' + fmtRate(1/rt(snap, cur)) + ' ' + t('yLabel') + '</bdi><br>' + t('srcStamp') + ' <bdi>' +
    tLocal(state.fxAt) + '</bdi> · <bdi>' + utcTime(state.fxAt) + ' UTC</bdi>';
  var fk = $('footKarats'); if (fk) fk.textContent = t('footKarats');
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
  $('chartRangeChip').textContent = state.range === 90 ? t('last90') : (state.range === 30 ? t('last30') : t('last7'));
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
    var ua = (va > 0 && ra) ? va / ra : null;
    var ub = (vb > 0 && rb) ? vb / rb : null;
    var pricePct = (ua > 0 && ub > 0) ? (ub - ua) / ua * 100 : null;
    var fxPct = (va > 0 && vb > 0) ? (vb - va) / va * 100 : null;
    var same = pricePct !== null && Math.abs(pricePct) < 0.5;
    html += '<div class="crow"><span class="k">' + esc(r.k) + '</span>' +
      '<span class="a">' + fmtPrice(va, a.cur) + '</span>' +
      '<span class="b">' + fmtPrice(vb, b.cur) + '</span></div>' +
      '<div class="crow-usd">' +
        '<span>' + esc(t('cmpUsdBoth', {a: ua > 0 ? '$' + nf(ua, 2) : '—', b: ub > 0 ? '$' + nf(ub, 2) : '—'})) + '</span>' +
        '<b class="pr ' + (pricePct === null ? 'flat' : (same ? 'same' : pctCls(pricePct))) + '">' +
          (pricePct === null ? '—' : (same ? esc(t('cmpNoDiff')) : esc(t('cmpPriceDiff', {p: fmtPct(pricePct)})))) + '</b>' +
        '<em>' + (fxPct === null ? '' : esc(t('cmpFxOnly', {p: nf(Math.abs(fxPct), 2)}))) + '</em>' +
      '</div>';
  });
  $('cmpRows').innerHTML = html;
  $('cmpItemLbl').textContent = t('cmpItem');
  $('cmpVs').textContent = t('cmpVs');
  $('cmpNote').textContent = t('cmpNote2');

  var ga = cmpVal(a.c, 'k24'), gb = cmpVal(b.c, 'k24');
  if (ga > 0 && gb > 0 && ra && rb){
    var ua = ga / ra, ub = gb / rb;
    var pct = (ub - ua) / ua * 100;
    var same = Math.abs(pct) < 0.5;
    var fx = Math.abs((gb - ga) / ga * 100);
    $('cmpVerdict').innerHTML =
      '<div class="vb ' + (same ? 'same' : 'diff') + '">' +
        (same ? esc(t('cmpSame')) : esc(t('cmpReal', {b: nm(pct > 0 ? b : a), p: nf(Math.abs(pct), 2)}))) + '</div>' +
      '<div class="vx">' + esc(t('cmpVerdictTxt', {
        ua: nf(ua, 2), ub: nf(ub, 2), a: nm(a), b: nm(b), fx: nf(fx, 2),
        ra: fmtRate(ra), ca: a.cur, rb: fmtRate(rb), cb: b.cur
      })) + '</div>';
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
  sel.value = keep ? prev : ('k' + mainK(c));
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
function karatChips(c){
  return c.k.join('/');
}
function buildCountryList(q){
  var qq = (q || '').trim().toLowerCase();
  var html = '', shown = 0;
  var curSel = state.pickFor === 'main' ? state.cc : (state.pickFor === 'A' ? (state.cmpA || state.cc) : (state.cmpB || 'SA'));
  REGIONS.forEach(function(rg){
    var rows = '', n = 0;
    COUNTRIES.forEach(function(c){
      if (c.rg !== rg.k) return;
      var hay = (c.ar + ' ' + c.en + ' ' + c.cur + ' ' + c.c + ' ' + CUR[c.cur].ar + ' ' + CUR[c.cur].en).toLowerCase();
      if (qq && hay.indexOf(qq) < 0) return;
      var on = curSel === c.c;
      n++;
      rows += '<button class="crow2' + (on ? ' on' : '') + '" data-cc="' + c.c + '">' +
        '<span class="flag">' + flagOf(c) + '</span>' +
        '<span class="n"><b>' + esc(nm(c)) + '</b><small><bdi dir="ltr">' + esc(state.lang === 'ar' ? c.en : c.ar) + ' · ' + c.cur +
        ' · ' + esc(karatChips(c)) + '</bdi></small></span>' +
        '<span class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></span></button>';
    });
    if (!n) return;
    shown += n;
    html += '<div class="reg-h"><span>' + esc(state.lang === 'ar' ? rg.ar : rg.en) + '</span><em>' +
      (state.lang === 'ar' ? (loc(n) + ' بلد') : (n + ' countries')) + '</em></div>' + rows;
  });
  if (!shown){
    var hit = null;
    CURKEYS.forEach(function(k){ if (!hit && k.toLowerCase() === qq) hit = k; });
    html = hit
      ? '<div class="no-res">' + esc(curName(hit)) + ' (' + hit + ') — ' + esc(t('curNoCountry')) + '</div>'
      : '<div class="no-res">' + esc(t('noRes')) + '</div>';
  }
  $('cList').innerHTML = html;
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
  state.chartKey = 'k' + mainK(CMAP[cc]);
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
  txt += '\n' + t('shareUpdated') + ': ' + dtFull(Date.now()) + (c.tz ? ' (' + c.tz + ')' : '');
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
  tabLblHome:'tabHome', tabLblCalc:'tabCalc', tabLblMore:'tabMore',
  zkTitle:'zkTitle', zkWeightLbl:'zkWeight', zkKaratLbl:'zkKarat',
  zkValueLbl:'zkValue', zkOutLbl:'zkZakat',
  dailyTitle:'dailyTitle', dailyTimeLbl:'dailyTime',
  premTitle:'premTitle', premShopLbl:'premShop',
  kasrTitle:'kasrTitle', kasrWeightLbl:'kasrWeight', kasrKaratLbl:'kasrKarat', kasrValLbl:'kasrVal',
  shabkaTitle:'shabkaTitle', shabkaKaratLbl:'shabkaKarat', shabkaGramsLbl:'shabkaGrams',
  shabkaMkLbl:'shabkaMk', shabkaTotalLbl:'shabkaTotal', shabkaBudgetLbl:'shabkaBudget', shabkaGramsOutLbl:'shabkaGramsOut',
  unitsTitle:'unitsTitle', unitsValueLbl:'unitsValue',
  daysTitle:'daysTitle'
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
  document.title = state.lang === 'ar'
    ? ('أسعار الدهب والفضة في العالم — ' + an(COUNTRIES.length) + ' بلد')
    : ('Gold and silver prices worldwide — ' + COUNTRIES.length + ' countries');
  setTheme(state.theme, false);
  fillCurSelects();
  renderZk();
  renderDaily();
  renderPrem();
  renderKasr();
  renderShabka();
  renderUnits();
  renderDays();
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
  renderZk();
  renderKasr();
  renderShabka();
  renderUnits();
  renderDays();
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
  return FLAG_OK ? flagOfCode(c.c) : '<span class="fcode">' + c.c + '</span>';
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
  ['home','calc','more'].forEach(function(k){
    var el = $('tab-' + k);
    if (el) el.hidden = (k !== tb);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(b){
    b.classList.toggle('on', b.getAttribute('data-tab') === tb);
  });
  window.scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
  if (tb === 'more') renderCharts();
}

/* ================= fair / expensive-or-cheap (30-day average) ================= */
function fairStat(){
  var c = CMAP[state.cc], key = 'k' + mainK(c);
  var pts = series(state.cc, key, 30);
  var curV = valOf(liveSnap(), state.cc, key);
  if (pts.length < 6 || !(curV > 0)) return {cls:'na', txt: t('fairNoData'), pct:null};
  var sum = 0; pts.forEach(function(p){ sum += p.v; });
  var avg = sum / pts.length;
  if (!(avg > 0)) return {cls:'na', txt: t('fairNoData'), pct:null};
  var d = (curV - avg) / avg * 100;
  if (Math.abs(d) < 0.5) return {cls:'flat', txt: t('fairSame', {n: loc(pts.length)}), pct: d};
  return {cls: d > 0 ? 'up' : 'down',
    txt: t(d > 0 ? 'fairAbove' : 'fairBelow', {p: nf(Math.abs(d), 1), n: loc(pts.length)}), pct: d};
}
function renderFair(){
  var el = $('fairBox'); if (!el) return;
  var f = fairStat();
  el.hidden = false;
  el.className = 'fair ' + f.cls;
  el.textContent = (f.cls === 'na' ? '' : t('fairTag') + ': ') + f.txt;
}

/* ================= zakat ================= */
var ZK_RATE = 2.5, NISAB_G21 = 85, NISAB_PURE = NISAB_G21 * 21 / 24;
function nisabFor(k){ return NISAB_PURE * 24 / k; }
function zkKarats(){
  var c = CMAP[state.cc], out = [];
  c.k.concat([24,22,21,18,14,9]).forEach(function(k){ if (out.indexOf(k) < 0) out.push(k); });
  out.sort(function(a,b){ return b - a; });
  return out;
}
function saveZk(){
  var w = parseFloat($('zkWeight').value);
  state.zk = {w: (isFinite(w) && w > 0) ? w : 0, k: +$('zkKarat').value || 0};
  lsSet(LS.zk, JSON.stringify(state.zk));
}
function renderZk(){
  var c = CMAP[state.cc], cur = c.cur, sel = $('zkKarat');
  if (!sel || !$('zkWeight')) return;
  var prev = +sel.value, list = zkKarats(), opts = '';
  list.forEach(function(k){ opts += '<option value="' + k + '">' + esc(karatLabel(k)) + '</option>'; });
  sel.innerHTML = opts;
  var want = (prev && list.indexOf(prev) >= 0) ? prev : ((state.zk.k && list.indexOf(state.zk.k) >= 0) ? state.zk.k : mainK(c));
  sel.value = String(want);
  var k = +sel.value, w = parseFloat($('zkWeight').value);
  if (!(state.x > 0) || !state.r){
    $('zkUnit').textContent = t('gram');
    $('zkChip').textContent = state.lang === 'ar' ? '٢.٥٪' : '2.5%';
    $('zkFormula').textContent = t('zkFormula', {g: nf(nisabFor(k), 2), k: loc(k)});
    $('zkValue').textContent = '—'; $('zkOut').textContent = '—'; $('zkHint').textContent = '';
    return;
  }
  var per = valOf(liveSnap(), state.cc, 'k' + k);
  var need = nisabFor(k);
  $('zkUnit').textContent = t('gram');
  $('zkChip').textContent = state.lang === 'ar' ? '٢.٥٪' : '2.5%';
  $('zkFormula').textContent = t('zkFormula', {g: nf(need, 2), k: loc(k)});
  if (!(w > 0) || !per){
    $('zkValue').textContent = '—';
    $('zkOut').textContent = '—';
    $('zkHint').textContent = '';
    return;
  }
  var value = w * per;
  $('zkValue').textContent = fmtPrice(value, cur) + ' ' + cur;
  if (w < need){
    $('zkOut').textContent = '0 ' + cur;
    $('zkHint').textContent = t('zkUnder', {g: nf(need - w, 2), k: loc(k)});
  } else {
    $('zkOut').textContent = fmtPrice(value * ZK_RATE / 100, cur) + ' ' + cur;
    $('zkHint').textContent = t('zkOver', {g: nf(need, 2), k: loc(k)});
  }
}

/* ================= daily notification ================= */
function dailyLoad(){
  var d = lsJSON(LS.daily, null), out = {on:false, time:'10:00', lastDay:''};
  if (d && typeof d === 'object'){
    out.on = !!d.on;
    if (/^\d{2}:\d{2}$/.test(String(d.time))) out.time = d.time;
    out.lastDay = d.lastDay || '';
  }
  return out;
}
function dailySave(){ lsSet(LS.daily, JSON.stringify(state.daily)); }
function postDaily(){
  try{
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(function(reg){
      if (reg.active) reg.active.postMessage({type:'gp-daily', payload: state.daily});
      if (state.daily.on && reg.periodicSync && reg.periodicSync.register){
        try{ reg.periodicSync.register('gp-daily', {minInterval: 3*3600*1000}).catch(function(){}); }catch(e){}
      }
    }).catch(function(){});
  }catch(e){}
}
function renderDaily(){
  if (!state.daily) return;
  var on = !!state.daily.on, chip = $('dailyChip'), btn = $('dailyBtn'), hint = $('dailyHint');
  if (!chip) return;
  chip.textContent = on ? t('dailyOn') : t('dailyOff');
  chip.style.color = on ? 'var(--up)' : '';
  btn.textContent = on ? t('dailyDisable') : t('dailyEnable');
  var tEl = $('dailyTime');
  if (tEl && document.activeElement !== tEl) tEl.value = state.daily.time;
  hint.textContent = t('dailyHint');
}
function dailyNotify(body){
  var title = t('dailyNotifTitle');
  try{
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller){
      navigator.serviceWorker.controller.postMessage({type:'gp-notify', title:title,
        opts:{body:body, icon:'icon.svg', badge:'icon.svg', tag:'gp-daily', data:{url:'./'}}});
      return true;
    }
    if ('Notification' in window && Notification.permission === 'granted'){
      new Notification(title, {body:body, icon:'icon.svg'});
      return true;
    }
  }catch(e){}
  return false;
}
function dailyBody(){
  var c = CMAP[state.cc], cur = c.cur;
  var v = valOf(liveSnap(), state.cc, 'k' + mainK(c));
  var parts = [];
  if (v > 0) parts.push(karatLabel(mainK(c)) + ' ' + fmtPrice(v, cur) + ' ' + cur);
  if (state.x > 0) parts.push(t('goldOunce') + ' $' + nf(state.x, 2));
  return parts.join(' · ') || t('loading');
}
function checkDaily(){
  var d = state.daily;
  if (!d || !d.on) return;
  var now = new Date();
  var today = now.getFullYear() + '-' + ('0' + (now.getMonth()+1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  if (d.lastDay === today) return;
  var mins = now.getHours() * 60 + now.getMinutes();
  var want = parseInt(d.time.slice(0,2), 10) * 60 + parseInt(d.time.slice(3,5), 10);
  if (mins < want || mins - want > 90) return;
  if (dailyNotify(dailyBody())){ d.lastDay = today; dailySave(); }
}
function dailyToggle(){
  if (state.daily.on){
    state.daily.on = false; dailySave(); renderDaily(); postDaily();
    toast(t('dailyOffMsg'));
    return;
  }
  var tv = ($('dailyTime').value || '10:00');
  if (!/^\d{2}:\d{2}$/.test(tv)){ toast(t('dailyBadTime')); return; }
  state.daily.time = tv; state.daily.on = true; state.daily.lastDay = '';
  dailySave(); renderDaily(); postDaily();
  if (!('Notification' in window) || Notification.permission === 'denied') toast(t('dailyNeedPerm'));
  else if (Notification.permission !== 'granted') askPerm();
  toast(t('dailySent', {t: tv}));
}

/* ================= shop price vs world metal ================= */
function metalGram(k){
  var c = CMAP[state.cc], r = rt(liveSnap(), c.cur);
  if (!r || !(state.x > 0)) return null;
  return state.x / OZ * (k / 24) * r;
}
function renderPrem(){
  var c = CMAP[state.cc], cur = c.cur, k = mainK(c);
  if (!$('premBox')) return;
  var m = metalGram(k);
  $('premCur').textContent = cur;
  var shop = parseFloat($('premShop').value);
  if (!m || !(shop > 0)){
    $('premChip').textContent = m ? fmtPrice(m, cur) + ' ' + cur : '—';
    $('premHint').textContent = m
      ? t('premEmpty') + ' · ' + t('premDiff', {m: fmtPrice(m, cur), s: '—', c: cur})
      : t('premEmpty');
    return;
  }
  var d = (shop - m) / m * 100;
  $('premChip').textContent = fmtPct(d);
  $('premChip').style.color = d > 0 ? 'var(--down)' : (d < 0 ? 'var(--up)' : '');
  $('premHint').textContent = t('premDiff', {m: fmtPrice(m, cur), s: fmtPrice(shop, cur), c: cur}) + ' · ' +
    (Math.abs(d) < 0.5 ? t('premSame') : t(d > 0 ? 'premAbove' : 'premBelow', {p: nf(Math.abs(d), 1)}));
}

/* ================= scrap (kasr) ================= */
function karatList(c){
  var out = [];
  c.k.concat([24,22,21,18,14,9]).forEach(function(k){ if (out.indexOf(k) < 0) out.push(k); });
  out.sort(function(a,b){ return b - a; });
  return out;
}
function fillKaratSel(sel, want){
  if (!sel) return 0;
  var list = karatList(CMAP[state.cc]), opts = '';
  list.forEach(function(k){ opts += '<option value="' + k + '">' + esc(karatLabel(k)) + '</option>'; });
  sel.innerHTML = opts;
  var v = (want && list.indexOf(+want) >= 0) ? +want : mainK(CMAP[state.cc]);
  sel.value = String(v);
  return v;
}
function renderKasr(){
  var c = CMAP[state.cc], cur = c.cur;
  if (!$('kasrKarat')) return;
  var k = fillKaratSel($('kasrKarat'), state.kasr.k || $('kasrKarat').value);
  var w = parseFloat($('kasrWeight').value);
  $('kasrHint').textContent = t('kasrHint');
  var per = valOf(liveSnap(), state.cc, 'k' + k);
  if (!(w > 0) || !per){ $('kasrVal').textContent = '—'; $('kasrChip').textContent = '—'; return; }
  var v = w * per;
  $('kasrVal').textContent = fmtPrice(v, cur) + ' ' + cur;
  $('kasrChip').textContent = karatLabel(k);
}

/* ================= bridal set (shabka) ================= */
function renderShabka(){
  var c = CMAP[state.cc], cur = c.cur;
  if (!$('shabkaKarat')) return;
  var k = fillKaratSel($('shabkaKarat'), state.shabka.k || $('shabkaKarat').value);
  var g = parseFloat($('shabkaGrams').value);
  var mk = parseFloat($('shabkaMk').value);
  var bud = parseFloat($('shabkaBudget').value);
  if (!isFinite(mk) || mk < 0) mk = 0;
  var per = valOf(liveSnap(), state.cc, 'k' + k);
  var unit = per ? per * (1 + mk / 100) : null;
  $('shabkaCur').textContent = cur;
  $('shabkaChip').textContent = karatLabel(k);
  $('shabkaHint').textContent = t('shabkaHint');
  if (!(g > 0) || !unit){ $('shabkaTotal').textContent = '—'; }
  else $('shabkaTotal').textContent = fmtPrice(g * unit, cur) + ' ' + cur;
  if (!(bud > 0) || !unit){ $('shabkaGramsOut').textContent = '—'; }
  else $('shabkaGramsOut').textContent = nf(bud / unit, 2) + ' ' + t('gram');
}

/* ================= weight units ================= */
var UNITS_W = [
  {k:'g', g:1, ar:'جرام', en:'gram'},
  {k:'tola', g:11.6638, ar:'تولة', en:'tola'},
  {k:'oz', g:31.1035, ar:'أونصة', en:'ounce'},
  {k:'qirat', g:0.2, ar:'قيراط وزن', en:'qirat (weight)'},
  {k:'kg', g:1000, ar:'كيلو', en:'kilo'}
];
function unitName(u){ return state.lang === 'ar' ? u.ar : u.en; }
function renderUnits(){
  var sel = $('unitsFrom');
  if (!sel) return;
  var prev = sel.value, opts = '';
  UNITS_W.forEach(function(u){ opts += '<option value="' + u.k + '">' + esc(unitName(u)) + '</option>'; });
  sel.innerHTML = opts;
  sel.value = (prev && UNITS_W.some(function(u){ return u.k === prev; })) ? prev : (state.units.from || 'g');
  var from = sel.value;
  var fu = UNITS_W.filter(function(u){ return u.k === from; })[0] || UNITS_W[0];
  var v = parseFloat($('unitsValue').value);
  var html = '';
  if (v > 0){
    var grams = v * fu.g;
    UNITS_W.forEach(function(u){
      if (u.k === from) return;
      html += '<div class="urow"><b>' + esc(unitName(u)) + '</b><span class="num" dir="ltr">' + nf(grams / u.g, 4) + '</span></div>';
    });
    html += '<div class="urow total"><b>' + (state.lang === 'ar' ? 'الوزن بالجرام' : 'Weight in grams') + '</b><span class="num" dir="ltr">' + nf(grams, 4) + '</span></div>';
  }
  $('unitsOut').innerHTML = html;
  $('unitsChip').textContent = from === 'g' ? (state.lang === 'ar' ? 'من الجرام' : 'from gram') : unitName(fu);
  $('unitsHint').textContent = t('unitsHint');
}

/* ================= last 10 days table ================= */
function renderDays(){
  var box = $('daysTable');
  if (!box) return;
  var c = CMAP[state.cc], cur = c.cur, k = mainK(c);
  var pts = series(state.cc, 'k' + k, 10);
  $('daysChip').textContent = karatLabel(k);
  $('daysHint').textContent = t('daysHint', {k: loc(k)});
  var days = [], map = {};
  pts.forEach(function(p){
    var d = new Date(p.t);
    var key = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    if (!map[key]){ map[key] = {key: key, last: p.v, n: 0}; days.push(key); }
    map[key].last = p.v;
    map[key].n++;
  });
  days.sort();
  if (days.length < 2){
    box.innerHTML = '<div class="empty">' + esc(t('daysNoData')) + '</div>';
    return;
  }
  var html = '<div class="dtab-h"><span>' + esc(t('daysDate')) + '</span><span>' + esc(t('daysPrice')) + '</span><span>' + esc(t('daysChange')) + '</span></div>';
  for (var i = days.length - 1; i >= 0; i--){
    var d = map[days[i]];
    var prev = i > 0 ? map[days[i-1]].last : null;
    var ch = (prev && prev > 0) ? (d.last - prev) / prev * 100 : null;
    var dt = days[i].slice(8, 10) + '/' + days[i].slice(5, 7);
    html += '<div class="dtab-r"><span class="num">' + dt + '</span>' +
      '<span class="num">' + fmtPrice(d.last, cur) + ' ' + esc(cur) + '</span>' +
      '<span class="d ' + (ch === null ? 'flat' : pctCls(ch)) + '">' + (ch === null ? '—' : fmtPct(ch)) + '</span></div>';
  }
  box.innerHTML = html;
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
  var mk0 = parseInt(lsGet(LS.maink, '0'), 10);
  state.mainK = (isFinite(mk0) && mk0 > 0) ? mk0 : 0;
  state.cmpA = state.cc;
  state.cmpB = (state.cc === 'SA' ? 'AE' : 'SA');
  var b = lsGet(LS.base, '');
  state.base = (b && CUR[b]) ? b : CMAP[state.cc].cur;
  state.chartKey = 'k' + mainK(CMAP[state.cc]);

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
  state.daily = dailyLoad();
  var zk = lsJSON(LS.zk, null);
  if (zk && isFinite(zk.w) && zk.w > 0) $('zkWeight').value = zk.w;
  if (zk && isFinite(zk.k) && zk.k > 0) state.zk.k = zk.k;
  renderZk(); renderDaily(); postDaily();
  var pr = lsJSON(LS.prem, null); if (pr && isFinite(pr.v) && pr.v > 0) $('premShop').value = pr.v;
  var ks = lsJSON(LS.kasr, null);
  if (ks){ if (isFinite(ks.w) && ks.w > 0) $('kasrWeight').value = ks.w; if (isFinite(ks.k)) state.kasr.k = ks.k; }
  var sb = lsJSON(LS.shabka, null);
  if (sb){
    if (isFinite(sb.g) && sb.g > 0) $('shabkaGrams').value = sb.g;
    if (isFinite(sb.mk)) $('shabkaMk').value = sb.mk;
    if (isFinite(sb.b) && sb.b > 0) $('shabkaBudget').value = sb.b;
    if (isFinite(sb.k)) state.shabka.k = sb.k;
  }
  var un = lsJSON(LS.units, null);
  if (un){ if (isFinite(un.v) && un.v > 0) $('unitsValue').value = un.v; if (un.from) state.units.from = un.from; }
  renderPrem(); renderKasr(); renderShabka(); renderUnits(); renderDays();
  renderAll(false);
  renderPerm();
  if (state.lastOk){
    $('last').innerHTML = (state.lang === 'ar' ? 'بيانات محفوظة من ' : 'Saved data from ') + '<b>' + tLocal(state.lastOk) + '</b> · ' +
      (state.lang === 'ar' ? 'بيتم التحديث…' : 'refreshing…');
  }

  $('pickBtn').addEventListener('click', function(){ openSheet('main'); });
  $('karatTiles').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('.ktile') : null;
    if (!b) return;
    var k = +b.getAttribute('data-k');
    if (!k) return;
    state.mainK = k; lsSet(LS.maink, String(k));
    state.chartKey = 'k' + k;
    renderHome(); renderAlerts(); renderCalc();
  });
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
  $('zkWeight').addEventListener('input', function(){ renderZk(); saveZk(); });
  $('zkKarat').addEventListener('change', function(){ renderZk(); saveZk(); });
  $('premShop').addEventListener('input', function(){
    var v = parseFloat(this.value); state.prem = (isFinite(v) && v > 0) ? v : 0;
    lsSet(LS.prem, JSON.stringify({v: state.prem})); renderPrem();
  });
  $('kasrWeight').addEventListener('input', function(){
    state.kasr.w = parseFloat(this.value) || 0; lsSet(LS.kasr, JSON.stringify(state.kasr)); renderKasr();
  });
  $('kasrKarat').addEventListener('change', function(){
    state.kasr.k = +this.value || 0; lsSet(LS.kasr, JSON.stringify(state.kasr)); renderKasr();
  });
  ['shabkaGrams','shabkaMk','shabkaBudget'].forEach(function(id){
    $(id).addEventListener('input', function(){
      state.shabka.g = parseFloat($('shabkaGrams').value) || 0;
      state.shabka.mk = parseFloat($('shabkaMk').value) || 0;
      state.shabka.b = parseFloat($('shabkaBudget').value) || 0;
      lsSet(LS.shabka, JSON.stringify(state.shabka)); renderShabka();
    });
  });
  $('shabkaKarat').addEventListener('change', function(){
    state.shabka.k = +this.value || 0; lsSet(LS.shabka, JSON.stringify(state.shabka)); renderShabka();
  });
  $('unitsValue').addEventListener('input', function(){
    state.units.v = parseFloat(this.value) || 0; lsSet(LS.units, JSON.stringify(state.units)); renderUnits();
  });
  $('unitsFrom').addEventListener('change', function(){
    state.units.from = this.value; lsSet(LS.units, JSON.stringify(state.units)); renderUnits();
  });
  $('dailyBtn').addEventListener('click', dailyToggle);
  $('dailyTime').addEventListener('change', function(){
    state.daily.time = this.value || '10:00'; dailySave(); postDaily(); renderDaily();
  });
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
  setInterval(checkDaily, 60000);
  setTimeout(checkDaily, 5000);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) refresh(); });
  setInterval(function(){ if (state.tab === 'more') renderCharts(); }, 60000);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();

(function(){
'use strict';

/* ================= constants ================= */
var OZ = 31.1034768;
var GOLD_URL = 'https://api.gold-api.com/price/XAU';
var SILVER_URL = 'https://api.gold-api.com/price/XAG';
var FX_URL = 'https://open.er-api.com/v6/latest/USD';
var FX_BACKUP = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';
var K_COUNTRY = 'gp_country_v2', K_BASE = 'gp_base_v2', K_LAST = 'gp_last_v2', K_HIST = 'gp_hist_v2';
var H_STEP = 10*60*1000, H_KEEP = 31*24*3600*1000, H_MAX = 4200;

var CUR = {
  USD:{ar:'دولار أمريكي',d:2}, EGP:{ar:'جنيه مصري',d:0}, SAR:{ar:'ريال سعودي',d:2},
  AED:{ar:'درهم إماراتي',d:2}, KWD:{ar:'دينار كويتي',d:3}, QAR:{ar:'ريال قطري',d:2},
  BHD:{ar:'دينار بحريني',d:3}, OMR:{ar:'ريال عماني',d:3}, JOD:{ar:'دينار أردني',d:3},
  LBP:{ar:'ليرة لبنانية',d:0}, LYD:{ar:'دينار ليبي',d:2}, TND:{ar:'دينار تونسي',d:3},
  DZD:{ar:'دينار جزائري',d:0}, MAD:{ar:'درهم مغربي',d:2}, SDG:{ar:'جنيه سوداني',d:0},
  IQD:{ar:'دينار عراقي',d:0}, TRY:{ar:'ليرة تركية',d:2}, GBP:{ar:'جنيه إسترليني',d:2},
  EUR:{ar:'يورو',d:2}, CAD:{ar:'دولار كندي',d:2}, AUD:{ar:'دولار أسترالي',d:2},
  INR:{ar:'روبية هندية',d:0}, PKR:{ar:'روبية باكستانية',d:0}, IDR:{ar:'روبية إندونيسية',d:0},
  MYR:{ar:'رينغيت ماليزي',d:2}, NGN:{ar:'نيرة نيجيرية',d:0}, ZAR:{ar:'راند جنوب أفريقي',d:2}
};
var CURKEYS = Object.keys(CUR);
var RIDX = {}; CURKEYS.forEach(function(c,i){ RIDX[c] = i; });

/* karat sets: gulf/egypt 24-21-18, europe/america 24-18-14, asia/africa 24-22-18 */
var K_GULF = [24,21,18], K_EU = [24,18,14], K_ASIA = [24,22,18];

var COUNTRIES = [
  {c:'EG',ar:'مصر',en:'Egypt',cur:'EGP',flag:'🇪🇬',k:K_GULF,mk:21,tz:'Africa/Cairo',
   units:[{ar:'جنيه دهب',g:8,k:21},{ar:'نصف جنيه',g:4,k:21},{ar:'ربع جنيه',g:2,k:21}]},
  {c:'SA',ar:'السعودية',en:'Saudi Arabia',cur:'SAR',flag:'🇸🇦',k:K_GULF,mk:21,tz:'Asia/Riyadh'},
  {c:'AE',ar:'الإمارات',en:'UAE',cur:'AED',flag:'🇦🇪',k:K_GULF,mk:21,tz:'Asia/Dubai'},
  {c:'KW',ar:'الكويت',en:'Kuwait',cur:'KWD',flag:'🇰🇼',k:K_GULF,mk:21,tz:'Asia/Kuwait'},
  {c:'QA',ar:'قطر',en:'Qatar',cur:'QAR',flag:'🇶🇦',k:K_GULF,mk:21,tz:'Asia/Qatar'},
  {c:'BH',ar:'البحرين',en:'Bahrain',cur:'BHD',flag:'🇧🇭',k:K_GULF,mk:21,tz:'Asia/Bahrain'},
  {c:'OM',ar:'عمان',en:'Oman',cur:'OMR',flag:'🇴🇲',k:K_GULF,mk:21,tz:'Asia/Muscat'},
  {c:'JO',ar:'الأردن',en:'Jordan',cur:'JOD',flag:'🇯🇴',k:K_GULF,mk:21,tz:'Asia/Amman'},
  {c:'LB',ar:'لبنان',en:'Lebanon',cur:'LBP',flag:'🇱🇧',k:K_GULF,mk:21,tz:'Asia/Beirut',
   units:[{ar:'ليرة ذهبية',g:8,k:21}]},
  {c:'LY',ar:'ليبيا',en:'Libya',cur:'LYD',flag:'🇱🇾',k:K_GULF,mk:21,tz:'Africa/Tripoli'},
  {c:'TN',ar:'تونس',en:'Tunisia',cur:'TND',flag:'🇹🇳',k:K_GULF,mk:21,tz:'Africa/Tunis'},
  {c:'DZ',ar:'الجزائر',en:'Algeria',cur:'DZD',flag:'🇩🇿',k:K_GULF,mk:21,tz:'Africa/Algiers'},
  {c:'MA',ar:'المغرب',en:'Morocco',cur:'MAD',flag:'🇲🇦',k:K_GULF,mk:21,tz:'Africa/Casablanca'},
  {c:'SD',ar:'السودان',en:'Sudan',cur:'SDG',flag:'🇸🇩',k:K_GULF,mk:21,tz:'Africa/Khartoum',
   units:[{ar:'جنيه دهب',g:8,k:21}]},
  {c:'IQ',ar:'العراق',en:'Iraq',cur:'IQD',flag:'🇮🇶',k:K_GULF,mk:21,tz:'Asia/Baghdad'},
  {c:'TR',ar:'تركيا',en:'Turkey',cur:'TRY',flag:'🇹🇷',k:K_ASIA,mk:22,tz:'Europe/Istanbul',
   units:[{ar:'ربع ليرة',g:1.75,k:22},{ar:'ليرة كاملة',g:7.216,k:22}]},
  {c:'US',ar:'أمريكا',en:'United States',cur:'USD',flag:'🇺🇸',k:K_EU,mk:18,tz:'America/New_York',
   units:[{ar:'إيجل أونصة',oz:1},{ar:'نصف إيجل',oz:.5}]},
  {c:'GB',ar:'بريطانيا',en:'United Kingdom',cur:'GBP',flag:'🇬🇧',k:K_EU,mk:18,tz:'Europe/London',
   units:[{ar:'سوفرين',g:7.322,k:22},{ar:'نصف سوفرين',g:3.661,k:22}]},
  {c:'DE',ar:'ألمانيا',en:'Germany',cur:'EUR',flag:'🇩🇪',k:K_EU,mk:18,tz:'Europe/Berlin'},
  {c:'FR',ar:'فرنسا',en:'France',cur:'EUR',flag:'🇫🇷',k:K_EU,mk:18,tz:'Europe/Paris'},
  {c:'IT',ar:'إيطاليا',en:'Italy',cur:'EUR',flag:'🇮🇹',k:K_EU,mk:18,tz:'Europe/Rome'},
  {c:'ES',ar:'إسبانيا',en:'Spain',cur:'EUR',flag:'🇪🇸',k:K_EU,mk:18,tz:'Europe/Madrid'},
  {c:'CA',ar:'كندا',en:'Canada',cur:'CAD',flag:'🇨🇦',k:K_EU,mk:18,tz:'America/Toronto',
   units:[{ar:'مابل ليف أونصة',oz:1}]},
  {c:'AU',ar:'أستراليا',en:'Australia',cur:'AUD',flag:'🇦🇺',k:K_EU,mk:18,tz:'Australia/Sydney',
   units:[{ar:'ناجت أونصة',oz:1}]},
  {c:'IN',ar:'الهند',en:'India',cur:'INR',flag:'🇮🇳',k:K_ASIA,mk:22,tz:'Asia/Kolkata',
   units:[{ar:'تولة',g:11.6638,k:22},{ar:'سوفرين',g:7.322,k:22}]},
  {c:'PK',ar:'باكستان',en:'Pakistan',cur:'PKR',flag:'🇵🇰',k:K_ASIA,mk:22,tz:'Asia/Karachi',
   units:[{ar:'تولة',g:11.6638,k:22}]},
  {c:'ID',ar:'إندونيسيا',en:'Indonesia',cur:'IDR',flag:'🇮🇩',k:K_ASIA,mk:22,tz:'Asia/Jakarta',
   units:[{ar:'دينار ذهب',g:4.25,k:22}]},
  {c:'MY',ar:'ماليزيا',en:'Malaysia',cur:'MYR',flag:'🇲🇾',k:K_ASIA,mk:22,tz:'Asia/Kuala_Lumpur',
   units:[{ar:'دينار ذهب',g:4.25,k:22}]},
  {c:'NG',ar:'نيجيريا',en:'Nigeria',cur:'NGN',flag:'🇳🇬',k:K_ASIA,mk:22,tz:'Africa/Lagos'},
  {c:'ZA',ar:'جنوب أفريقيا',en:'South Africa',cur:'ZAR',flag:'🇿🇦',k:K_ASIA,mk:22,tz:'Africa/Johannesburg',
   units:[{ar:'كروجراند',oz:1}]}
];
var CMAP = {}; COUNTRIES.forEach(function(c){ CMAP[c.c] = c; });
var TZMAP = {}; COUNTRIES.forEach(function(c){ TZMAP[c.tz] = c.c; });
var LANGMAP = {EG:'EG',SA:'SA',AE:'AE',KW:'KW',QA:'QA',BH:'BH',OM:'OM',JO:'JO',LB:'LB',LY:'LY',
  TN:'TN',DZ:'DZ',MA:'MA',SD:'SD',IQ:'IQ',TR:'TR',US:'US',GB:'GB',DE:'DE',FR:'FR',IT:'IT',ES:'ES',
  CA:'CA',AU:'AU',IN:'IN',PK:'PK',ID:'ID',MY:'MY',NG:'NG',ZA:'ZA'};

/* ================= state ================= */
var state = {
  cc:'EG', base:'EGP', tab:'home', range:7, chartKey:null,
  x:null, xAt:0, s:null, sAt:0, r:null, fxAt:0,
  goldSrc:'', fxSrc:'', live:false, lastOk:0, loading:false,
  pickFor:'main', prev:null, hist:[], installEvt:null, flash:false
};

/* ================= helpers ================= */
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/[&<>"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }
function an(n){ return String(n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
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
  if (Math.abs(p) < 0.005) return 'ثابت';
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
function ago(ms){
  var s = Math.round((Date.now()-ms)/1000);
  if (s < 5) return 'الآن';
  if (s < 60) return 'قبل ' + an(s) + ' ثانية';
  var m = Math.round(s/60);
  if (m < 60) return 'قبل ' + an(m) + ' دقيقة';
  var h = Math.round(m/60);
  if (h < 24) return 'قبل ' + an(h) + ' ساعة';
  return 'قبل ' + an(Math.round(h/24)) + ' يوم';
}
function utcTime(ms){
  try{ return new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'}).format(new Date(ms)); }
  catch(e){ return '—'; }
}
function reduced(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
function getJSON(url, ms){
  var ctl = new AbortController();
  var t = setTimeout(function(){ ctl.abort(); }, ms || 12000);
  return fetch(url, {cache:'no-store', signal:ctl.signal}).then(function(r){
    clearTimeout(t);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }, function(e){ clearTimeout(t); throw e; });
}

/* ================= math ================= */
/* snapshots: {t, x: gold usd/oz, s: silver usd/oz, r: rates array (local per USD)} */
function rt(s, cur){ var i = RIDX[cur]; return i === undefined ? null : s.r[i]; }
function unitVal(s, cur, u){
  var r = rt(s, cur); if (!r) return null;
  if (u.oz) return s.x * u.oz * r;
  return s.x / OZ * u.g * (u.k/24) * r;
}
function valOf(s, cc, key){
  var c = CMAP[cc]; if (!c) return null;
  if (key === 'oz'){ var r = rt(s, c.cur); return r ? s.x * r : null; }
  if (key === 'ag'){ var r2 = rt(s, c.cur); return r2 && s.s ? s.s / OZ * r2 : null; }
  if (key === 'agoz'){ var r3 = rt(s, c.cur); return r3 && s.s ? s.s * r3 : null; }
  if (key.charAt(0) === 'k'){ var k = +key.slice(1); var r4 = rt(s, c.cur); return r4 ? s.x / OZ * (k/24) * r4 : null; }
  if (key.charAt(0) === 'u'){ var u = (c.units || [])[+key.slice(1)]; return u ? unitVal(s, c.cur, u) : null; }
  return null;
}
function liveSnap(){ return {t: Date.now(), x: state.x, s: state.s, r: state.r}; }

function itemsOf(cc){
  var c = CMAP[cc], out = [];
  c.k.forEach(function(k){ out.push({key:'k'+k, label:'عيار ' + an(k), sub:'جرام · ' + an(k) + ' قيراط'}); });
  out.push({key:'oz', label:'أونصة الذهب', sub:'٣١.١٠٣٥ جرام عيار ٢٤'});
  (c.units || []).forEach(function(u,i){
    out.push({key:'u'+i, label:u.ar, sub: u.oz ? an(u.oz) + ' أونصة ذهب خالص' : an(u.g) + ' جرام عيار ' + an(u.k)});
  });
  return out;
}
function allItemsOf(cc){
  var out = itemsOf(cc);
  out.push({key:'ag', label:'فضة ٩٩٩', sub:'جرام'});
  return out;
}

/* ================= history ================= */
function loadHist(){
  try{
    var h = JSON.parse(localStorage.getItem(K_HIST) || '[]');
    if (!Array.isArray(h)) return [];
    return h.filter(function(p){ return p && p.t && isFinite(p.x) && Array.isArray(p.r); });
  }catch(e){ return []; }
}
function saveHist(){
  try{ localStorage.setItem(K_HIST, JSON.stringify(state.hist)); }catch(e){}
}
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
function loadGold(){
  return Promise.all([
    getJSON(GOLD_URL).then(function(j){
      var p = j && (j.price || j.price_usd);
      if (!(p > 0)) throw new Error('bad gold payload');
      state.x = +p;
      var at = j.updatedAt ? Date.parse(j.updatedAt) : Date.now();
      state.xAt = isFinite(at) ? at : Date.now();
      state.goldSrc = 'api.gold-api.com';
    }),
    getJSON(SILVER_URL).then(function(j){
      var p = j && (j.price || j.price_usd);
      if (!(p > 0)) throw new Error('bad silver payload');
      state.s = +p;
      var at = j.updatedAt ? Date.parse(j.updatedAt) : Date.now();
      state.sAt = isFinite(at) ? at : Date.now();
    }).catch(function(){ /* silver is optional */ })
  ]);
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
      state.fxSrc = 'currency-api (احتياطي)';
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
  $('last').innerHTML = 'آخر تحديث <b>' + tLocal(state.lastOk) + '</b> · ' + ago(state.lastOk);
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
  $('hdrSub').textContent = c.ar + ' · ' + CUR[cur].ar;
  $('cpFlag').innerHTML = flagOf(c);
  $('cpName').textContent = c.ar;
  $('cpCur').textContent = CUR[cur].ar + ' · ' + cur;
  $('heroTitle').textContent = 'الدهب في ' + c.ar;

  var mainItem = null;
  itemsOf(state.cc).forEach(function(it){ if (it.key === mainKey) mainItem = it; });
  $('heroK').textContent = mainItem ? mainItem.label : 'عيار ' + an(c.mk);
  var v = valOf(snap, state.cc, mainKey);
  var heroEl = $('heroV');
  setHeroText(heroEl, v, cur);
  paintFlash(heroEl, mainKey, v);
  $('heroU').textContent = CUR[cur].ar + ' / جرام';
  var dl = deltaFor(mainKey, v);
  var hd = $('heroD');
  hd.textContent = dl.txt;
  hd.className = 'hero-d d ' + dl.cls;
  $('heroSp').innerHTML = sparkSVG(state.cc, mainKey, 92, 46);

  var unitTxt = c.units && c.units.length ? '' : '';
  $('heroNote').innerHTML = 'الأونصة <bdi>' + nf(state.x, 2) + ' دولار</bdi> · الدولار = <bdi>' +
    fmtRate(rt(snap, cur)) + ' ' + esc(CUR[cur].ar) + '</bdi> · المصدر <bdi>' + utcTime(state.xAt) + ' UTC</bdi>';

  /* rows: other karats + ounce + coins */
  var html = '';
  itemsOf(state.cc).forEach(function(it){
    if (it.key === mainKey) return;
    var val = valOf(snap, state.cc, it.key);
    var d = deltaFor(it.key, val);
    html += '<div class="row"><div class="lb"><b>' + esc(it.label) + '</b><small>' + esc(it.sub) + '</small></div>' +
      '<div class="rv"><span class="v num">' + fmtPrice(val, cur) + '</span><span class="d ' + d.cls + '">' + d.txt + '</span></div>' +
      '<div class="sp">' + sparkSVG(state.cc, it.key, 54, 24) + '</div></div>';
  });
  /* ounce in USD for reference */
  html += '<div class="row"><div class="lb"><b>الأونصة بالدولار</b><small>المرجع العالمي</small></div>' +
    '<div class="rv"><span class="v num">$' + nf(state.x, 2) + '</span><span class="d flat"></span></div>' +
    '<div class="sp">' + sparkSVG('US', 'oz', 54, 24) + '</div></div>';
  $('priceList').innerHTML = html;

  /* silver */
  var ag = valOf(snap, state.cc, 'ag');
  var agoz = valOf(snap, state.cc, 'agoz');
  var dAg = deltaFor('ag', ag);
  $('silverList').innerHTML =
    '<div class="row"><div class="lb"><b>فضة ٩٩٩ — جرام</b><small>' + esc(CUR[cur].ar) + ' / جرام</small></div>' +
      '<div class="rv"><span class="v num">' + fmtPrice(ag, cur) + '</span><span class="d ' + dAg.cls + '">' + dAg.txt + '</span></div>' +
      '<div class="sp">' + sparkSVG(state.cc, 'ag', 54, 24) + '</div></div>' +
    '<div class="row"><div class="lb"><b>أونصة الفضة</b><small>' + esc(CUR[cur].ar) + ' / أونصة</small></div>' +
      '<div class="rv"><span class="v num">' + fmtPrice(agoz, cur) + '</span><span class="d flat"></span></div>' +
      '<div class="sp">' + sparkSVG(state.cc, 'agoz', 54, 24) + '</div></div>';

  /* source chips */
  $('srcGold').textContent = state.goldSrc + ' · ' + utcTime(state.xAt) + ' UTC';
  $('srcRow').textContent = state.fxSrc + ' · ' + tLocal(state.fxAt);
  $('srcAg').textContent = state.s ? 'api.gold-api.com · ' + utcTime(state.sAt) + ' UTC' : 'غير متاح';
  $('srcCmp').textContent = state.fxSrc;
  $('srcCalc').textContent = state.goldSrc;
  $('srcFx').textContent = state.fxSrc + ' · ' + tLocal(state.fxAt);

  /* footer */
  $('fGold').innerHTML = '<bdi>' + esc(state.goldSrc) + '</bdi> — <bdi>$' + nf(state.x, 2) +
    '</bdi> للأونصة · وقت المصدر <bdi>' + utcTime(state.xAt) + ' UTC</bdi>';
  $('fSilver').innerHTML = state.s ? '<bdi>api.gold-api.com</bdi> — <bdi>$' + nf(state.s, 2) +
    '</bdi> للأونصة · وقت المصدر <bdi>' + utcTime(state.sAt) + ' UTC</bdi>' : 'المصدر مش راجع الفضة دلوقتي';
  var egp = rt(snap, 'EGP');
  $('fFx').innerHTML = '<bdi>' + esc(state.fxSrc) + '</bdi> — الدولار = <bdi>' + fmtRate(egp) +
    ' جنيه</bdi> · <bdi>1 ' + cur + ' = ' + fmtRate(1/rt(snap, cur)) + ' دولار</bdi><br>وقت المصدر <bdi>' +
    tLocal(state.fxAt) + '</bdi> بتوقيت جهازك · <bdi>' + utcTime(state.fxAt) + ' UTC</bdi>';
  $('fFormula').innerHTML =
    'جرام ٢٤ = (سعر الأونصة ÷ <bdi>31.1034768</bdi>) × سعر الصرف<br>' +
    'عيار ٢١ = جرام ٢٤ × <bdi>0.875</bdi> · عيار ٢٢ = × <bdi>0.9167</bdi> · عيار ١٨ = × <bdi>0.75</bdi> · عيار ١٤ = × <bdi>0.5833</bdi><br>' +
    'جنيه الدهب ٨ جرام عيار ٢١ · التولة <bdi>11.6638</bdi> جرام · الأونصة <bdi>31.1035</bdi> جرام';
}

/* ================= refresh ================= */
function refresh(){
  if (state.loading) return;
  state.loading = true;
  var prevSnap = (state.x > 0 && state.r) ? liveSnap() : null;
  $('refresh').classList.add('busy');
  var gErr = null, fErr = null;
  loadGold().catch(function(e){ gErr = e; })
    .then(function(){ return loadFx().catch(function(e){ fErr = e; }); })
    .then(function(){
      var cached = null;
      try{ cached = JSON.parse(localStorage.getItem(K_LAST) || 'null'); }catch(e){}
      if (cached && cached.x > 0 && Array.isArray(cached.r)){
        if (gErr && !(state.x > 0)){
          state.x = cached.x; state.xAt = cached.xAt; state.goldSrc = 'محفوظ من gold-api.com';
          if (cached.s > 0){ state.s = cached.s; state.sAt = cached.sAt; }
        }
        if (fErr && !state.r){ state.r = cached.r; state.fxAt = cached.fxAt; state.fxSrc = cached.fxSrc || 'محفوظ'; }
      }
      state.live = !gErr && !fErr;
      state.prev = prevSnap;
      if (state.x > 0 && state.r) renderAll(!!prevSnap);
      var msgs = [];
      if (gErr) msgs.push('<b>تعذر تحديث سعر الدهب</b>' + (state.x > 0 ? ' — المعروض آخر قراءة محفوظة من ' + tLocal(state.xAt) : ''));
      if (fErr) msgs.push('<b>تعذر تحديث أسعار الصرف</b>' + (state.r ? ' — المعروض آخر قراءة محفوظة من ' + tLocal(state.fxAt) : ''));
      if (!navigator.onLine) msgs.push('<b>الجهاز مش متصل بالإنترنت</b> — بتشوف آخر قراءة محفوظة.');
      banner(msgs.length ? msgs.join('<br>') : '');
      if (!gErr && !fErr && state.x > 0 && state.r){
        state.lastOk = Date.now();
        pushSnap();
        try{
          localStorage.setItem(K_LAST, JSON.stringify({x:state.x, xAt:state.xAt, s:state.s, sAt:state.sAt,
            r:state.r, fxAt:state.fxAt, goldSrc:state.goldSrc, fxSrc:state.fxSrc}));
        }catch(e){}
        statusLine();
      }
      $('refresh').classList.remove('busy');
      state.loading = false;
    });
}

/* ================= chart ================= */
function chartSVG(pts, cur){
  var W = 340, H = 178, L = 46, R = 8, T = 16, B = 26;
  var iw = W-L-R, ih = H-T-B;
  var min = Infinity, max = -Infinity;
  pts.forEach(function(p){ if (p.v < min) min = p.v; if (p.v > max) max = p.v; });
  if (min === max){ min = min*0.999; max = max*1.001; }
  var rng = max - min;
  var xy = pts.map(function(p,i){
    return [ L + i*iw/(pts.length-1), T + ih - ((p.v-min)/rng)*ih ];
  });
  var d = xy.map(function(p,i){ return (i?'L':'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  var area = d + ' L ' + (L+iw).toFixed(1) + ' ' + (T+ih) + ' L ' + L + ' ' + (T+ih) + ' Z';
  var up = pts[pts.length-1].v >= pts[0].v;
  var col = up ? '#39d98a' : '#ff6b60';
  var g = '';
  for (var i = 0; i <= 3; i++){
    var y = T + ih*i/3;
    g += '<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (L+iw) + '" y2="' + y.toFixed(1) +
      '" stroke="rgba(255,255,255,.07)" stroke-width="1"/>';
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
  var lab = '<text x="3" y="' + (T-5) + '" fill="#8b867c" font-size="9.5"' + TXT + '>' + short(max) + '</text>' +
            '<text x="3" y="' + (T+ih/2+3) + '" fill="#7f7a70" font-size="9.5"' + TXT + '>' + short((max+min)/2) + '</text>' +
            '<text x="3" y="' + (T+ih+3) + '" fill="#8b867c" font-size="9.5"' + TXT + '>' + short(min) + '</text>';
  var xl = '<text x="' + L + '" y="' + (H-6) + '" fill="#7f7a70" font-size="9"' + TXT + '>' + tDate(pts[0].t) + '</text>' +
           '<text x="' + (L+iw) + '" y="' + (H-6) + '" fill="#7f7a70" font-size="9" text-anchor="end"' + TXT + '>' +
           tDate(pts[pts.length-1].t) + '</text>';
  var dot = '<circle cx="' + xy[xy.length-1][0].toFixed(1) + '" cy="' + xy[xy.length-1][1].toFixed(1) +
    '" r="3.2" fill="' + col + '" stroke="#0c0c10" stroke-width="1.4"/>';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="رسم بياني للسعر">' +
    '<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="' + col + '" stop-opacity=".34"/>' +
    '<stop offset="100%" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>' +
    g + '<path d="' + area + '" fill="url(#ag)"/>' +
    '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    dot + lab + xl + '</svg>';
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
  $('chartSub').textContent = label + ' · ' + CUR[cur].ar;
  $('chartRangeChip').textContent = state.range === 7 ? 'آخر ٧ أيام' : 'آخر ٣٠ يوم';

  if (pts.length < 2){
    $('chartBox').innerHTML = '<div class="empty">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 16.5l5-5.5 4 3.5 8-9"/><path d="M3.5 20.5h17"/></svg>' +
      '<div>لسه مفيش قراءات كفاية في المدة دي.<br>الرسم بيتبني من قراءات التطبيق المحفوظة على جهازك، وبيتراكم كل ما تفتحه.</div></div>';
    $('chartHint').textContent = 'عدد القراءات المحفوظة: ' + an(series(state.cc, state.chartKey, 30).length);
  } else {
    $('chartBox').innerHTML = chartSVG(pts, cur);
    var days = Math.round((pts[pts.length-1].t - pts[0].t) / 864e5 * 10) / 10;
    $('chartHint').innerHTML = 'عدد القراءات: <bdi>' + an(pts.length) + '</bdi> · المدة المغطاة: <bdi>' + an(days) +
      '</bdi> يوم · آخر قراءة <bdi>' + tLocal(pts[pts.length-1].t) + '</bdi>';
  }
}

/* ================= comparison ================= */
function cmpVal(cc, key){ return valOf(liveSnap(), cc, key); }
function renderCmp(){
  var a = CMAP[state.cmpA || state.cc], b = CMAP[state.cmpB || 'SA'];
  $('cmpAFlag').innerHTML = flagOf(a); $('cmpAName').textContent = a.ar;
  $('cmpBFlag').innerHTML = flagOf(b); $('cmpBName').textContent = b.ar;
  $('cmpAHead').textContent = a.ar + ' (' + a.cur + ')';
  $('cmpBHead').textContent = b.ar + ' (' + b.cur + ')';
  var snap = liveSnap(), ra = rt(snap, a.cur), rb = rt(snap, b.cur);
  var rows = [
    {k:'عيار ٢٤ جرام', key:'k24'},
    {k:'عيار ٢١ جرام', key:'k21'},
    {k:'عيار ١٨ جرام', key:'k18'},
    {k:'أونصة الذهب', key:'oz'},
    {k:'فضة ٩٩٩ جرام', key:'ag'}
  ];
  var html = '';
  rows.forEach(function(r){
    var va = cmpVal(a.c, r.key), vb = cmpVal(b.c, r.key);
    var localPct = (va > 0 && vb > 0) ? (vb - va) / va * 100 : null;
    var ua = (va > 0 && ra) ? va / ra : null;
    var ub = (vb > 0 && rb) ? vb / rb : null;
    var usdPct = (ua > 0 && ub > 0) ? (ub - ua) / ua * 100 : null;
    html += '<div class="crow"><span class="k">' + r.k + '</span>' +
      '<span class="a">' + fmtPrice(va, a.cur) + '</span>' +
      '<span class="b">' + fmtPrice(vb, b.cur) + '</span></div>' +
      '<div class="crow-sub">الفرق محليًا <b class="d ' + pctCls(localPct) + '">' +
      (localPct === null ? '—' : fmtPct(localPct)) + '</b> · بالدولار <b class="d ' +
      pctCls(usdPct) + '">' + (usdPct === null ? '—' : fmtPct(usdPct)) + '</b></div>';
  });
  $('cmpRows').innerHTML = html;

  var ga = cmpVal(a.c, 'k24'), gb = cmpVal(b.c, 'k24');
  if (ga > 0 && gb > 0 && ra && rb){
    var d = (gb - ga) / ga * 100;
    $('cmpVerdict').innerHTML = 'سعر المعدن واحد في البلدين: الجرام عيار ٢٤ = <b>' + nf(ga / ra, 2) +
      ' دولار</b> في ' + a.ar + '، و <b>' + nf(gb / rb, 2) + ' دولار</b> في ' + b.ar + '. ' +
      'الفرق اللي فوق (<b>' + nf(Math.abs(d), 2) + '%</b> أعلى في ' + (d > 0 ? b.ar : a.ar) + ') هو فرق عملة: ' +
      'الدولار = <b>' + fmtRate(ra) + ' ' + a.cur + '</b> = <b>' + fmtRate(rb) + ' ' + b.cur + '</b>.';
  } else {
    $('cmpVerdict').textContent = 'مفيش سعر متاح للمقارنة دلوقتي.';
  }
}

/* ================= currencies ================= */
function fillCurSelects(){
  var opts = '';
  CURKEYS.forEach(function(k){ opts += '<option value="' + k + '">' + esc(CUR[k].ar) + ' (' + k + ')</option>'; });
  $('cvFrom').innerHTML = opts;
  $('cvTo').innerHTML = opts;
  $('cvFrom').value = state.base;
  $('cvTo').value = 'USD';
  var bs = '<select id="baseSel" class="chip" style="font-family:inherit;cursor:pointer">';
  CURKEYS.forEach(function(k){ bs += '<option value="' + k + '">' + esc(CUR[k].ar) + ' (' + k + ')</option>'; });
  bs += '</select>';
  $('baseBtn').outerHTML = bs;
  $('baseSel').value = state.base;
  $('baseSel').addEventListener('change', function(){
    state.base = this.value;
    try{ localStorage.setItem(K_BASE, state.base); }catch(e){}
    renderCur();
  });
}
function renderCur(){
  var snap = liveSnap(), base = state.base;
  var rb = rt(snap, base);
  $('baseName').textContent = CUR[base].ar;
  var html = '';
  CURKEYS.forEach(function(k){
    if (k === base) return;
    var r = rt(snap, k);
    var v = (r && rb) ? rb / r : null;  /* 1 unit of k in base */
    html += '<div class="cur-row"><span class="badge">' + k + '</span>' +
      '<div class="n"><b>' + esc(CUR[k].ar) + '</b><small>' + k + ' · 1 ' + base + ' = ' + fmtRate(v ? 1/v : null) + ' ' + k + '</small></div>' +
      '<span class="val num">' + fmtRate(v) + '</span></div>';
  });
  $('curList').innerHTML = html;
  convCalc();
}
function convCalc(){
  var snap = liveSnap();
  var amt = parseFloat($('cvAmt').value);
  var f = $('cvFrom').value, t = $('cvTo').value;
  var rf = rt(snap, f), rtt = rt(snap, t);
  var out = (isFinite(amt) && rf && rtt) ? amt / rf * rtt : null;
  $('cvOut').value = out === null ? '—' : nf(out, out >= 1000 ? 0 : (out >= 10 ? 2 : 4));
  $('cvHint').innerHTML = (rf && rtt) ?
    '1 ' + f + ' = <bdi>' + fmtRate(rtt/rf) + '</bdi> ' + t + ' · 1 ' + t + ' = <bdi>' + fmtRate(rf/rtt) + '</bdi> ' + f +
    ' · سعر الصرف الرسمي من ' + esc(state.fxSrc) : 'سعر الصرف لسه ما وصلش.';
}

/* ================= calculator ================= */
function calcUnits(){
  var c = CMAP[state.cc], out = [];
  c.k.forEach(function(k){ out.push({key:'k'+k, label:'جرام عيار ' + an(k)}); });
  (c.units || []).forEach(function(u,i){ out.push({key:'u'+i, label:u.ar}); });
  out.push({key:'oz', label:'أونصة'});
  out.push({key:'b1', label:'سبيكة ١ جرام'});
  out.push({key:'b5', label:'سبيكة ٥ جرام'});
  out.push({key:'b10', label:'سبيكة ١٠ جرام'});
  out.push({key:'b20', label:'سبيكة ٢٠ جرام'});
  out.push({key:'b50', label:'سبيكة ٥٠ جرام'});
  out.push({key:'b100', label:'سبيكة ١٠٠ جرام'});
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
  $('calcCountry').textContent = c.ar;
  $('cCurLbl').textContent = CUR[cur].ar;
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
  $('cBackK').textContent = 'يقابلها (' + selTxt + ')';
  $('cBack').textContent = back === null ? '—' : nf(back, back >= 100 ? 1 : 3) + (key.charAt(0) === 'k' ? ' جم' : '');
}

/* ================= country sheet ================= */
function buildCountryList(q){
  var qq = (q || '').trim().toLowerCase();
  var html = '';
  COUNTRIES.forEach(function(c){
    var hay = (c.ar + ' ' + c.en + ' ' + c.cur + ' ' + c.c + ' ' + CUR[c.cur].ar).toLowerCase();
    if (qq && hay.indexOf(qq) < 0) return;
    var on = (state.pickFor === 'main' ? state.cc : (state.pickFor === 'A' ? (state.cmpA || state.cc) : (state.cmpB || 'SA'))) === c.c;
    html += '<button class="crow2' + (on ? ' on' : '') + '" data-cc="' + c.c + '">' +
      '<span class="flag">' + flagOf(c) + '</span>' +
      '<span class="n"><b>' + esc(c.ar) + '</b><small>' + esc(c.en) + ' · ' + c.cur + '</small></span>' +
      '<span class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></span></button>';
  });
  $('cList').innerHTML = html || '<div class="no-res">مفيش بلد بالاسم ده</div>';
}
function openSheet(which){
  state.pickFor = which;
  $('sheetTitle').textContent = which === 'main' ? 'اختار البلد' : (which === 'A' ? 'البلد الأول' : 'البلد التاني');
  $('searchIn').value = '';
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
  try{ localStorage.setItem(K_COUNTRY, cc); }catch(e){}
  var home = $('tab-home');
  home.classList.remove('swap'); void home.offsetWidth; home.classList.add('swap');
  renderAll(false);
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
  renderCharts();
  renderCmp();
  renderCur();
  renderCalc();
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
  var saved = null;
  try{ saved = localStorage.getItem(K_COUNTRY); }catch(e){}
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

function switchTab(t){
  state.tab = t;
  ['home','charts','cmp','cur','calc'].forEach(function(k){
    var el = $('tab-' + k);
    if (el) el.hidden = (k !== t);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(b){
    b.classList.toggle('on', b.getAttribute('data-tab') === t);
  });
  window.scrollTo({top:0, behavior: reduced() ? 'auto' : 'smooth'});
}

/* ================= init ================= */
function init(){
  state.hist = loadHist();
  state.cc = detectCountry();
  state.cmpA = state.cc;
  state.cmpB = (state.cc === 'SA' ? 'AE' : 'SA');
  try{
    var b = localStorage.getItem(K_BASE);
    if (b && CUR[b]) state.base = b; else state.base = CMAP[state.cc].cur;
  }catch(e){ state.base = CMAP[state.cc].cur; }
  state.chartKey = 'k' + CMAP[state.cc].mk;

  /* instant paint from the last saved reading */
  try{
    var c0 = JSON.parse(localStorage.getItem(K_LAST) || 'null');
    if (c0 && c0.x > 0 && Array.isArray(c0.r)){
      state.x = c0.x; state.xAt = c0.xAt; state.s = c0.s; state.sAt = c0.sAt;
      state.r = c0.r; state.fxAt = c0.fxAt;
      state.goldSrc = c0.goldSrc || 'gold-api.com';
      state.fxSrc = c0.fxSrc || 'open.er-api.com';
      state.lastOk = c0.xAt || 0;
    }
  }catch(e){}

  fillCurSelects();
  renderAll(false);
  if (state.lastOk){
    $('last').innerHTML = 'بيانات محفوظة من <b>' + tLocal(state.lastOk) + '</b> · بيتم التحديث…';
  }

  /* events */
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
  ['cvAmt'].forEach(function(id){ $(id).addEventListener('input', convCalc); });
  $('cvFrom').addEventListener('change', convCalc);
  $('cvTo').addEventListener('change', convCalc);
  $('cvSwap').addEventListener('click', function(){
    var f = $('cvFrom').value, t = $('cvTo').value;
    $('cvFrom').value = t; $('cvTo').value = f;
    convCalc();
  });
  ['cWeight','cAmount'].forEach(function(id){ $(id).addEventListener('input', calcRun); });
  $('cUnit').addEventListener('change', calcRun);
  $('quickW').addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var w = b.getAttribute('data-w');
    $('cUnit').value = 'k24';
    $('cWeight').value = w;
    calcRun();
  });

  window.addEventListener('online', function(){ banner(''); refresh(); });
  window.addEventListener('offline', function(){
    banner('<b>الجهاز مش متصل بالإنترنت</b> — بتشوف آخر قراءة محفوظة' + (state.xAt ? ' من ' + tLocal(state.xAt) : '') + '.');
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
  setInterval(function(){ if (!document.hidden) refresh(); }, 60000);
  setInterval(statusLine, 15000);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) refresh(); });
  setInterval(function(){ if (state.tab === 'charts') renderCharts(); }, 60000);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();

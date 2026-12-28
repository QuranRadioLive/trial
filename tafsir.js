/* tafsir.js — التفسير الميسر داخل صفحة المصحف (نسخة تجربة على /trial/ فقط)
   المصدر: «التفسير الميسر» الصادر عن مجمع الملك فهد لطباعة المصحف الشريف،
   والنص مأخوذ من مشروع تنزيل (tanzil.net) كما هو حرفيًا بدون أي تعديل.
   إحداثيات الآيات على الصفحة من طبقة quran.ws (CC BY 4.0). */
(function () {
  'use strict';
  var DIR = '/trial/';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
  var TX = null, CO = null, PG = null, pTx = null, pCo = null, pPg = null, cur = null;

  function $(id) { return document.getElementById(id); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function jget(u) { return fetch(u, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); }); }
  function texts() { if (TX) return Promise.resolve(TX); if (!pTx) pTx = jget(DIR + 'tafsir-muyassar.json').then(function (d) { TX = d; return d; }, function (e) { pTx = null; throw e; }); return pTx; }
  function coords() { if (CO) return Promise.resolve(CO); if (!pCo) pCo = jget(DIR + 'tafsir-coords.json').then(function (d) { CO = d; return d; }, function (e) { pCo = null; throw e; }); return pCo; }
  function pages() { if (PG) return Promise.resolve(PG); if (!pPg) pPg = jget('/quran/pages.json').then(function (d) { PG = d.p; return PG; }, function (e) { pPg = null; throw e; }); return pPg; }

  function build() {
    if ($('tfSheet')) return;
    var mq = $('mq'); if (!mq) return;
    var s = document.createElement('div');
    s.id = 'tfSheet'; s.className = 'tf'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'التفسير الميسر');
    s.innerHTML = '<div class="tfh"><b id="tfT"></b><button id="tfX" class="tfx" type="button" aria-label="إغلاق التفسير">✕</button></div>'
      + '<div class="tfb" id="tfB"></div>'
      + '<div class="tfs">التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف · عبر مشروع تنزيل <a href="https://tanzil.net" target="_blank" rel="noopener">tanzil.net</a></div>';
    mq.appendChild(s);
    $('tfX').addEventListener('click', function (e) { e.stopPropagation(); close(); });
    var hl = document.createElement('div'); hl.id = 'tfHl'; hl.setAttribute('aria-hidden', 'true');
    var box = $('mqBox'); if (box) box.appendChild(hl);
  }

  function close() {
    var s = $('tfSheet'); if (s) s.classList.remove('on');
    hl(null);
    var on = document.querySelectorAll('#mqTxt .ayt.on');
    for (var i = 0; i < on.length; i++) on[i].classList.remove('on');
    cur = null;
  }

  function hl(rects) {
    var h = $('tfHl'); if (!h) return;
    h.innerHTML = '';
    if (!rects) return;
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i], d = document.createElement('i');
      d.style.left = (r[0] * 100) + '%'; d.style.top = (r[1] * 100) + '%';
      d.style.width = ((r[2] - r[0]) * 100) + '%'; d.style.height = ((r[3] - r[1]) * 100) + '%';
      h.appendChild(d);
    }
  }

  function open(s, a, rects) {
    build();
    var sh = $('tfSheet'); if (!sh) return;
    cur = [s, a];
    sh.classList.add('on');
    $('tfT').textContent = 'سورة ' + (SURAHS[s - 1] || '') + ' · الآية ' + ar(a);
    $('tfB').innerHTML = '<div class="tfl">جارٍ تحميل التفسير…</div>';
    if (rects) hl(rects);
    texts().then(function (T) {
      if (!cur || cur[0] !== s || cur[1] !== a) return;
      var t = (T[s - 1] || [])[a - 1];
      if (!t) { $('tfB').innerHTML = '<div class="tfl">التفسير غير متاح لهذه الآية.</div>'; return; }
      $('tfB').innerHTML = '<p>' + esc(t) + '</p>';
      $('tfB').scrollTop = 0;
    }, function () {
      $('tfB').innerHTML = '<div class="tfl">تعذر تحميل التفسير — تأكد من الاتصال وجرّب تاني.</div>';
    });
  }

  function hit(page, fx, fy) {
    if (!CO) return null;
    var arr = CO[page]; if (!arr) return null;
    for (var i = 0; i < arr.length; i++) {
      var e = arr[i], rs = e[2];
      for (var j = 0; j < rs.length; j++) {
        var r = rs[j];
        if (fx >= r[0] && fx <= r[2] && fy >= r[1] && fy <= r[3]) return { s: e[0], a: e[1], rects: rs };
      }
    }
    return null;
  }

  function picker(p) {
    build();
    var sh = $('tfSheet'); if (!sh) return;
    sh.classList.add('on');
    $('tfT').textContent = 'صفحة ' + ar(p) + ' — اختر آية';
    $('tfB').innerHTML = '<div class="tfl">جارٍ التحميل…</div>';
    Promise.all([pages(), texts()]).then(function (r) {
      var pp = r[0], T = r[1];
      var st = pp[p - 1], nx = pp[p] || null, s = st[0], a = st[1], out = [];
      var stopS = nx ? nx[0] : 115, stopA = nx ? nx[1] : 1;
      while (!(s === stopS && a === stopA) && out.length < 40) {
        out.push([s, a]);
        if (a >= (T[s - 1] || []).length) { s++; a = 1; if (s > 114) break; } else a++;
      }
      var h = '<div class="tfc">';
      for (var i = 0; i < out.length; i++) {
        h += '<button type="button" class="tfb2" data-s="' + out[i][0] + '" data-a="' + out[i][1] + '">'
          + (out[i][0] !== st[0] ? esc(SURAHS[out[i][0] - 1]) + ' ' : '') + ar(out[i][1]) + '</button>';
      }
      h += '</div><div class="tfl">اضغط رقم الآية لعرض تفسيرها.</div>';
      $('tfB').innerHTML = h;
      var bs = $('tfB').querySelectorAll('.tfb2');
      for (var k = 0; k < bs.length; k++) {
        bs[k].addEventListener('click', function () { open(+this.dataset.s, +this.dataset.a); });
      }
    }, function () { $('tfB').innerHTML = '<div class="tfl">تعذر التحميل — تأكد من الاتصال.</div>'; });
  }

  function zoomed() {
    var im = $('mqImg'); if (!im) return false;
    var m = /scale\(([\d.]+)\)/.exec(im.style.transform || '');
    return m && +m[1] > 1.02;
  }

  function onStageTap(e) {
    var box = $('mqBox'), img = $('mqImg');
    if (!box || !img || zoomed()) return;
    var p = parseInt(img.dataset.p || '0', 10); if (!p) return;
    var r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
    var fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
    if (p <= 2) { picker(p); return; }
    coords().then(function () {
      var h = hit(p, fx, fy);
      if (h) open(h.s, h.a, h.rects); else close();
    }, function () { close(); });
  }

  function init() {
    build();
    var stg = $('mqStage');
    if (stg) stg.addEventListener('click', onStageTap);
    var txt = $('mqTxt');
    if (txt) txt.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== txt && !(t.classList && t.classList.contains('ayt'))) t = t.parentNode;
      if (!t || t === txt) return;
      var on = txt.querySelectorAll('.ayt.on');
      for (var i = 0; i < on.length; i++) on[i].classList.remove('on');
      t.classList.add('on');
      open(+t.dataset.s, +t.dataset.a);
    });
    ['mqPrev','mqNext','mqBack','mqNight','mqMark','mqTxtBtn','mqjGo'].forEach(function (id) {
      var b = $(id); if (b) b.addEventListener('click', close);
    });
    var mc = $('mqc');
    if (mc) mc.addEventListener('click', function () { coords().then(function () {}, function () {}); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

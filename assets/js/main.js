/* LUXE AUTO — interactions
   No dependencies. Everything degrades to working HTML if JS fails, except the
   booking form, which needs JS to build the WhatsApp handoff. */

(function () {
  'use strict';

  var CONFIG = {
    // Replace with the workshop's own WhatsApp number (international format, digits only).
    whatsapp: '201108932566',
    currency: 'SAR',
    openHour: 9,
    closeHour: 20,
    closedDays: [5], // 5 = Friday (Date.getDay())
    minLeadHours: 3
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var isRTL = document.documentElement.dir === 'rtl';
  var LANG = document.documentElement.lang || 'ar';

  /* ---------- header ---------- */
  var header = $('.header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-solid', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile nav ---------- */
  var burger = $('.burger');
  var nav = $('.nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-on', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('is-open');
        burger.classList.remove('is-on');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = $$('[data-reveal]');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -2% 0px', threshold: 0.05 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  // safety net: anything already inside the first screen reveals immediately
  setTimeout(function () {
    $$('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in');
    });
  }, 350);

  /* ---------- before / after ---------- */
  $$('.ba').forEach(function (ba) {
    var range = $('.ba__range', ba);
    if (!range) return;
    var set = function (v) { ba.style.setProperty('--pos', v + '%'); };
    set(range.value);
    range.addEventListener('input', function () { set(range.value); });
    // keyboard: arrows already work on the range input
    ba.addEventListener('pointerdown', function (ev) {
      if (ev.target === range) return;
      var r = ba.getBoundingClientRect();
      var pct = ((ev.clientX - r.left) / r.width) * 100;
      if (isRTL) pct = 100 - pct;
      pct = Math.max(2, Math.min(98, pct));
      range.value = pct;
      set(pct);
    });
  });

  /* ---------- gallery filters ---------- */
  var filters = $$('.filter');
  if (filters.length) {
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filters.forEach(function (b) { b.classList.remove('is-on'); });
        btn.classList.add('is-on');
        var f = btn.getAttribute('data-filter');
        $$('.gallery figure').forEach(function (fig) {
          var match = f === 'all' || fig.getAttribute('data-cat') === f;
          fig.hidden = !match;
        });
      });
    });
  }

  /* ---------- toast ---------- */
  var toastEl = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ---------- year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- booking form ---------- */
  var form = $('#booking-form');
  if (form) {
    var dateSel = $('#bk-date', form);
    var timeSel = $('#bk-time', form);
    var summary = $('#bk-summary', form);
    var refInput = $('#bk-ref', form);

    var arDays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var enDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var arMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function fmtDate(d) {
      var day = (LANG === 'ar' ? arDays : enDays)[d.getDay()];
      var mon = (LANG === 'ar' ? arMonths : enMonths)[d.getMonth()];
      return (LANG === 'ar')
        ? day + ' ' + d.getDate() + ' ' + mon
        : day + ' ' + d.getDate() + ' ' + mon;
    }
    function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

    // build the next 45 open days
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var added = 0;
    for (var i = 0; i < 70 && added < 45; i++) {
      var d = new Date(today.getTime() + i * 86400000);
      if (CONFIG.closedDays.indexOf(d.getDay()) !== -1) continue;
      var opt = document.createElement('option');
      opt.value = iso(d);
      opt.textContent = fmtDate(d);
      dateSel.appendChild(opt);
      added++;
    }

    function buildTimes() {
      timeSel.innerHTML = '';
      var chosen = dateSel.value ? new Date(dateSel.value + 'T00:00:00') : null;
      var now = new Date();
      var minTime = new Date(now.getTime() + CONFIG.minLeadHours * 3600000);
      var any = false;
      for (var h = CONFIG.openHour; h <= CONFIG.closeHour; h++) {
        if (chosen) {
          var slot = new Date(chosen.getTime());
          slot.setHours(h, 0, 0, 0);
          if (slot < minTime) continue;
        }
        var o = document.createElement('option');
        o.value = pad(h) + ':00';
        o.textContent = pad(h) + ':00';
        timeSel.appendChild(o);
        any = true;
      }
      if (!any) {
        var none = document.createElement('option');
        none.value = '';
        none.textContent = LANG === 'ar' ? 'لا مواعيد متاحة في هذا اليوم' : 'No slots left on this day';
        timeSel.appendChild(none);
      }
    }
    buildTimes();
    dateSel.addEventListener('change', function () { buildTimes(); render(); });

    function selectedServices() {
      return $$('input[name="services"]:checked', form).map(function (c) { return c.value; });
    }

    function newRef() {
      var s = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      var out = '';
      for (var k = 0; k < 4; k++) out += s.charAt(Math.floor(Math.random() * s.length));
      return 'LX-' + out;
    }
    if (refInput && !refInput.value) refInput.value = newRef();

    function render() {
      if (!summary) return;
      var rows = [];
      var add = function (label, val) {
        if (!val) return;
        rows.push('<dt>' + label + '</dt><dd>' + val + '</dd>');
      };
      add(LANG === 'ar' ? 'الخدمة' : 'Service', selectedServices().join('، '));
      add(LANG === 'ar' ? 'التاريخ' : 'Date', dateSel.value ? fmtDate(new Date(dateSel.value + 'T00:00:00')) : '');
      add(LANG === 'ar' ? 'الوقت' : 'Time', timeSel.value || '');
      summary.innerHTML = '<h3>' + (LANG === 'ar' ? 'ملخص الطلب' : 'Your request') + '</h3><dl>' +
        (rows.length ? rows.join('') : '<dt>' + (LANG === 'ar' ? 'اختر الخدمة والموعد' : 'Pick a service and a time') + '</dt><dd></dd>') + '</dl>';
    }
    form.addEventListener('change', render);
    render();

    function setError(id, msg) {
      var field = document.getElementById(id);
      if (!field) return;
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('field--error', !!msg);
      var err = wrap && $('.field__err', wrap);
      if (err && msg) err.textContent = msg;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('#bk-name', form).value.trim();
      var phone = $('#bk-phone', form).value.trim();
      var make = $('#bk-make', form).value.trim();
      var model = $('#bk-model', form).value.trim();
      var year = $('#bk-year', form).value.trim();
      var notes = $('#bk-notes', form).value.trim();
      var services = selectedServices();
      var ok = true;

      var msgs = {
        name: LANG === 'ar' ? 'اكتب اسمك الكامل' : 'Enter your full name',
        phone: LANG === 'ar' ? 'رقم جوال سعودي صحيح مثل 05XXXXXXXX' : 'Enter a valid mobile number, e.g. 05XXXXXXXX',
        car: LANG === 'ar' ? 'اكتب ماركة السيارة وموديلها' : 'Enter the car make and model',
        service: LANG === 'ar' ? 'اختر خدمة واحدة على الأقل' : 'Choose at least one service',
        time: LANG === 'ar' ? 'اختر الموعد' : 'Choose a time'
      };

      if (name.length < 3) { setError('bk-name', msgs.name); ok = false; } else setError('bk-name', '');
      if (!/^(?:\+?966|0)?5\d{8}$/.test(phone.replace(/[\s-]/g, ''))) { setError('bk-phone', msgs.phone); ok = false; } else setError('bk-phone', '');
      if (!make || !model) { setError('bk-make', msgs.car); ok = false; } else setError('bk-make', '');
      if (!services.length) { setError('bk-services', msgs.service); ok = false; } else setError('bk-services', '');
      if (!timeSel.value) { setError('bk-time', msgs.time); ok = false; } else setError('bk-time', '');

      if (!ok) {
        var firstErr = $('.field--error');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast(LANG === 'ar' ? 'راجع الحقول المحددة بالأحمر' : 'Check the highlighted fields');
        return;
      }

      var car = [make, model, year].filter(Boolean).join(' ');
      var lines = [];
      lines.push((LANG === 'ar' ? 'طلب حجز — ' : 'Booking request — ') + 'LUXE AUTO');
      lines.push((LANG === 'ar' ? 'رقم الطلب: ' : 'Ref: ') + refInput.value);
      lines.push('');
      lines.push((LANG === 'ar' ? 'الاسم: ' : 'Name: ') + name);
      lines.push((LANG === 'ar' ? 'الجوال: ' : 'Mobile: ') + phone);
      lines.push((LANG === 'ar' ? 'السيارة: ' : 'Car: ') + car);
      lines.push((LANG === 'ar' ? 'الخدمة: ' : 'Service: ') + services.join('، '));
      lines.push((LANG === 'ar' ? 'التاريخ: ' : 'Date: ') + fmtDate(new Date(dateSel.value + 'T00:00:00')));
      lines.push((LANG === 'ar' ? 'الوقت: ' : 'Time: ') + timeSel.value);
      if (notes) lines.push((LANG === 'ar' ? 'ملاحظات: ' : 'Notes: ') + notes);
      var text = lines.join('\n');

      var url = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
      window.open(url, '_blank', 'noopener');

      var done = $('#bk-done', form);
      if (done) {
        done.hidden = false;
        done.innerHTML = '<strong>' + (LANG === 'ar' ? 'تم تجهيز طلبك — رقم ' : 'Request ready — ref ') + refInput.value + '</strong>' +
          '<p>' + (LANG === 'ar'
            ? 'فاتح واتساب في تاب جديد، ابعت الرسالة وهنأكدلك الموعد. لو التاب مفتحش، انسخ الطلب وابعته بنفسك.'
            : 'WhatsApp opened in a new tab. Send the message and we will confirm your slot. If it did not open, copy the request and send it yourself.') + '</p>' +
          '<button type="button" class="btn btn--ghost" id="bk-copy">' + (LANG === 'ar' ? 'نسخ الطلب' : 'Copy request') + '</button>';
        done.scrollIntoView({ behavior: 'smooth', block: 'center' });
        $('#bk-copy').addEventListener('click', function () {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(function () {
              toast(LANG === 'ar' ? 'تم النسخ' : 'Copied');
            });
          }
        });
      }
    });
  }

  /* ---------- contact form (short) ---------- */
  var quick = $('#quick-wa');
  if (quick) {
    quick.addEventListener('click', function (ev) {
      ev.preventDefault();
      var msg = LANG === 'ar'
        ? 'السلام عليكم، عايز أستفسر عن خدمات LUXE AUTO.'
        : 'Hello, I would like to ask about LUXE AUTO services.';
      window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
})();

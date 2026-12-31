/* =============================================
   TADESSE WOLDETSADIK — Financial Trainer
   Main JavaScript
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ----- NAVBAR SCROLL ----- */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  /* ----- MOBILE MENU ----- */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(navLinks.classList.contains('open')));
    });
    navLinks.querySelectorAll('a').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));
  }

  /* ----- SCROLL REVEAL ----- */
  const revealEls = document.querySelectorAll(
    '.learn-card, .workshop-card, .testimonial-card, .offer-card, .value-item, .about-card-item, .topic-item'
  );
  if ('IntersectionObserver' in window && revealEls.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      obs.observe(el);
    });
  }

  /* ----- RESOURCES FILTER (resources.html) ----- */
  const filterBtns   = document.querySelectorAll('.filter-btn');
  const resourceCards = document.querySelectorAll('.resource-card');
  const emptyState    = document.getElementById('resourcesEmpty');

  if (filterBtns.length && resourceCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        let visibleCount = 0;
        resourceCards.forEach(card => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden', !match);
          if (match) visibleCount++;
        });

        if (emptyState) emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      });
    });
  }

  /* ----- CONTACT FORM VALIDATION (contact.html) ----- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      const checks = [
        { id: 'firstName', err: 'firstNameError', msg: 'Please enter your first name.' },
        { id: 'lastName',  err: 'lastNameError',  msg: 'Please enter your last name.' },
        { id: 'phone',     err: 'phoneError',     msg: 'Please enter your phone number.' },
        { id: 'email',     err: 'emailError',     msg: 'Please enter a valid email address.' },
        { id: 'subject',   err: 'subjectError',   msg: 'Please select a subject.' },
      ];
      checks.forEach(({ id, err, msg }) => {
        const el  = document.getElementById(id);
        const errEl = document.getElementById(err);
        if (!el || !errEl) return;
        let ok = el.value.trim() !== '';
        if (id === 'email' && ok) ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
        if (!ok) { el.classList.add('error'); errEl.textContent = msg; valid = false; }
        else      { el.classList.remove('error'); errEl.textContent = ''; }
      });
      if (valid) {
        // Submit to Netlify via hidden iframe
        const iframe = document.createElement('iframe');
        iframe.name = 'hidden-contact-iframe';
        iframe.style.display = 'none';
        document.body.appendChild(iframe);
        
        contactForm.target = 'hidden-contact-iframe';
        contactForm.action = '/pages/contact.html';
        contactForm.submit();
        
        // Show success after short delay
        setTimeout(() => {
          contactForm.reset();
          contactForm.removeAttribute('target');
          const s = document.getElementById('formSuccess');
          if (s) { s.classList.add('visible'); setTimeout(() => s.classList.remove('visible'), 6000); }
        }, 1000);
      }
    });
    contactForm.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => {
        el.classList.remove('error');
        const err = document.getElementById(el.id + 'Error');
        if (err) err.textContent = '';
      });
    });
  }

  /* ----- QR CODE (contact.html) ----- */
  const qrCanvas = document.getElementById('qrCanvas');
  if (qrCanvas) {
    const url = 'https://tadesse-woldetsadik.netlify.app';
    const urlLabel = document.getElementById('qrUrl');
    if (urlLabel) urlLabel.textContent = url;
    generateQR(qrCanvas, url, 160);

    const dlBtn = document.getElementById('downloadQR');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        const a = document.createElement('a');
        a.download = 'tadesse-woldetsadik-qr.png';
        a.href = qrCanvas.toDataURL('image/png');
        a.click();
      });
    }
  }

  /* ----- FINANCE BASICS MULTI-STEP FORM ----- */
  const f101Form = document.getElementById('finance101Form') || document.getElementById('finance-basicsForm');
  if (f101Form) {
    const pages      = f101Form.querySelectorAll('.f101-page');
    const steps      = f101Form.querySelectorAll('.progress-step');
    const fillBar    = document.getElementById('progressFill');
    let currentPage  = 1;
    const totalPages = 4;

    function showPage(n) {
      pages.forEach(p => p.classList.remove('active'));
      const target = document.getElementById('page' + n) || document.getElementById('pageSuccess');
      if (target) target.classList.add('active');

      steps.forEach((s, i) => {
        s.classList.remove('active', 'done');
        if (i + 1 < n)  s.classList.add('done');
        if (i + 1 === n) s.classList.add('active');
      });

      if (fillBar) fillBar.style.width = Math.min((n / totalPages) * 100, 100) + '%';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      currentPage = n;
    }

    /* Page 1 validation */
    function validatePage1() {
      let ok = true;
      const name  = document.getElementById('f101Name');
      const phone = document.getElementById('f101Phone');
      const email = document.getElementById('f101Email');
      const emp   = f101Form.querySelectorAll('input[name="employment"]:checked');

      if (!name || !name.value.trim()) {
        showErr('f101NameError', 'Please enter your name.');
        if (name) name.classList.add('error');
        ok = false;
      } else { clearErr('f101NameError'); if (name) name.classList.remove('error'); }

      if (!phone || !phone.value.trim()) {
        showErr('f101PhoneError', 'Please enter your phone number.');
        if (phone) phone.classList.add('error');
        ok = false;
      } else { clearErr('f101PhoneError'); if (phone) phone.classList.remove('error'); }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        showErr('f101EmailError', 'Please enter a valid email.');
        if (email) email.classList.add('error');
        ok = false;
      } else { clearErr('f101EmailError'); if (email) email.classList.remove('error'); }

      if (emp.length === 0) {
        showErr('f101EmpError', 'Please select your employment status.');
        ok = false;
      } else { clearErr('f101EmpError'); }

      return ok;
    }

    function showErr(id, msg) { const el = document.getElementById(id); if (el) el.textContent = msg; }
    function clearErr(id)     { const el = document.getElementById(id); if (el) el.textContent = ''; }

    /* Navigation buttons */
    const nextBtn1 = document.getElementById('nextBtn1');
    const backBtn2 = document.getElementById('backBtn2');
    const nextBtn2 = document.getElementById('nextBtn2');
    const backBtn3 = document.getElementById('backBtn3');
    const nextBtn3 = document.getElementById('nextBtn3');
    const backBtn4 = document.getElementById('backBtn4');

    if (nextBtn1) nextBtn1.addEventListener('click', () => { if (validatePage1()) showPage(2); });
    if (backBtn2) backBtn2.addEventListener('click', () => showPage(1));
    if (nextBtn2) nextBtn2.addEventListener('click', () => showPage(3));
    if (backBtn3) backBtn3.addEventListener('click', () => showPage(2));
    if (nextBtn3) nextBtn3.addEventListener('click', () => showPage(4));
    if (backBtn4) backBtn4.addEventListener('click', () => showPage(3));

    /* Show/hide referral list */
    const refYes = document.getElementById('refYes');
    const refGroup = document.getElementById('referralListGroup');
    if (refYes && refGroup) {
      f101Form.querySelectorAll('input[name="referrals"]').forEach(r => {
        r.addEventListener('change', () => {
          refGroup.style.display = refYes.checked ? 'block' : 'none';
        });
      });
    }

    /* Form submission — submit naturally to Netlify */
    f101Form.addEventListener('submit', e => {
      // Don't prevent default — let the form submit to Netlify naturally
      // But first show success page
      e.preventDefault();
      
      // Create a hidden iframe to submit the form without leaving the page
      const iframe = document.createElement('iframe');
      iframe.name = 'hidden-form-iframe';
      iframe.style.display = 'none';
      document.body.appendChild(iframe);
      
      f101Form.target = 'hidden-form-iframe';
      f101Form.action = '/pages/finance-basics.html';
      f101Form.submit();
      
      // Show success after short delay
      setTimeout(() => {
        showPage('Success');
        steps.forEach(s => s.classList.add('done'));
        if (fillBar) fillBar.style.width = '100%';
      }, 1000);
    });

    /* Clear errors on input */
    f101Form.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('change', () => el.classList.remove('error'));
    });
  }

});

/* =============================================
   QR CODE GENERATOR (pure canvas, no library)
   Encodes URL into a simple visual QR-like grid.
   For a real scannable QR code, replace with
   qrcode.js library or a server-side generator.
   ============================================= */
function generateQR(canvas, text, size) {
  /* Load qrcode.js from CDN at runtime */
  if (typeof QRCode !== 'undefined') {
    renderQR(canvas, text, size);
    return;
  }
  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
  script.onload = () => renderQR(canvas, text, size);
  script.onerror = () => drawFallbackQR(canvas, text, size);
  document.head.appendChild(script);
}

function renderQR(canvas, text, size) {
  /* qrcode.js uses a div, so create a temp one */
  const tmp = document.createElement('div');
  tmp.style.display = 'none';
  document.body.appendChild(tmp);
  try {
    new QRCode(tmp, {
      text:          text,
      width:         size,
      height:        size,
      colorDark:     '#1a7a4a',
      colorLight:    '#ffffff',
      correctLevel:  QRCode.CorrectLevel.M,
    });
    /* Copy the generated canvas/img onto our canvas */
    setTimeout(() => {
      const img = tmp.querySelector('img') || tmp.querySelector('canvas');
      if (!img) { drawFallbackQR(canvas, text, size); return; }
      canvas.width  = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const src = new Image();
      src.onload = () => ctx.drawImage(src, 0, 0, size, size);
      src.src    = img.src || img.toDataURL();
      document.body.removeChild(tmp);
    }, 200);
  } catch(e) {
    document.body.removeChild(tmp);
    drawFallbackQR(canvas, text, size);
  }
}

function drawFallbackQR(canvas, text, size) {
  /* Simple placeholder if CDN is unavailable */
  canvas.width  = size;
  canvas.height = size;
  const ctx  = canvas.getContext('2d');
  const cell = Math.floor(size / 21);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  /* Use text hash to seed a deterministic pattern */
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;

  ctx.fillStyle = '#1a7a4a';
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      const bit = (hash >>> ((r * 21 + c) % 32)) & 1;
      if (bit) ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
    }
  }
  /* Draw finder pattern corners */
  [[0,0],[0,14],[14,0]].forEach(([row, col]) => {
    ctx.fillStyle = '#1a7a4a';
    ctx.fillRect(col*cell, row*cell, 7*cell, 7*cell);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect((col+1)*cell, (row+1)*cell, 5*cell, 5*cell);
    ctx.fillStyle = '#1a7a4a';
    ctx.fillRect((col+2)*cell, (row+2)*cell, 3*cell, 3*cell);
  });
}

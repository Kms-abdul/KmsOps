/* Home page: renders everything from /api/content */
(async () => {
  const { esc, safeUrl, $, $$, reducedMotion } = KMS;
  KMS.navBehaviour();

  let c;
  try {
    c = await KMS.loadContent();
  } catch {
    document.body.insertAdjacentHTML('afterbegin', '<p style="padding:12px;text-align:center">Content could not be loaded. Please refresh.</p>');
    return;
  }
  const s = c.settings || {};
  const sections = s.sections || {};
  KMS.applyTheme(s);
  KMS.renderBrand(s);
  if (s.brand) document.title = `${s.brand} — ${s.brandFull || s.tagline || 'Key Management Solutions'}`;

  // Hide sections switched off in admin (or with no content)
  $$('[data-section]').forEach(sec => {
    if (sections[sec.dataset.section] === false) sec.remove();
  });
  $$('#navLinks a').forEach(a => { if (!document.querySelector(a.getAttribute('href'))) a.remove(); });

  // ---------- Hero ----------
  $('#heroEyebrow').textContent = s.heroEyebrow || '';
  $('#heroEyebrow').hidden = !s.heroEyebrow;
  $('#heroTitle').innerHTML = `${esc(s.heroTitle)} <span class="hl">${esc(s.heroHighlight)}</span>`;
  $('#heroSubtitle').textContent = s.heroSubtitle || '';
  $('#ctaPrimary').textContent = s.heroCtaPrimary || 'Explore Applications';
  $('#ctaSecondary').textContent = s.heroCtaSecondary || 'Talk to an Expert';
  // ---------- Products ----------
  const products = c.products || [];

  // Index beside the headline: every application, then the services in one line
  const heroIndex = $('#heroIndex');
  if (heroIndex) {
    const apps = sections.products === false ? [] : products;
    const svc = sections.services === false ? [] : (c.services || []);
    $('#heroApps').innerHTML = apps.map(p => `<li><a href="/product/${encodeURIComponent(p.slug)}">
      <b>${esc(p.name)}</b><span>${esc(p.category)}</span><i>→</i></a></li>`).join('');
    $('#heroServices').innerHTML = svc.length ? `<span>Business services</span>${svc.map(x => esc(x.title)).join(', ')}` : '';
    if (!apps.length) $('.hi-head', heroIndex).remove();
    if (!apps.length && !svc.length) heroIndex.remove();
  }
  const grid = $('#productGrid');
  if (grid) {
    const cats = [...new Set(products.map(p => p.category).filter(Boolean))];
    const filters = $('#productFilters');
    if (cats.length > 1) {
      filters.innerHTML = ['All', ...cats].map((x, i) => `<button class="chip${i ? '' : ' active'}" data-cat="${esc(x)}">${esc(x)}</button>`).join('');
      filters.addEventListener('click', e => {
        const b = e.target.closest('.chip'); if (!b) return;
        $$('.chip', filters).forEach(x => x.classList.toggle('active', x === b));
        $$('.pcard', grid).forEach(card => {
          const show = b.dataset.cat === 'All' || card.dataset.cat === b.dataset.cat;
          card.style.display = show ? '' : 'none';
        });
      });
    } else filters.remove();

    grid.innerHTML = products.map(p => {
      const img = safeUrl(p.coverImage || (p.gallery || [])[0]);
      return `<a class="pcard reveal" href="/product/${encodeURIComponent(p.slug)}" data-cat="${esc(p.category)}" style="--c:${KMS.color(p.accent)}">
        <span class="glare"></span>
        <div class="pcard-media">
          ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
          ${img ? `<img src="${img}" alt="${esc(p.name)} screenshot" loading="lazy">` : KMS.mockup()}
        </div>
        <div class="pcard-body">
          <div class="pcard-top"><span class="app-icon">${esc((p.name || '?').trim()[0])}</span>
            <div><span class="cat">${esc(p.category)}</span><h3>${esc(p.name)}</h3></div></div>
          <p>${esc(p.tagline)}</p>
          <ul>${(p.features || []).slice(0, 4).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          <span class="more">Explore ${esc(p.name)} <i>→</i></span>
        </div>
      </a>`;
    }).join('') || '<p style="text-align:center;color:var(--muted)">Applications coming soon.</p>';
  }

  // ---------- Stats ----------
  const statsEl = $('#stats');
  if ((c.stats || []).length) {
    statsEl.style.setProperty('--n', Math.min(c.stats.length, 4));
    statsEl.innerHTML = c.stats.map(x => `<div class="stat"><b>${esc(x.value)}${esc(x.suffix)}</b><span>${esc(x.label)}</span></div>`).join('');
  } else statsEl.closest('.stats-band').remove();

  // ---------- Services ----------
  const sg = $('#serviceGrid');
  if (sg) {
    sg.innerHTML = (c.services || []).map(x => `
      <article class="scard reveal">
        <div class="cube"><span>${esc(x.icon || '★')}</span></div>
        <h3>${esc(x.title)}</h3>
        <p>${esc(x.summary)}</p>
        <div class="tags">${(x.features || []).map(f => `<span>${esc(f)}</span>`).join('')}</div>
      </article>`).join('');
  }

  // ---------- Industries ----------
  const ig = $('#industryGrid');
  if (ig) {
    ig.innerHTML = (c.industries || []).map(x => {
      const img = safeUrl(x.image);
      return `<article class="icard reveal${img ? ' has-img' : ''}">
        ${img ? `<div class="ibg" style="background-image:url('${img}')"></div>` : `<span class="iico">${esc(x.icon)}</span>`}
        <h3>${esc(x.name)}</h3><p>${esc(x.description)}</p></article>`;
    }).join('');
  }

  // ---------- Workflows ----------
  const wl = $('#workflowList');
  if (wl) {
    wl.innerHTML = (c.workflows || []).map((w, i) => `
      <article class="wf reveal">
        <div><h3><span>${esc(w.icon)}</span>${esc(w.title)}</h3><p>${esc(w.description)}</p></div>
        <div class="pipe"><span class="dot" style="animation-delay:${i * -1.1}s"></span>
          ${(w.steps || []).map((st, j) => `<div class="step"><small>STEP ${j + 1}</small>${esc(st)}</div>`).join('')}
        </div>
      </article>`).join('');
  }

  // ---------- Process ----------
  const pl = $('#processList');
  if (pl) pl.innerHTML = (c.process || []).map(p => `<li class="reveal"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join('');

  // ---------- Testimonials ----------
  const tg = $('#testimonialGrid');
  if (tg) {
    // sample entries from the starter content are never shown to visitors
    const ts = (c.testimonials || []).filter(t => !/sample testimonial|replace this with/i.test(`${t.company} ${t.quote}`));
    if (!ts.length) $('#testimonials').remove();
    else {
      tg.innerHTML = ts.map(t => {
        const av = safeUrl(t.avatar);
        const initials = esc((t.name || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase());
        return `<figure class="tcard reveal"><blockquote>${esc(t.quote)}</blockquote>
          <figcaption class="who">${av ? `<img class="avatar" src="${av}" alt="">` : `<span class="avatar">${initials}</span>`}
          <div><b>${esc(t.name)}</b><small>${esc([t.role, t.company].filter(Boolean).join(', '))}</small></div></figcaption></figure>`;
      }).join('');
    }
  }

  // ---------- FAQ ----------
  const fl = $('#faqList');
  if (fl) fl.innerHTML = (c.faqs || []).map((f, i) => `<details class="faq reveal"${i === 0 ? ' open' : ''}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');

  // ---------- Contact ----------
  const cl = $('#contactLines');
  if (cl) cl.innerHTML = [
    s.email && `<li><small>Email</small><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li>`,
    s.phone && `<li><small>Phone</small><a href="tel:${esc(s.phone.replace(/\s/g, ''))}">${esc(s.phone)}</a></li>`,
    s.whatsapp && `<li><small>WhatsApp</small><a href="https://wa.me/${esc(s.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">Chat with us</a></li>`,
    s.address && `<li><small>Office</small><span>${esc(s.address)}</span></li>`
  ].filter(Boolean).join('');
  const sel = $('#interestSelect');
  if (sel) {
    const opts = ['General enquiry', ...products.map(p => p.name), ...(c.services || []).map(x => x.title), 'Custom automation'];
    sel.innerHTML = opts.map(o => `<option>${esc(o)}</option>`).join('');
    const wanted = new URLSearchParams(location.search).get('interest');
    if (wanted && opts.includes(wanted)) sel.value = wanted;
  }
  setupForm();

  KMS.renderFooter(c);
  KMS.reveal();

  // ===== helpers =====
  function setupForm() {
    const form = $('#contactForm');
    if (!form) return;
    const msg = $('#formMsg');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      msg.className = 'form-msg';
      if (!data.name.trim() || (!data.email.trim() && !data.phone.trim())) {
        msg.textContent = 'Please share your name and an email or phone number.';
        return msg.classList.add('err');
      }
      const btn = form.querySelector('button');
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'Something went wrong');
        form.reset();
        msg.textContent = 'Thank you! Our team will contact you shortly.';
        msg.classList.add('ok');
      } catch (err) {
        msg.textContent = err.message;
        msg.classList.add('err');
      } finally {
        btn.disabled = false; btn.textContent = 'Request a demo';
      }
    });
  }
})();

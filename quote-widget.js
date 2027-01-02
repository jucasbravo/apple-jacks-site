/* ============================================================================
   AppleJacks — shared Instant Quote widget.
   Drop-in: put <div data-quote-widget></div> where you want it, then load this
   file once near the end of <body>. Used by both quote-tool.html and the
   shirts page, so the pricing lives in ONE place.

   ====== PRICING MODEL (from Dave) ======
   Each product's `base` is Dave's real all-in price at 24 qty, 1 color front +
   3 back (= 4 colors), on a white/light garment. From that we back out a flat
   garment portion (doesn't drop with volume) and scale only the print + setup
   as quantity rises — so tees discount a lot at volume and hoodies barely
   (they're mostly garment). Extra colors ≈ +$1.38 each at 24 (less at volume).
   Dave confirms the exact price on every order; this is a ballpark.
   ============================================================================ */
(function () {
  'use strict';

  var CONFIG = {
    formspree: 'https://formspree.io/f/xaqgpand',  // shared with contact form (confirmed → delivers to Dave); quote leads tagged by _subject
    storeUrl: 'https://www.companycasuals.com/Applejacks/b.jsp?id=115&ln=115',
    phone: '5303651305',
    mascot: 'assets/jack-thumbs-up.png',  // Apple Jack thumbs-up for the "quote sent" badge
    setup: 40,          // flat setup per order (spread across the run)
    minQty: 24,
    maxColors: 4,       // per side; 5+ → quote by phone
    baseColors: 4,      // Dave's base prices assume 1 front + 3 back = 4 colors
    colorAt24: 1.38,    // added cost per color at 24 qty (white base pass for darks counts as one)

    // base = all-in $/shirt @ 24 qty, 1F+3B, white. >1 entry auto-switches the
    // field to a dropdown. Prices are documented anchors — confirm with Dave
    // before ad spend. Gildan Heavy Tee left out (base was an unconfirmed guess).
    // Hats/jerseys/jackets aren't here: they don't screen-print-price like flat
    // garments → those route to Contact.
    garments: {
      ppcore: { short: 'Cotton T-Shirt', tag: 'Unisex · our most popular', full: 'Port & Company Core Cotton Tee', base: 14.70 },
      ls:     { short: 'Long-Sleeve T-Shirt', tag: 'Unisex', full: 'Gildan Ultra Cotton Long-Sleeve Tee', base: 20.36 },
      polo:   { short: 'Polo Shirt', tag: 'Collared', full: 'Port Authority Polo (K540)', base: 25.45 },
      hoodie: { short: 'Hoodie', tag: 'Pullover', full: 'Port & Company Hoodie (PC78H)', base: 34.96 }
    },

    // Cost per color per shirt, by quantity break (24 = Dave's $1.38; scaled down
    // with volume on a CustomInk-shaped curve). setup is spread as setup/qty.
    colorTiers: [
      { min: 24,   per: 1.38 },
      { min: 48,   per: 1.00 },
      { min: 72,   per: 0.84 },
      { min: 144,  per: 0.62 },
      { min: 288,  per: 0.44 },
      { min: 500,  per: 0.33 },
      { min: 1000, per: 0.25 }
    ]
  };

  // Flat garment portion (doesn't discount): base minus the 24-qty print + setup.
  function garmentOf(p) { return p.base - CONFIG.baseColors * CONFIG.colorAt24 - CONFIG.setup / CONFIG.minQty; }
  function colorPer(qty) { var t = CONFIG.colorTiers[0]; for (var i = 0; i < CONFIG.colorTiers.length; i++) { if (qty >= CONFIG.colorTiers[i].min) t = CONFIG.colorTiers[i]; } return t.per; }

  function trackLead(value, params) {
    try { if (window.gtag) gtag('event', 'generate_lead', Object.assign({ currency: 'USD', value: value }, params || {})); } catch (e) {}
    try { if (window.fbq) fbq('track', 'Lead', { value: value, currency: 'USD' }); } catch (e) {}
  }

  var CSS = '' +
  '.qw-root{--qw-cyan:#11C7D8;--qw-cyan-dark:#0EA6B5;--qw-teal-text:#0A7C8A;--qw-magenta:#E81A8B;--qw-ink:#222;--qw-cream:#F8F7F4;--qw-paper:#EFEDE7;--qw-paper3:#E4E1D8;--qw-fg2:#4A4A4A;--qw-fg3:#7C7C7C;--qw-border:#D2CEC3;--qw-disp:"Bebas Neue","Arial Narrow",sans-serif;--qw-font:"Montserrat",-apple-system,BlinkMacSystemFont,sans-serif;font-family:var(--qw-font);color:var(--qw-ink);text-align:left;}' +
  '.qw-root *{box-sizing:border-box;}' +
  '.qw-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start;max-width:920px;margin:0 auto;}' +
  '@media(max-width:760px){.qw-grid{grid-template-columns:1fr;}}' +
  '.qw-card{background:#fff;border:1px solid var(--qw-paper3);border-radius:20px;padding:28px;}' +
  '.qw-label{display:block;font-size:12.5px;font-weight:700;margin-bottom:7px;color:var(--qw-ink);}' +
  '.qw-field{margin-bottom:18px;}' +
  '.qw-root select,.qw-root input[type=number]{width:100%;font-family:var(--qw-font);font-size:15px;padding:12px 14px;border:1.5px solid var(--qw-border);border-radius:8px;background:#fff;color:var(--qw-ink);outline:none;}' +
  '.qw-root select:focus,.qw-root input:focus{border-color:var(--qw-cyan);box-shadow:0 0 0 3px rgba(17,199,216,.18);}' +
  '.qw-two{display:grid;grid-template-columns:1fr 1fr;gap:14px;}' +
  '.qw-seg{display:flex;gap:8px;}' +
  '.qw-seg button{flex:1;font-family:var(--qw-font);font-weight:700;font-size:13px;padding:10px;border:1.5px solid var(--qw-border);background:#fff;border-radius:8px;cursor:pointer;color:var(--qw-fg2);}' +
  '.qw-seg button.qw-on{background:var(--qw-ink);color:var(--qw-cream);border-color:var(--qw-ink);}' +
  '.qw-hint{font-size:12px;color:var(--qw-fg3);line-height:1.45;margin:8px 0 0;}' +
  '.qw-hint a{color:var(--qw-teal-text);font-weight:700;text-decoration:underline;}' +
  '.qw-product-fixed{display:flex;flex-direction:column;gap:2px;font-weight:700;font-size:16px;color:var(--qw-ink);padding:12px 14px;border:1.5px solid var(--qw-paper3);border-radius:8px;background:var(--qw-cream);}' +
  '.qw-product-sub{font-weight:600;font-size:11.5px;color:var(--qw-fg3);text-transform:uppercase;letter-spacing:.05em;}' +
  '.qw-flag{background:#EAF7F9;color:#0E7C88;font-size:12.5px;font-weight:600;padding:9px 12px;border-radius:8px;margin-top:10px;display:none;border-left:3px solid var(--qw-cyan);line-height:1.4;}' +
  '.qw-flag.qw-show{display:block;}' +
  '.qw-tips{margin-top:22px;font-size:13px;color:var(--qw-fg2);}' +
  '.qw-tips b{color:var(--qw-ink);}' +
  '.qw-tips ul{margin:8px 0 0 18px;}.qw-tips li{margin:4px 0;}' +
  '.qw-result{background:var(--qw-ink);color:var(--qw-cream);border:none;}' +
  '.qw-result h3{font-family:var(--qw-disp);font-weight:400;text-transform:uppercase;font-size:30px;letter-spacing:.02em;margin:0 0 14px;color:#fff;}' +
  '.qw-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:4px;}' +
  '.qw-each{font-family:var(--qw-disp);font-size:56px;line-height:.9;color:var(--qw-cyan);}' +
  '.qw-lbl{font-size:15px;color:var(--qw-fg3);}' +
  '.qw-total{font-family:var(--qw-disp);font-size:34px;color:#fff;}' +
  '.qw-save{font-size:13px;color:var(--qw-cyan);font-weight:700;margin-bottom:20px;min-height:18px;}' +
  '.qw-inc{list-style:none;margin:0 0 22px;padding:0;}' +
  '.qw-inc li{display:flex;gap:10px;font-size:14px;color:#dfe4e9;padding:6px 0;line-height:1.4;}' +
  '.qw-inc li b{color:#fff;font-weight:700;}' +
  '.qw-chk{color:var(--qw-cyan);font-weight:800;flex:none;}' +
  '.qw-lead-head{font-size:14px;font-weight:700;color:#fff;margin:4px 0 12px;}' +
  '.qw-leadrow{display:grid;grid-template-columns:1fr 1fr;gap:10px;}' +
  '@media(max-width:520px){.qw-leadrow{grid-template-columns:1fr;}}' +
  '.qw-linput{width:100%;font-family:var(--qw-font);font-size:15px;padding:13px 14px;border:1.5px solid transparent;border-radius:8px;background:#fff;color:var(--qw-ink);outline:none;}' +
  '.qw-linput::placeholder{color:#9aa0a6;}' +
  '.qw-linput:focus{box-shadow:0 0 0 3px rgba(17,199,216,.45);}' +
  '.qw-cta{display:block;width:100%;text-align:center;font-family:var(--qw-font);font-weight:700;font-size:16px;padding:15px;border-radius:999px;background:var(--qw-cyan);color:var(--qw-ink);text-decoration:none;border:none;cursor:pointer;}' +
  '.qw-cta:hover{background:var(--qw-cyan-dark);}' +
  '.qw-note{font-size:12px;color:var(--qw-fg3);margin-top:12px;line-height:1.5;}' +
  '.qw-success{display:none;text-align:center;}' +
  '.qw-result.qw-sent{margin-top:74px;}' +
  '.qw-result.qw-sent>*:not(.qw-success){display:none;}' +
  '.qw-result.qw-sent .qw-success{display:block;}' +
  '.qw-badge{display:flex;justify-content:center;margin:-78px auto 14px;}' +
  '.qw-badge img{width:126px;height:auto;display:block;filter:drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(2px 2px 0 #fff) drop-shadow(-2px 2px 0 #fff) drop-shadow(2px -2px 0 #fff) drop-shadow(-2px -2px 0 #fff) drop-shadow(0 8px 7px rgba(0,0,0,.38));}' +
  '.qw-result.qw-sent .qw-badge{animation:qw-pop .45s cubic-bezier(.16,1,.3,1) both;}' +
  '@keyframes qw-pop{0%{transform:scale(.6) translateY(8px);opacity:0;}100%{transform:scale(1) translateY(0);opacity:1;}}' +
  '.qw-sent-line{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--qw-cyan);margin-bottom:8px;}' +
  '.qw-sent-line .qw-dot{width:6px;height:6px;border-radius:999px;background:var(--qw-cyan);}' +
  '.qw-success-head{font-family:var(--qw-disp);font-weight:400;font-size:34px;color:var(--qw-cyan);text-transform:uppercase;letter-spacing:.02em;line-height:.95;}' +
  '.qw-success-summary{font-size:14.5px;color:#fff;margin-top:10px;line-height:1.55;}' +
  '.qw-success-summary b{color:var(--qw-cyan);}' +
  '.qw-success p{font-size:14px;color:#c7d0d8;margin-top:10px;line-height:1.55;}' +
  '.qw-success-call{border-top:1px solid rgba(255,255,255,.14);margin-top:16px;padding-top:14px;font-size:13.5px;font-weight:700;color:#c7d0d8;}' +
  '.qw-success-call a{color:var(--qw-cyan);text-decoration:none;}' +
  '.qw-senderr{font-size:14px;font-weight:600;color:#FFB4B4;line-height:1.5;margin:12px 0 0;}.qw-senderr:empty{display:none;}.qw-senderr a{color:inherit;}' +
  '.qw-cta[disabled]{opacity:.72;cursor:default;}' +
  '@media(prefers-reduced-motion:reduce){.qw-result.qw-sent .qw-badge{animation:none;}}';

  function colorOptions(def) {
    var html = '';
    for (var i = 0; i <= CONFIG.maxColors; i++) {
      html += '<option value="' + i + '"' + (i === def ? ' selected' : '') + '>' + (i === 0 ? 'None' : i + (i === 1 ? ' color' : ' colors')) + '</option>';
    }
    return html;
  }

  function productOptions() {
    return Object.keys(CONFIG.garments).map(function (k) {
      var g = CONFIG.garments[k];
      return '<option value="' + k + '">' + g.short + (g.tag ? ' — ' + g.tag : '') + '</option>';
    }).join('');
  }

  // One product → clean labeled field (no pointless dropdown). Many → dropdown.
  function productField() {
    var keys = Object.keys(CONFIG.garments);
    if (keys.length === 1) {
      var g = CONFIG.garments[keys[0]];
      return '<div class="qw-field"><label class="qw-label">Product</label>' +
        '<div class="qw-product-fixed">' + g.short + '<span class="qw-product-sub">' + (g.tag || '') + '</span></div>' +
        '<select class="qw-style" style="display:none"><option value="' + keys[0] + '" selected></option></select>' +
        '<p class="qw-hint">Priced on our most popular unisex cotton tee. Want women’s, youth, or a different style? <a href="' + CONFIG.storeUrl + '" target="_blank" rel="noopener">Browse all our shirts</a> or give us a call — your estimate will be close.</p></div>';
    }
    return '<div class="qw-field"><label class="qw-label">Product</label>' +
      '<select class="qw-style">' + productOptions() + '</select>' +
      '<p class="qw-hint">Our most-requested. Need something else? <a href="' + CONFIG.storeUrl + '" target="_blank" rel="noopener">Browse all our products</a> or give us a call.</p></div>';
  }

  function template() {
    return '' +
    '<div class="qw-grid">' +
      '<div class="qw-card">' +
        productField() +
        '<div class="qw-field"><label class="qw-label">Garment color</label>' +
          '<div class="qw-seg qw-garment">' +
            '<button type="button" data-val="white" class="qw-on">White / light</button>' +
            '<button type="button" data-val="colored">Colored / dark</button>' +
          '</div>' +
        '</div>' +
        '<div class="qw-field"><label class="qw-label">Quantity</label>' +
          '<input type="number" class="qw-qty" value="50" min="' + CONFIG.minQty + '" step="1" />' +
          '<div class="qw-flag qw-minflag"></div>' +
        '</div>' +
        '<div class="qw-two">' +
          '<div class="qw-field"><label class="qw-label">Front colors</label><select class="qw-front">' + colorOptions(1) + '</select></div>' +
          '<div class="qw-field"><label class="qw-label">Back colors</label><select class="qw-back">' + colorOptions(3) + '</select></div>' +
        '</div>' +
        '<p class="qw-hint">More than 4 colors on a side? <a href="tel:' + CONFIG.phone + '">Give us a call</a> — we’ll price it by hand.</p>' +
        '<div class="qw-field" style="margin-top:14px;margin-bottom:0;"><label class="qw-label">Turnaround</label>' +
          '<select class="qw-rush"><option value="0">Standard — about 2 weeks</option><option value="2">1-week rush (about +$2/shirt)</option></select>' +
        '</div>' +
        '<div class="qw-tips"><b>Ways to save</b><ul>' +
          '<li>Order more — higher quantities drop the price per shirt.</li>' +
          '<li>Use 1–2 colors per side for the best pricing.</li>' +
          '<li>White/light garments cost less than dark ones.</li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="qw-card qw-result">' +
        '<h3>Your estimate</h3>' +
        '<div class="qw-price"><span class="qw-each">$0.00</span><span class="qw-lbl">each</span><span class="qw-lbl">·</span><span class="qw-total">$0.00</span><span class="qw-lbl">total</span></div>' +
        '<div class="qw-save"></div>' +
        '<ul class="qw-inc"></ul>' +
        '<div class="qw-leadview">' +
          '<div class="qw-lead-head">Like this estimate? Send it over for your exact quote:</div>' +
          '<form class="qw-form" action="' + CONFIG.formspree + '" method="POST">' +
            '<input type="hidden" name="_subject" value="New shirt quote request (instant quote tool) — AppleJacks" />' +
            '<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none" />' +
            '<input type="hidden" name="product" /><input type="hidden" name="quantity" /><input type="hidden" name="colors" /><input type="hidden" name="turnaround" /><input type="hidden" name="website_estimate" /><input type="hidden" name="message" />' +
            '<div class="qw-leadrow"><input class="qw-linput" name="name" placeholder="Your name" required /><input class="qw-linput" name="email" type="email" placeholder="Email" required /></div>' +
            '<input class="qw-linput" name="phone" placeholder="Phone (optional)" style="margin-top:10px" />' +
            '<button type="submit" class="qw-cta" style="margin-top:12px">Send me this quote →</button>' +
            '<p class="qw-senderr" role="alert"></p>' +
          '</form>' +
        '</div>' +
        '<div class="qw-success">' +
          '<div class="qw-badge"><img src="' + CONFIG.mascot + '" alt="" /></div>' +
          '<div class="qw-sent-line"><span class="qw-dot"></span>Sent — no obligation</div>' +
          '<div class="qw-success-head">Quote on the way!</div>' +
          '<div class="qw-success-summary"></div>' +
          '<p>A real human will email you within one business day to confirm your exact price.</p>' +
          '<div class="qw-success-call">In a hurry? <a href="tel:' + CONFIG.phone + '">Call (530) 365-1305</a></div>' +
        '</div>' +
        '<p class="qw-note">This is an estimate based on typical pricing. Our minimum is 24 shirts. Extended sizes (2XL+) may cost a bit more, and tax is added if applicable. Sleeve prints or fine photo detail are a quick phone call — we’ll price those by hand. Dave confirms your final price before anything prints.</p>' +
      '</div>' +
    '</div>';
  }

  function money(n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function init(root) {
    root.classList.add('qw-root');
    root.innerHTML = template();
    var q = function (sel) { return root.querySelector(sel); };
    var garmentColor = 'white';

    // Links like quote.html?style=hoodie open with that garment picked.
    var wanted = (/[?&]style=([a-z]+)/.exec(location.search) || [])[1];
    if (wanted && Object.prototype.hasOwnProperty.call(CONFIG.garments, wanted)) q('.qw-style').value = wanted;

    // per-shirt price at a given quantity for the current selections
    function priceAt(qty, product, front, back, colored, rushAdd) {
      var per = colorPer(qty);
      var passes = front + back + (colored ? 1 : 0);   // dark = one white-base pass
      return garmentOf(product) + passes * per + CONFIG.setup / qty + rushAdd;
    }

    function calc() {
      var product = CONFIG.garments[q('.qw-style').value];
      var front = parseInt(q('.qw-front').value, 10);
      var back = parseInt(q('.qw-back').value, 10);
      var rushAdd = parseFloat(q('.qw-rush').value) || 0;
      var qtyRaw = parseInt(q('.qw-qty').value, 10) || 0;
      var belowMin = qtyRaw < CONFIG.minQty;
      var qty = Math.max(CONFIG.minQty, qtyRaw);

      var flag = q('.qw-minflag');
      flag.textContent = 'Our minimum is ' + CONFIG.minQty + ' — showing the price for ' + CONFIG.minQty + '.';
      flag.classList.toggle('qw-show', belowMin);

      var colored = garmentColor === 'colored';
      var perShirt = priceAt(qty, product, front, back, colored, rushAdd);
      var total = perShirt * qty;
      var saved = (priceAt(CONFIG.minQty, product, front, back, colored, rushAdd) - perShirt) * qty;

      q('.qw-each').textContent = money(perShirt);
      q('.qw-total').textContent = money(total);
      q('.qw-save').textContent = saved > 1 ? 'You save ' + money(saved) + ' at this quantity' : '';

      var colorText = [];
      if (front > 0) colorText.push(front + ' color front');
      if (back > 0) colorText.push(back + ' color back');
      var inc = [
        '<b>' + qty + '</b> × ' + product.full + ' (' + (colored ? 'colored' : 'white/light') + ')',
        'Screen printing' + (colorText.length ? ' — ' + colorText.join(', ') : ''),
        'Free art proof &amp; all printing/setup',
        'Pickup at the shop on Balls Ferry Rd (or local drop-off)'
      ];
      q('.qw-inc').innerHTML = inc.map(function (t) { return '<li><span class="qw-chk">✓</span><span>' + t + '</span></li>'; }).join('');

      var form = q('.qw-form');
      form.elements.product.value = product.full + ' (' + (colored ? 'colored' : 'white/light') + ')';
      form.elements.quantity.value = qty;
      form.elements.colors.value = 'Front ' + front + ' / Back ' + back;
      form.elements.turnaround.value = q('.qw-rush').options[q('.qw-rush').selectedIndex].text;
      form.elements.website_estimate.value = money(perShirt) + ' each / ' + money(total) + ' total';
      // Human-readable summary — gives Dave a clean email AND makes the submission
      // look human to spam filters (a real message beats loose auto-filled fields).
      form.elements.message.value =
        'Instant-quote request from the website calculator:\n' +
        '• ' + qty + ' × ' + product.full + ' (' + (colored ? 'colored / dark' : 'white / light') + ')\n' +
        '• Ink colors: front ' + front + ', back ' + back + '\n' +
        '• Turnaround: ' + q('.qw-rush').options[q('.qw-rush').selectedIndex].text + '\n' +
        '• Website estimate: ' + money(perShirt) + ' each / ' + money(total) + ' total\n' +
        'Ballpark from the tool — please confirm exact pricing with the customer.';
    }

    // Fire ONE "quote_started" event the first time someone touches the tool,
    // so GA4/Meta show engagement (people using it), not just submissions.
    var started = false;
    function trackStart() {
      if (started) return; started = true;
      try { if (window.gtag) gtag('event', 'quote_started', { page_location: location.pathname }); } catch (e) {}
      try { if (window.fbq) fbq('trackCustom', 'QuoteStarted'); } catch (e) {}
    }

    root.querySelectorAll('.qw-garment button').forEach(function (b) {
      b.addEventListener('click', function () {
        root.querySelectorAll('.qw-garment button').forEach(function (x) { x.classList.remove('qw-on'); });
        b.classList.add('qw-on'); garmentColor = b.getAttribute('data-val'); trackStart(); calc();
      });
    });
    ['.qw-style', '.qw-qty', '.qw-front', '.qw-back', '.qw-rush'].forEach(function (sel) {
      q(sel).addEventListener('input', function () { trackStart(); calc(); });
      q(sel).addEventListener('change', calc);
    });
    calc();

    var form = q('.qw-form');
    var submitBtn = form.querySelector('.qw-cta');
    var sendErr = form.querySelector('.qw-senderr');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitBtn && submitBtn.disabled) return;           // guard against double-submit
      if (performance.now() < 4000) {                        // sent within 4s of the page opening: almost always a bot
        sendErr.textContent = 'That was quick! Please press send once more.';
        return;
      }
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      sendErr.textContent = '';
      var showSuccess = function () {
        q('.qw-success-summary').innerHTML = 'Your estimate: <b>' + form.elements.website_estimate.value + '</b><br>' +
          '<span style="color:#9fb0bd">' + form.elements.quantity.value + ' × ' + form.elements.product.value + '</span>';
        q('.qw-result').classList.add('qw-sent');            // hides estimate, reveals the badge success view
      };
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('Form not accepted: ' + res.status);
        })
        .then(function () {
          showSuccess();                                    // only once the form service has accepted it
          var totalNum = parseFloat((q('.qw-total').textContent || '').replace(/[^0-9.]/g, '')) || undefined;
          trackLead(totalNum, { product: form.elements.product.value, quantity: form.elements.quantity.value, colors: form.elements.colors.value });
        }, function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send me this quote →'; }
          sendErr.innerHTML = 'That didn’t go through. Please try again, or call us at <a href="tel:' + CONFIG.phone + '">(530) 365-1305</a>.';
        });
    });
  }

  function boot() {
    var mounts = document.querySelectorAll('[data-quote-widget]');
    if (!mounts.length) return;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    mounts.forEach(init);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

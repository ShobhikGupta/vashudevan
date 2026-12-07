(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  var countryPhone = window.VMGCountryPhone;
  if (!form || !countryPhone || form.dataset.vmgV2Bound === 'true') return;
  form.dataset.vmgV2Bound = 'true';

  var PREVIEW_HOST = 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev';
  function isPreview(){ return [PREVIEW_HOST,'localhost','127.0.0.1'].indexOf(window.location.hostname)!==-1; }
  var PREVIEW_SITEKEY = '1x00000000000000000000AA';
  var MAX_FILES = 10;
  var MAX_TOTAL = 25 * 1024 * 1024;
  var MAX_FILE = 10 * 1024 * 1024;
  var ALLOWED = {
    'image/jpeg': true, 'image/png': true, 'image/webp': true,
    'image/heic': true, 'image/heif': true, 'application/pdf': true
  };
  var TYPE_VALUES = ['buyer','seller','quotation','partnership','documentation','callback','investor','finance','general'];

  function ensureMarkup() {
    var phone = document.getElementById('contact');
    var group = document.getElementById('contact-phone-group');
    if (phone && group && !document.getElementById('contact-dial-code')) {
      var dial = document.createElement('span');
      dial.className = 'contact-dial-code';
      dial.id = 'contact-dial-code';
      dial.setAttribute('aria-hidden', 'true');
      dial.textContent = '+91';
      group.insertBefore(dial, phone);
      phone.placeholder = 'Phone number';
      phone.setAttribute('autocomplete', 'tel-national');
    }
    if (!document.getElementById('attachments')) {
      var privacy = form.querySelector('.form-checkbox');
      if (privacy) {
        var field = document.createElement('div');
        field.className = 'form-field full-width vmg-attachments-field';
        field.innerHTML = '<label for="attachments">Attachments (optional)</label>' +
          '<button type="button" class="vmg-attachment-picker" id="attachment-picker" aria-controls="attachments">' +
          '<span class="vmg-attachment-icon" aria-hidden="true">↥</span>' +
          '<span><span class="vmg-attachment-title">Add photos or documents</span>' +
          '<span class="vmg-attachment-support">Material photos, specifications or supporting documents</span></span>' +
          '<span class="vmg-attachment-rules">JPG, PNG, WEBP, HEIC or PDF · Up to 10 files · 25 MB total</span></button>' +
          '<input class="vmg-attachment-input" type="file" id="attachments" name="attachments" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf" aria-describedby="attachments-error">' +
          '<div class="vmg-attachment-list" id="attachment-list" aria-live="polite"></div>' +
          '<span class="error" id="attachments-error" aria-live="polite"></span>';
        privacy.parentNode.insertBefore(field, privacy);
      }
    }
  }
  ensureMarkup();

  var fields = {
    fullName: document.getElementById('fullname'), phone: document.getElementById('contact'),
    email: document.getElementById('emailID'), organization: document.getElementById('organization'),
    country: document.getElementById('country'), type: document.getElementById('type'),
    message: document.getElementById('message'), privacy: document.getElementById('privacy'),
    attachments: document.getElementById('attachments'), honeypot: document.getElementById('website'),
    startedAt: document.getElementById('formStartedAt')
  };
  var result = document.getElementById('form-result');
  var submit = form.querySelector('.submit-btn');
  var phoneGroup = document.getElementById('contact-phone-group');
  var dialEl = document.getElementById('contact-dial-code');
  var attachmentPicker = document.getElementById('attachment-picker');
  var attachmentList = document.getElementById('attachment-list');
  var attachmentError = document.getElementById('attachments-error');
  var turnstileHost = document.getElementById('contact-turnstile');
  var turnstileError = document.getElementById('contact-turnstile-error');

  var selectedFiles = [];
  var startedAt = Date.now();
  var submitting = false;
  // The visual effect is independent of validation, values and submission.
  var glowEntryTimer=0,glowSuccessTimer=0;
  function stopEntryGlow(){clearTimeout(glowEntryTimer);form.classList.remove('vmg-form-glow-entry');}
  function beginEntryGlow(){
    if(form.classList.contains('vmg-form-glow-outside')||form.classList.contains('vmg-form-glow-settled'))return;
    form.classList.add('vmg-form-glow-entry');
    glowEntryTimer=window.setTimeout(stopEntryGlow,2500);
  }
  function engageGlow(){
    form.classList.remove('vmg-form-glow-outside','vmg-form-glow-settled');
  }
  form.addEventListener('focusin',engageGlow);
  form.addEventListener('pointerdown',engageGlow,{passive:true});
  form.addEventListener('input',engageGlow);
  document.addEventListener('pointerdown',function(event){
    if(!form.contains(event.target)){stopEntryGlow();form.classList.add('vmg-form-glow-outside');}
  },{passive:true});
  form.addEventListener('reset',function(){stopEntryGlow();form.classList.add('vmg-form-glow-settled');});
  function showSuccessGlow(){
    stopEntryGlow();
    clearTimeout(glowSuccessTimer);
    form.classList.add('vmg-form-glow-settled','vmg-form-glow-success');
    glowSuccessTimer=window.setTimeout(function(){form.classList.remove('vmg-form-glow-success');},2200);
  }
  var glowParams=new URLSearchParams(location.search);
  if(glowParams.get('material')&&['buyer','seller','quotation'].includes(glowParams.get('type'))){
    if('IntersectionObserver' in window){
      var glowObserver=new IntersectionObserver(function(entries){
        if(entries.some(function(entry){return entry.isIntersecting;})){glowObserver.disconnect();beginEntryGlow();}
      },{threshold:0.1});
      glowObserver.observe(form);
    }else beginEntryGlow();
  }
  var phoneConflict = false;
  var iti = null;
  var itiInput = null;
  var itiReady = false;
  var turnstileToken = '';
  var turnstileWidgetId = null;

  function setSubmitState(state) {
    if (window.VMGSubmitState && submit) window.VMGSubmitState.set(submit, state);
    else if (submit) submit.disabled = state === 'loading' || state === 'success';
  }

  function selectedCountry() { return countryPhone.getByValue(fields.country && fields.country.value); }
  function countryName() { var entry = selectedCountry(); return entry ? entry.name : ''; }

  function populateCountries() {
    fields.country.innerHTML = countryPhone.optionMarkup('india');
    fields.country.value = 'india';
    fields.country.dataset.vmgCountryReady = 'true';
    fields.country.dataset.vmgCountryCount = String(countryPhone.count);
    document.dispatchEvent(new CustomEvent('vmg:contact-countries-ready', { detail: { count: countryPhone.count } }));
  }

  function syncCountry() {
    var entry = selectedCountry();
    if (!entry) return;
    dialEl.textContent = '+' + entry.dialCode;
    phoneGroup.setAttribute('aria-label', entry.name + ' +' + entry.dialCode + ', phone number');
    try { if (iti) iti.setCountry(entry.iso2); } catch (_) {}
  }

  function initEnhancedPhone() {
    if (!window.intlTelInput || iti) return;
    itiInput = document.createElement('input');
    itiInput.type = 'tel';
    itiInput.tabIndex = -1;
    itiInput.setAttribute('aria-hidden', 'true');
    itiInput.className = 'vmg-phone-validation-engine';
    form.appendChild(itiInput);
    try {
      iti = window.intlTelInput(itiInput, {
        initialCountry: 'in', allowDropdown: false, separateDialCode: false,
        nationalMode: false, autoPlaceholder: 'off',
        utilsScript: 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/js/utils.js'
      });
      var wrapper = itiInput.closest('.iti');
      if (wrapper) wrapper.classList.add('vmg-phone-validation-engine-wrap');
      if (iti.promise && typeof iti.promise.then === 'function') {
        iti.promise.then(function () { itiReady = true; }).catch(function () { itiReady = false; });
      } else if (window.intlTelInputUtils) itiReady = true;
    } catch (_) { iti = null; itiReady = false; }
  }

  function errorElement(control) {
    if (!control) return null;
    var ids = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (ids.length) return document.getElementById(ids[0]);
    return control === fields.privacy ? form.querySelector('.form-checkbox .error') : null;
  }
  function customSelect(select) {
    var next = select && select.nextElementSibling;
    return next && next.classList.contains('vmg-custom-select') ? next : null;
  }
  function invalid(control, message) {
    if (!control) return;
    control.setAttribute('aria-invalid', 'true');
    var parent = control.closest('.form-field'); if (parent) parent.classList.add('is-invalid');
    var custom = customSelect(control); if (custom) custom.classList.add('is-invalid');
    if (control === fields.phone) phoneGroup.classList.add('is-invalid');
    if (control === fields.privacy) control.closest('.form-checkbox').classList.add('is-invalid');
    var error = errorElement(control); if (error) { error.textContent = message; error.classList.add('show'); }
  }
  function valid(control) {
    if (!control) return;
    control.removeAttribute('aria-invalid');
    var parent = control.closest('.form-field'); if (parent) parent.classList.remove('is-invalid');
    var custom = customSelect(control); if (custom) custom.classList.remove('is-invalid');
    if (control === fields.phone) phoneGroup.classList.remove('is-invalid');
    if (control === fields.privacy) control.closest('.form-checkbox').classList.remove('is-invalid');
    var error = errorElement(control); if (error) { error.textContent = ''; error.classList.remove('show'); }
  }

  function normalizePhoneInput() {
    var raw = fields.phone.value.trim();
    if (!raw) { phoneConflict = false; delete fields.phone.dataset.invalidChars; valid(fields.phone); return; }
    if (/[A-Za-z]/.test(raw) || /[^0-9+\-()\s]/.test(raw)) {
      fields.phone.dataset.invalidChars = 'true';
      invalid(fields.phone, 'Please enter a valid phone number for ' + (countryName() || 'the selected country') + '.');
      return;
    }
    delete fields.phone.dataset.invalidChars;
    var entry = selectedCountry();
    if (!entry) return;
    if (raw.charAt(0) === '+') {
      var compact = '+' + countryPhone.nationalDigits(raw);
      var expected = '+' + entry.dialCode;
      if (compact.indexOf(expected) === 0) {
        fields.phone.value = compact.slice(expected.length);
        phoneConflict = false;
        valid(fields.phone);
      } else {
        phoneConflict = true;
        invalid(fields.phone, 'The number includes a different country code. Change Country first.');
      }
    } else {
      phoneConflict = false;
      valid(fields.phone);
    }
  }

  function basicPhoneParts() {
    var entry = selectedCountry();
    var raw = fields.phone.value.trim();
    if (!entry || !raw || phoneConflict || fields.phone.dataset.invalidChars === 'true') return null;
    if (/[A-Za-z]/.test(raw) || /[^0-9\-()\s]/.test(raw)) return null;
    var national = countryPhone.nationalDigits(raw);
    if (national.length < 6 || national.length > 14) return null;
    var canonical = '+' + entry.dialCode + national;
    if (canonical.length - 1 < 7 || canonical.length - 1 > 15) return null;
    return { entry: entry, national: national, e164: canonical };
  }

  function enhancedParts(basic) {
    if (!basic || !iti || !itiReady) return null;
    try {
      iti.setCountry(basic.entry.iso2);
      iti.setNumber(basic.e164);
      if (!iti.isValidNumber()) return { invalid: true };
      var e164 = String(iti.getNumber() || '').replace(/\s+/g, '');
      if (!/^\+[1-9]\d{6,14}$/.test(e164)) return null;
      var prefix = '+' + basic.entry.dialCode;
      var national = e164.indexOf(prefix) === 0 ? e164.slice(prefix.length) : basic.national;
      return { e164: e164, national: national, display: prefix + ' ' + national, dialCode: prefix };
    } catch (_) { return null; }
  }

  function phoneParts() {
    var basic = basicPhoneParts();
    if (!basic) return null;
    var enhanced = enhancedParts(basic);
    if (enhanced && enhanced.invalid) return null;
    if (enhanced) return enhanced;
    return {
      e164: basic.e164,
      dialCode: '+' + basic.entry.dialCode,
      national: basic.national,
      display: '+' + basic.entry.dialCode + ' ' + basic.national
    };
  }

  function readableBytes(bytes) {
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '') + ' MB';
  }
  function attachmentFail(message) {
    var field = fields.attachments.closest('.vmg-attachments-field'); if (field) field.classList.add('is-invalid');
    attachmentError.textContent = message; attachmentError.classList.add('show');
  }
  function attachmentClear() {
    var field = fields.attachments.closest('.vmg-attachments-field'); if (field) field.classList.remove('is-invalid');
    attachmentError.textContent = ''; attachmentError.classList.remove('show');
  }
  function renderAttachments() {
    attachmentList.innerHTML = '';
    selectedFiles.forEach(function (file, index) {
      var chip = document.createElement('div');
      chip.className = 'vmg-attachment-chip';
      chip.innerHTML = '<span class="vmg-attachment-chip-name"></span><span class="vmg-attachment-chip-size"></span><button type="button" aria-label="Remove attachment">×</button>';
      chip.querySelector('.vmg-attachment-chip-name').textContent = file.name;
      chip.querySelector('.vmg-attachment-chip-size').textContent = readableBytes(file.size);
      chip.querySelector('button').addEventListener('click', function () { selectedFiles.splice(index, 1); renderAttachments(); attachmentClear(); });
      attachmentList.appendChild(chip);
    });
  }
  function addAttachments(files) {
    var incoming = Array.prototype.slice.call(files || []);
    var next = selectedFiles.slice();
    for (var i = 0; i < incoming.length; i++) {
      var file = incoming[i];
      if (!ALLOWED[file.type]) { attachmentFail('Unsupported file type. Use JPG, PNG, WEBP, HEIC or PDF.'); fields.attachments.value = ''; return; }
      if (file.size > MAX_FILE) { attachmentFail('Each attachment must be 10 MB or less.'); fields.attachments.value = ''; return; }
      if (!next.some(function (x) { return x.name === file.name && x.size === file.size && x.lastModified === file.lastModified; })) next.push(file);
    }
    if (next.length > MAX_FILES) { attachmentFail('You can attach up to 10 files.'); fields.attachments.value = ''; return; }
    var total = next.reduce(function (sum, file) { return sum + file.size; }, 0);
    if (total > MAX_TOTAL) { attachmentFail('Attachments must be 25 MB total or less.'); fields.attachments.value = ''; return; }
    selectedFiles = next; fields.attachments.value = ''; attachmentClear(); renderAttachments();
  }
  function filePayload(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var value = String(reader.result || '');
        resolve({ name:file.name, mimeType:file.type, size:file.size, base64:value.split(',')[1] || '' });
      };
      reader.onerror = function () { reject(new Error('An attachment could not be read.')); };
      reader.readAsDataURL(file);
    });
  }

  function turnstileErrorSet(message) {
    if (turnstileHost) turnstileHost.classList.add('is-invalid');
    if (turnstileError) { turnstileError.textContent = message; turnstileError.classList.add('show'); }
  }
  function turnstileErrorClear() {
    if (turnstileHost) turnstileHost.classList.remove('is-invalid');
    if (turnstileError) { turnstileError.textContent = ''; turnstileError.classList.remove('show'); }
  }
  function renderTurnstile() {
    if (!turnstileHost || turnstileWidgetId !== null) return;
    if (!window.turnstile || typeof window.turnstile.render !== 'function') { window.setTimeout(renderTurnstile, 120); return; }
    var preview = isPreview();
    var sitekey = preview ? PREVIEW_SITEKEY : ((window.AppConfig && window.AppConfig.turnstileSiteKey) || '');
    if (!sitekey) { turnstileErrorSet('Security verification is not configured yet.'); return; }
    var options = {
      sitekey:sitekey, theme:'light', appearance:'always', size:'flexible', action:'contact_form',
      callback:function(token){ turnstileToken=token||''; turnstileErrorClear(); },
      'expired-callback':function(){ turnstileToken=''; turnstileErrorSet('Security verification expired. Please verify again.'); },
      'error-callback':function(){ turnstileToken=''; turnstileErrorSet('Security verification failed. Please try again.'); }
    };
    try { turnstileWidgetId = window.turnstile.render(turnstileHost, options); }
    catch (_) { delete options.size; turnstileWidgetId = window.turnstile.render(turnstileHost, options); }
  }
  function resetTurnstile() {
    turnstileToken = '';
    try { if (window.turnstile && turnstileWidgetId !== null) window.turnstile.reset(turnstileWidgetId); } catch (_) {}
  }


  // Editable suggestions depend on enquiry type. For callback, the visitor
  // can leave Message empty; a server-compatible default is sent in payload.
  var MESSAGE_PRESETS = {
    buyer: ['Please share availability and pricing for our buying requirement.', 'We need a quotation for a specific scrap grade and volume.', 'Please contact us about regular sourcing requirements.'],
    seller: ['We have recyclable material available for sale.', 'Please advise your buying requirements and acceptable grades.', 'We would like to share our material offer and specifications.'],
    quotation: ['Please quote current price and delivery basis.', 'We need a bulk quotation for a recyclable metal grade.', 'Please advise pricing, minimum quantity and lead time.'],
    partnership: ['We would like to explore a business partnership.', 'Please contact us regarding long-term supply cooperation.', 'We are interested in working together on international trade.'],
    documentation: ['Please advise the documents required for our shipment.', 'We need guidance on inspection and shipment documentation.', 'Please assist with an import/export documentation enquiry.'],
    callback: ['Please call me to discuss a buying requirement.', 'Please call me about a material offer.', 'Please call me at a convenient time.'],
    investor: ['We would like to discuss a business investment opportunity.', 'Please contact us about a strategic funding discussion.', 'We would like to arrange an introductory conversation.'],
    finance: ['We would like to discuss trade finance options.', 'Please contact us regarding financing terms.', 'We need information on financing documentation.'],
    general: ['I would like to learn more about VMG.', 'Please contact me about your services.', 'I have a general enquiry about recyclable metals.']
  };
  var messageFieldWrapper = fields.message.closest('.form-field');
  var params = new URLSearchParams(location.search);
  var materialContext = null, catalogueMaterials = [];
  var contextPanel = document.createElement('div');
  contextPanel.className = 'vmg-enquiry-context';
  contextPanel.hidden = true;
  var contextSummary = document.createElement('div');
  contextSummary.className = 'vmg-enquiry-summary';
  contextSummary.setAttribute('aria-live','polite');
  var materialField = document.createElement('div');
  materialField.className = 'form-field full-width';
  materialField.innerHTML = '<label for="vmg-enquiry-material">Material</label><select id="vmg-enquiry-material" aria-describedby="vmg-enquiry-material-error"><option value="">Select or change material</option></select><span class="error" id="vmg-enquiry-material-error" aria-live="polite"></span><div class="vmg-other-material form-field" hidden><label for="vmg-enquiry-other">Specify material</label><input id="vmg-enquiry-other" maxlength="180" placeholder="Enter material name" aria-describedby="vmg-enquiry-other-error"><span class="error" id="vmg-enquiry-other-error" aria-live="polite"></span></div>';
  var materialInput = materialField.querySelector('select'), materialList=materialInput;
  var otherMaterial=materialField.querySelector('#vmg-enquiry-other'), otherWrap=otherMaterial.parentElement;
  var requestedMaterial=(params.get('material')||'').slice(0,180);
  if(requestedMaterial){var initial=document.createElement('option');initial.value=requestedMaterial;initial.textContent=requestedMaterial;materialInput.appendChild(initial);materialInput.value=requestedMaterial;}
  function selectedMaterial(){return materialInput.value==='__other__'?otherMaterial.value.trim():materialInput.value.trim();}
  function enhanceSelect(select,searchable){if(typeof window.VMGEnhanceSelect==='function')return window.VMGEnhanceSelect(select,searchable);}
  var structured = document.createElement('div');
  structured.className='form-row';
  structured.innerHTML='<div class="form-field"><label for="vmg-enquiry-quantity">Quantity (MT)</label><input id="vmg-enquiry-quantity" type="number" min="0.001" step="any" inputmode="decimal" aria-describedby="vmg-enquiry-quantity-error"><label class="vmg-quantity-undecided"><input type="checkbox" id="vmg-enquiry-undecided"> <span>Not decided yet</span></label><span class="error" id="vmg-enquiry-quantity-error" aria-live="polite"></span></div><div class="form-field"><label for="vmg-enquiry-location">Delivery destination</label><input id="vmg-enquiry-location" maxlength="180" placeholder="City or port" aria-describedby="vmg-enquiry-location-error"><span class="error" id="vmg-enquiry-location-error" aria-live="polite"></span></div><div class="form-field"><label for="vmg-enquiry-frequency">Frequency</label><select id="vmg-enquiry-frequency"><option value="">Select frequency</option><option value="One-time">One-time</option><option value="Regular">Regular</option><option value="Not decided">Not decided</option></select></div>';
  var quantity=structured.querySelector('input[type=number]'), tradeLocation=structured.querySelector('#vmg-enquiry-location'), frequency=structured.querySelector('select');
  var undecided=structured.querySelector('#vmg-enquiry-undecided');
  var locationField=tradeLocation.closest('.form-field'), frequencyField=frequency.closest('.form-field');
  contextPanel.appendChild(materialField);contextPanel.appendChild(structured);
  form.insertBefore(contextPanel,messageFieldWrapper);
  form.querySelector('.form-header').appendChild(contextSummary);
  function tradeType(){return fields.type.value==='buyer'||fields.type.value==='seller';}
  function hasTradeContext(){return tradeType()||fields.type.value==='quotation';}
  function messageRequired(){return !tradeType()&&fields.type.value!=='callback';}
  function requireField(control, required){control.required=required;control.setAttribute('aria-required',String(required));}
  function syncQuantity(){quantity.disabled=!hasTradeContext()||undecided.checked;requireField(quantity,tradeType()&&!undecided.checked);if(quantity.disabled)valid(quantity);}
  function syncContext(){
    var trade=tradeType(), contextual=hasTradeContext();
    contextPanel.hidden=!contextual;
    materialInput.disabled=!contextual;otherMaterial.disabled=!contextual||materialInput.value!=='__other__';
    requireField(materialInput,trade);requireField(otherMaterial,trade&&materialInput.value==='__other__');
    requireField(tradeLocation,trade);tradeLocation.disabled=!trade;frequency.disabled=!trade;undecided.disabled=!contextual;
    locationField.hidden=!trade;frequencyField.hidden=!trade;
    materialField.querySelector('label[for="vmg-enquiry-material"]').textContent=trade?'Material *':'Material (optional)';
    otherWrap.querySelector('label').textContent=trade?'Specify material *':'Specify material (optional)';
    structured.querySelector('label[for="vmg-enquiry-quantity"]').textContent=trade?'Quantity (MT) *':'Quantity (MT) (optional)';
    syncQuantity();
    if(!trade){valid(materialInput);valid(otherMaterial);valid(tradeLocation);}
    otherWrap.hidden=materialInput.value!=='__other__';
    var selected=selectedMaterial(), matches=catalogueMaterials.filter(function(m){return m.name.toLowerCase()===selected.toLowerCase();});
    materialContext=matches.length===1?matches[0]:matches.find(function(m){return m.category.toLowerCase()===(params.get('category')||'').toLowerCase();})||null;
    contextSummary.replaceChildren();
    contextSummary.hidden=!contextual||!selected;
    if(!contextSummary.hidden){
      var name=document.createElement('strong');name.textContent='Selected material: '+selected;contextSummary.appendChild(name);
      if(materialContext){var details=document.createElement('div');details.textContent=materialContext.division+' / '+materialContext.category;contextSummary.appendChild(details);
      if(materialContext.specification){var spec=document.createElement('small');spec.textContent=materialContext.specification;contextSummary.appendChild(spec);}}
    }
    structured.querySelector('label[for="vmg-enquiry-location"]').textContent=fields.type.value==='seller'?'Loading location *':'Delivery destination *';
    structured.querySelector('label[for="vmg-enquiry-frequency"]').textContent=fields.type.value==='seller'?'Availability frequency (optional)':'Requirement frequency (optional)';
  }
  function loadMaterialContext(){
    var core=window.VMGSearchCore;
    var data=core&&typeof core.loadProducts==='function'?core.loadProducts():fetch('/assets/data/products.json').then(function(r){if(!r.ok)throw Error('Catalogue unavailable');return r.json();}).then(function(j){return j.products;});
    Promise.resolve(data).then(function(products){
      catalogueMaterials=products.flatMap(function(p){return (p.subproducts||[]).map(function(m){return {name:m.name,category:p.slug==='aluminum'?'Aluminium':p.name,division:p.division==='minerals'?'Minerals':'Metals',slug:p.slug,specification:m.specification};});});
      var current=selectedMaterial();materialList.replaceChildren(new Option('Select or change material',''));
      catalogueMaterials.forEach(function(m){var o=new Option(m.name,m.name);o.dataset.search=m.division+' '+m.category;materialList.appendChild(o);});
      materialList.appendChild(new Option('Other material / not listed','__other__'));
      if(current&&catalogueMaterials.some(function(m){return m.name===current;}))materialInput.value=current;
      else if(current){materialInput.value='__other__';otherMaterial.value=current;}
      enhanceSelect(materialInput,true);
      syncContext();syncMessageGuidance();
    }).catch(function(){if(!Array.from(materialInput.options).some(function(o){return o.value==='__other__';}))materialInput.appendChild(new Option('Other material / not listed','__other__'));enhanceSelect(materialInput,true);syncContext();});
  }
  materialInput.addEventListener('change',function(){valid(materialInput);valid(otherMaterial);syncMessageGuidance();if(materialInput.value==='__other__')otherMaterial.focus();});
  otherMaterial.addEventListener('input',function(){if(otherMaterial.value.trim())valid(otherMaterial);syncContext();});
  undecided.addEventListener('change',function(){syncQuantity();});
  tradeLocation.addEventListener('input',function(){if(tradeLocation.value.trim())valid(tradeLocation);});
  enhanceSelect(frequency,false);
  quantity.addEventListener('input',function(){if(quantity.validity.valid&&(!tradeType()||quantity.value||undecided.checked))valid(quantity);});
  function contextualPresets(type){
    if(!tradeType())return MESSAGE_PRESETS[type]||[];
    var seller=type==='seller',m=materialContext, mineral=m&&m.division==='Minerals', key=m?(m.slug+' '+m.name).toLowerCase():'';
    var common=seller?['Offered price and currency:','Delivery terms:','Shipment readiness:']:['Required delivery date:','Delivery terms:'];
    var specific=[];
    if(mineral){
      specific=seller?['Material grade:','Mesh / particle size:','Chemical composition:','Moisture content:','Source or origin:','Packaging:']:['Intended application:','Mesh / particle size:','Required chemical specifications:','Moisture requirement:','Packaging requirement:'];
      if(/foundry/.test(key))specific.push('AFS GFN (if required):','SiO₂ (%):');
      if(/glass/.test(key))specific.push('Fe₂O₃ (ppm):','SiO₂ (%):');
      if(/china clay|kaolin/.test(key))specific.push('Whiteness:');
      if(/silica/.test(key))specific.push('SiO₂ (%):');
      if(/quartz/.test(key))specific.push('Purity:','Iron content:');
      if(/ball clay/.test(key))specific.push('Plasticity:');
      if(/m-sand|manufactured sand/.test(key))specific.push('Grading:');
    }else{
      specific=seller?['Grade and composition:','Material condition:','Contamination:','Country of origin:']:['Required grade or specifications:'];
      if(/aluminum|aluminium|brass|ingots/.test(key))specific.push('Alloy composition:');
      if(/ingots/.test(key))specific.push('Purity:');
      if(/copper/.test(key))specific.push('Copper content:');
      if(/ferrous/.test(key))specific.push('Dimensions:');
      if(/stainless/.test(key))specific.push('Stainless steel grade (e.g. 304 or 316):');
    }
    if(!m)specific=['Material grade or specifications:','Material application or condition:'];
    return Array.from(new Set(specific.concat(common)));
  }
  function enquiryMessage(){
    var message=fields.message.value.trim();
    if(!hasTradeContext())return message||(fields.type.value==='callback'?'Callback requested. Please contact me using the phone number provided.':'');
    var lines=[];
    if(selectedMaterial())lines.push('Material: '+selectedMaterial());
    if(materialContext)lines.push('Division / category: '+materialContext.division+' / '+materialContext.category);
    if(undecided.checked)lines.push('Quantity (MT): Not decided yet');else if(quantity.value)lines.push('Quantity (MT): '+quantity.value);
    if(tradeType()&&tradeLocation.value.trim())lines.push((fields.type.value==='seller'?'Loading location: ':'Delivery destination: ')+tradeLocation.value.trim());
    if(tradeType()&&frequency.value)lines.push('Frequency: '+frequency.value);
    if(message)lines.push(message);
    return lines.join('\n');
  }
  var messageLabel = form.querySelector('label[for="message"]');

  // Keep the native textarea exactly where the original form expects it.
  // Recommendations belong to the heading row, not inside the text field.
  var messageHeading = document.createElement('div');
  messageHeading.className = 'vmg-message-heading';
  if (messageLabel) {
    messageLabel.parentNode.insertBefore(messageHeading, messageLabel);
    messageHeading.appendChild(messageLabel);
  }

  var recommendationsToggle = document.createElement('button');
  recommendationsToggle.type = 'button';
  recommendationsToggle.className = 'vmg-message-recommendations-toggle';
  recommendationsToggle.textContent = 'Recommendations';
  recommendationsToggle.setAttribute('aria-controls', 'vmg-message-recommendations');
  recommendationsToggle.setAttribute('aria-expanded', 'false');
  recommendationsToggle.setAttribute('aria-label', 'Show recommended messages');
  messageHeading.appendChild(recommendationsToggle);

  var messageSuggestions = document.createElement('div');
  messageSuggestions.className = 'vmg-message-suggestions';
  messageSuggestions.id = 'vmg-message-recommendations';
  messageSuggestions.setAttribute('role', 'group');
  messageSuggestions.setAttribute('aria-label', 'Suggested messages for your enquiry');
  messageSuggestions.hidden = true;
  messageHeading.appendChild(messageSuggestions);

  var messageHint = document.createElement('p');
  messageHint.className = 'vmg-message-hint';
  messageHint.id = 'vmg-message-hint';
  messageHint.hidden = true;
  if (messageFieldWrapper) messageFieldWrapper.appendChild(messageHint);

  // Start compact (roughly two lines) and grow with typed or suggested
  // content. After 280px, keep the form slim by scrolling within the field.
  var MESSAGE_MIN_HEIGHT = 76;
  var MESSAGE_MAX_HEIGHT = 280;
  function resizeMessageBox() {
    fields.message.style.height = MESSAGE_MIN_HEIGHT + 'px';
    var required = Math.ceil(fields.message.scrollHeight + 2);
    fields.message.style.height = Math.min(MESSAGE_MAX_HEIGHT, Math.max(MESSAGE_MIN_HEIGHT, required)) + 'px';
    fields.message.style.overflowY = required > MESSAGE_MAX_HEIGHT ? 'auto' : 'hidden';
  }
  fields.message.addEventListener('input', resizeMessageBox);
  window.addEventListener('resize', resizeMessageBox, { passive: true });
  form.addEventListener('reset', function () {
    window.requestAnimationFrame(resizeMessageBox);
  });

  function closeRecommendations(returnFocus) {
    messageSuggestions.hidden = true;
    recommendationsToggle.setAttribute('aria-expanded', 'false');
    recommendationsToggle.setAttribute('aria-label', 'Show recommended messages');
    if (returnFocus) recommendationsToggle.focus();
  }
  function openRecommendations() {
    if (recommendationsToggle.disabled) return;
    messageSuggestions.hidden = false;
    recommendationsToggle.setAttribute('aria-expanded', 'true');
    recommendationsToggle.setAttribute('aria-label', 'Hide recommended messages');
  }
  recommendationsToggle.addEventListener('click', function () {
    if (messageSuggestions.hidden) openRecommendations();
    else closeRecommendations(false);
  });
  fields.message.addEventListener('focus', function () { closeRecommendations(false); });
  document.addEventListener('pointerdown', function (event) {
    if (!messageSuggestions.hidden && !messageHeading.contains(event.target)) closeRecommendations(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !messageSuggestions.hidden) {
      event.preventDefault();
      closeRecommendations(true);
    }
  });

  function syncMessageGuidance() {
    var type = fields.type.value;
    if(!submitting)submit.textContent=tradeType()?'Submit Quote Request':'Submit';
    var callback = type === 'callback';
    requireField(fields.email,!callback);
    form.querySelector('label[for="emailID"]').textContent=callback?'Email ID (optional)':'Email ID *';
    if(callback&&!fields.email.value.trim())valid(fields.email);
    requireField(fields.message,messageRequired());
    fields.message.minLength=messageRequired()?10:0;
    if(messageLabel)messageLabel.textContent=tradeType()?'Message / Technical requirements (optional)':callback?'Message (optional)':'Message *';
    fields.message.placeholder = callback ? 'Optional: preferred callback time or topic' : 'Type your query here...';
    messageHint.hidden = !callback;
    messageHint.textContent = callback ? 'We can call you using the contact number above. No message is required.' : '';

    closeRecommendations(false);
    messageSuggestions.replaceChildren();
    syncContext();
    var presets = contextualPresets(type);
    recommendationsToggle.disabled = !presets.length;
    recommendationsToggle.title = presets.length ? 'Choose a suggested message' : 'Choose an enquiry type first';
    presets.forEach(function (copy) {
      var option = document.createElement('button');
      option.type = 'button';
      option.className = 'vmg-message-preset';
      option.textContent = copy;
      option.addEventListener('click', function () {
        var existing=fields.message.value;
        if(!existing.split('\n').some(function(line){return line.trim()===copy.trim()||line.trim().startsWith(copy.trim());})){
          var next=existing.trimEnd()+(existing.trim()?'\n':'')+copy;
          if(next.length<=3000)fields.message.value=next;
        }
        fields.message.dispatchEvent(new Event('input', { bubbles: true }));
        closeRecommendations(false);
        fields.message.focus();
      });
      messageSuggestions.appendChild(option);
    });
    if (presets.length) {
      var custom = document.createElement('button');
      custom.type = 'button';
      custom.className = 'vmg-message-preset vmg-message-custom';
      custom.textContent = 'Write my own message';
      custom.addEventListener('click', function () {
        // This action closes the dropdown and preserves any typed content.
        closeRecommendations(false);
        fields.message.focus();
      });
      messageSuggestions.appendChild(custom);
    }
    resizeMessageBox();
  }

  function emailOkay(value) { return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
  function validateAll() {
    var ok = true;
    var name = fields.fullName.value.trim(), email = fields.email.value.trim(), org = fields.organization.value.trim(), message = fields.message.value.trim();
    if (name.length < 2 || name.length > 80) { invalid(fields.fullName, 'Please enter your full name (2–80 characters).'); ok=false; } else valid(fields.fullName);
    if (!selectedCountry()) { invalid(fields.country, 'Please select a country.'); ok=false; } else valid(fields.country);
    if ((fields.type.value!=='callback'||email)&&!emailOkay(email)) { invalid(fields.email, 'Please enter a valid email address.'); ok=false; } else valid(fields.email);
    if (!fields.phone.value.trim()) { invalid(fields.phone, 'Please enter your phone number.'); ok=false; }
    else if (phoneConflict) { invalid(fields.phone, 'The number includes a different country code. Change Country first.'); ok=false; }
    else if (!phoneParts()) { invalid(fields.phone, 'Please enter a valid phone number for ' + (countryName() || 'the selected country') + '.'); ok=false; }
    else valid(fields.phone);
    if (org.length > 120) { invalid(fields.organization, 'Organization must be 120 characters or fewer.'); ok=false; } else valid(fields.organization);
    if (TYPE_VALUES.indexOf(fields.type.value) === -1) { invalid(fields.type, 'Please select an enquiry type.'); ok=false; } else valid(fields.type);
    if(tradeType()&&!materialInput.value){invalid(materialInput,'Please select a material.');ok=false;}else valid(materialInput);
    if(hasTradeContext()&&materialInput.value==='__other__'&&!otherMaterial.value.trim()){invalid(otherMaterial,'Please specify the material.');ok=false;}else valid(otherMaterial);
    if(hasTradeContext()&&!undecided.checked&&((tradeType()&&!quantity.value)||quantity.validity.badInput||(quantity.value&&(!quantity.validity.valid||Number(quantity.value)<=0)))){invalid(quantity,'Enter a positive quantity in MT or select Not decided yet.');ok=false;}else valid(quantity);
    if(tradeType()&&!tradeLocation.value.trim()){invalid(tradeLocation,fields.type.value==='seller'?'Please enter the loading location.':'Please enter the delivery destination.');ok=false;}else valid(tradeLocation);
    if(messageRequired()&&message.length<10){invalid(fields.message,'Please describe your enquiry in at least 10 characters.');ok=false;}
    else if (enquiryMessage().length > 3000) { invalid(fields.message, 'Please keep the combined enquiry details within 3000 characters.'); ok=false; } else valid(fields.message);
    if (!fields.privacy.checked) { invalid(fields.privacy, 'Please accept the privacy policy to continue.'); ok=false; } else valid(fields.privacy);
    if (!turnstileToken) { turnstileErrorSet('Please complete the security verification and try again.'); ok=false; } else turnstileErrorClear();
    return ok;
  }

  function showResult(message, kind) {
    if (!result) return;
    result.textContent = message || '';
    result.className = 'form-result' + (kind ? ' ' + kind : '');
  }

  function payload() {
    var parts = phoneParts();
    return Promise.all(selectedFiles.map(filePayload)).then(function (attachments) {
      return {
        source:'main', fullName:fields.fullName.value.trim(), fullname:fields.fullName.value.trim(),
        contact:parts.e164, contactNumber:parts.e164, phone:parts.e164, phoneE164:parts.e164,
        phoneDialCode:parts.dialCode, phoneNational:parts.national, phoneDisplay:parts.display, 'PHONE NUMBER':parts.display,
        email:fields.email.value.trim(), mailId:fields.email.value.trim(), country:countryName(), Country:countryName(),
        countryIso2:(selectedCountry() || {}).iso2 || '', organization:fields.organization.value.trim(),
        type:fields.type.value, message:enquiryMessage(), privacy:true,
        attachments:attachments, attachmentCount:attachments.length,
        website:fields.honeypot ? fields.honeypot.value : '', formStartedAt:Number(fields.startedAt.value || startedAt),
        submittedAt:new Date().toISOString(), page:window.location.href, 'cf-turnstile-response':turnstileToken
      };
    });
  }

  function send(data) {
    var config=window.AppConfig || {};
    // Preview dummy tokens must never reach the production business workflow.
    if(isPreview() && (!config.contactPreviewEndpoint || config.contactPreviewSecurityReady !== true)) return Promise.reject(new Error('Preview submission is unavailable until an isolated, server-validated test endpoint is configured. Your information has been retained.'));
    var endpoint = isPreview() ? config.contactPreviewEndpoint : (config.contactEndpoint || config.googleScriptUrl || '');
    if (!endpoint) return Promise.reject(new Error('Submission endpoint is not configured.'));
    if (!isPreview() && config.contactSecurityReady !== true) return Promise.reject(new Error('Server-side security and attachment handling are not deployed yet.'));
    return fetch(endpoint, { method:'POST', headers:{'Content-Type':'text/plain;charset=UTF-8','Accept':'application/json'}, body:JSON.stringify(data) }).then(function (response) {
      if (!response.ok) throw new Error('The server could not accept your message.');
      return response.json().catch(function () { return {}; });
    }).then(function (body) {
      if (!body || body.success !== true) throw new Error((body && body.message) || 'The server did not confirm your submission.');
      return body;
    });
  }

  function resetSuccess() {
    form.reset();
    startedAt = Date.now(); fields.startedAt.value = String(startedAt);
    selectedFiles = []; fields.attachments.value = ''; renderAttachments(); attachmentClear();
    fields.country.value = 'india'; fields.phone.value = ''; phoneConflict = false; syncCountry();
    fields.country.dispatchEvent(new Event('change', { bubbles:true }));
    fields.type.value = ''; fields.type.dispatchEvent(new Event('change', { bubbles:true }));
    materialInput.value='';otherMaterial.value='';undecided.checked=false;materialContext=null;materialInput.dispatchEvent(new Event('change',{bubbles:true}));frequency.dispatchEvent(new Event('change',{bubbles:true}));syncContext();
    resetTurnstile();
  }

  populateCountries();
  fields.startedAt.value = String(startedAt);
  fields.country.value = 'india';
  syncCountry();
  initEnhancedPhone();
  renderAttachments();
  renderTurnstile();

  fields.country.addEventListener('change', function () { valid(fields.country); syncCountry(); normalizePhoneInput(); });
  fields.phone.addEventListener('input', normalizePhoneInput);
  fields.phone.addEventListener('blur', normalizePhoneInput);
  fields.fullName.addEventListener('input', function(){ if (this.value.trim().length >= 2) valid(this); });
  fields.email.addEventListener('input', function(){ if (emailOkay(this.value.trim())||(fields.type.value==='callback'&&!this.value.trim())) valid(this); });
  fields.organization.addEventListener('input', function(){ if (this.value.trim().length <= 120) valid(this); });
  fields.message.addEventListener('input', function(){ if((!messageRequired()||this.value.trim().length>=10)&&enquiryMessage().length<=3000)valid(this); });
  fields.type.addEventListener('change', function(){ if(TYPE_VALUES.indexOf(this.value)!==-1) valid(this); syncMessageGuidance(); valid(fields.message); });
  syncMessageGuidance();
  loadMaterialContext();
  fields.privacy.addEventListener('change', function(){ if(this.checked) valid(this); });
  attachmentPicker.addEventListener('click', function(){ fields.attachments.click(); });
  fields.attachments.addEventListener('change', function(){ addAttachments(this.files); });

  form.addEventListener('submit', function (event) {
    event.preventDefault(); event.stopImmediatePropagation();
    if (submitting) return;
    showResult('', '');
    if (!validateAll()) {
      setSubmitState('error'); showResult('Please correct the highlighted fields.', 'error');
      var first=form.querySelector('[aria-invalid="true"]')||turnstileHost; if(first){var custom=customSelect(first);var focus=custom&&custom.querySelector('button')||first;focus.scrollIntoView({block:'center'});focus.focus({preventScroll:true});}
      window.setTimeout(function(){ setSubmitState('idle'); }, 280); return;
    }
    submitting = true; setSubmitState('loading'); showResult('Sending your message securely…', 'submitting');
    payload().then(send).then(function(){
      setSubmitState('success'); showResult('Thank you! Your message has been sent.', 'success'); resetSuccess(); showSuccessGlow();
      window.setTimeout(function(){ setSubmitState('idle'); }, 1800);
    }).catch(function(error){
      setSubmitState('error'); showResult(error && error.message ? error.message : 'Unable to send your message. Please try again.', 'error');
      resetTurnstile(); window.setTimeout(function(){ setSubmitState('idle'); }, 280);
    }).finally(function(){ submitting=false; });
  }, true);
})();

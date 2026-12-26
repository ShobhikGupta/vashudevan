(function () {
  'use strict';
  if (window.VMGFormSecurity) return;

  var actions = {
    main: 'contact_form',
    popup: 'popup_form',
    'website-feedback': 'feedback_form',
    'trade-updates-subscription': 'subscription_form'
  };
  var routes = {
    main: 'CONTACT US MESSAGES',
    popup: 'OPENING POP-UP MESSAGES',
    'website-feedback': 'FEEDBACK',
    'trade-updates-subscription': 'Trade Updates Subscription'
  };
  var previewHost = 'feature-vmg-chatbot-strobi-p.vashudevan.pages.dev';
  var apiRequest;
  var unavailable = 'Security verification is temporarily unavailable. Please try again.';

  function loadApi() {
    if (window.turnstile && typeof window.turnstile.render === 'function') return Promise.resolve(window.turnstile);
    if (apiRequest) return apiRequest;
    apiRequest = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      var timer = window.setTimeout(fail, 12000);
      function fail() {
        window.clearTimeout(timer);
        script.remove();
        reject(new Error(unavailable));
      }
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onerror = fail;
      script.onload = function () {
        if (!window.turnstile || typeof window.turnstile.render !== 'function') { fail(); return; }
        window.clearTimeout(timer);
        resolve(window.turnstile);
      };
      document.head.appendChild(script);
    }).catch(function (error) {
      apiRequest = null;
      throw error;
    });
    return apiRequest;
  }

  function challenge(form, host, sitekey, action) {
    return loadApi().then(function (api) {
      return new Promise(function (resolve, reject) {
        var createdHost = !host;
        if (createdHost) {
          host = document.createElement('div');
          host.className = 'vmg-form-verification';
          host.setAttribute('aria-label', 'Security verification');
          form.appendChild(host);
        }
        var finished = false;
        var widget;
        var timer = window.setTimeout(fail, 150000);
        function finish(error, token) {
          if (finished) return;
          finished = true;
          window.clearTimeout(timer);
          window.setTimeout(function () {
            if (widget != null) api.remove(widget);
            if (createdHost) host.remove();
          }, 0);
          if (error) reject(error);
          else resolve(token);
        }
        function fail() { finish(new Error('Security verification could not be completed. Please try again.')); }
        try {
          widget = api.render(host, {
            sitekey: sitekey,
            action: action,
            execution: 'execute',
            appearance: 'interaction-only',
            size: host.clientWidth < 300 ? 'compact' : 'flexible',
            theme: 'auto',
            'response-field': false,
            retry: 'never',
            callback: function (token) {
              if (!token || !form.isConnected) { fail(); return; }
              finish(null, token);
            },
            'error-callback': function () { fail(); return true; },
            'expired-callback': fail,
            'timeout-callback': fail,
            'unsupported-callback': fail
          });
          if (widget == null) { fail(); return; }
          api.execute(widget);
        } catch (_) { fail(); }
      });
    });
  }

  function submit(form, data, host) {
    var config = window.AppConfig || {};
    var hostname = window.location.hostname;
    var preview = hostname === previewHost;
    var production = hostname === 'vashudevan.com' || hostname === 'www.vashudevan.com';
    var action = actions[data.source];
    var sitekey = preview ? '1x00000000000000000000AA' :
      (config.formTurnstileSiteKey || (data.source === 'popup' ? config.popupTurnstileSiteKey : config.turnstileSiteKey));
    var endpoint = preview ? '/api/preview-form-verification' : (config.contactEndpoint || config.googleScriptUrl);

    if ((!preview && !production) || !action || !sitekey || !endpoint ||
        (production && config.publicFormSecurityReady !== true)) {
      return Promise.reject(new Error(unavailable));
    }

    return challenge(form, host, sitekey, action).then(function (token) {
      if (!form.isConnected) throw new Error(unavailable);
      var body = preview ? { 'cf-turnstile-response': token } : Object.assign({}, data, { 'cf-turnstile-response': token });
      return fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8', 'Accept': 'application/json' },
        body: JSON.stringify(body)
      });
    }).then(function (response) {
      if (!response.ok) throw new Error(unavailable);
      return response.json();
    }).then(function (body) {
      if (!body || body.success !== true || body.accepted === false || (preview && body.preview !== true)) {
        throw new Error((body && body.message) || 'The server did not confirm your submission. Please try again.');
      }
      if (!preview) {
        var routeMatches = body.routedTo === routes[data.source] ||
          (data.source === 'trade-updates-subscription' && body.routedTo === 'NEWSLETTER');
        var written = routeMatches && Number.isInteger(body.row) && body.row > 0 &&
          body.written !== false && body.duplicate !== true;
        var alreadySubscribed = data.source === 'trade-updates-subscription' &&
          routeMatches && body.duplicate === true && body.written === false;
        if (!written && !alreadySubscribed) {
          throw new Error('The server did not confirm that your submission was saved. Please contact VMG if this continues.');
        }
      }
      return body;
    });
  }

  window.VMGFormSecurity = {
    submit: submit,
    previewMessage: 'Preview verification passed. No submission was sent.'
  };
})();

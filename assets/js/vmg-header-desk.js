/* Shared VMG help desk: native modal with mobile bottom sheet / desktop anchored panel. */
(function(){
 'use strict';
 function init(){
  const brand=document.querySelector('.site-header.vmg-econship-header .vmg-nav-brand-row'),social=brand?.querySelector('.vmg-nav-socials'),nav=document.getElementById('site-nav'),toggle=brand?.querySelector('.nav-toggle');
  if(!brand||!social||!nav||!toggle||document.getElementById('vmg-header-desk')||!window.HTMLDialogElement?.prototype.showModal)return;
  const mobile=matchMedia('(max-width:991px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const paths={headset:'M3 14v-3a9 9 0 0 1 18 0v3M3 13h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1zM21 13h-2a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1zM21 18v1a3 3 0 0 1-3 3h-4',phone:'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.26a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.69A2 2 0 0 1 22 16.92z',mail:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm-2 3 10 6 10-6',chat:'M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.8A8.5 8.5 0 1 1 21 11.5z',help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4m.1 3h.01',chevron:'m9 6 6 6-6 6',close:'M6 6l12 12M18 6 6 18'};
  function icon(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.65');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',paths[name]);s.append(p);return s;}
  function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
  function button(cls,label,ico){const b=node('button',cls);b.type='button';b.setAttribute('aria-label',label);b.append(icon(ico));return b;}
  const trigger=button('vmg-header-desk','VMG Help Desk','headset');trigger.id='vmg-header-desk';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','vmg-desk-dialog');trigger.setAttribute('aria-expanded','false');trigger.title='Help & support';
  const dialog=node('dialog','vmg-desk-dialog');dialog.id='vmg-desk-dialog';dialog.setAttribute('aria-labelledby','vmg-desk-title');
  const panel=node('section','vmg-desk-panel'),close=button('vmg-desk-close','Close help and support','close'),handle=node('div','vmg-desk-handle'),head=node('div','vmg-desk-heading');const title=node('h2',null,'Help & support');title.id='vmg-desk-title';head.append(title,node('p',null,'Connect with the VMG team.'));panel.append(close,handle,head);
  const items=[['headset','Contact Us','/contact-us/'],['help','Frequently Asked Questions','/faq/'],['phone','Call VMG','tel:+919879208178'],['chat','WhatsApp','https://wa.me/919879208178?text=Hello%2C%20I%20visited%20your%20website%20and%20want%20to%20know%20more.'],['mail','Email Us','mailto:exim@vashudevan.com']];
  const list=node('div','vmg-desk-links');
  items.forEach(([ico,label,url])=>{const a=node('a','vmg-desk-row');a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';}const lead=ico==='chat'?node('img'):icon(ico);if(ico==='chat'){lead.src='/assets/img/social/whatsapp.svg';lead.alt='';}a.append(lead,node('span',null,label),icon('chevron'));a.addEventListener('click',()=>dismiss(false));list.append(a);});
  panel.append(list);dialog.append(panel);document.body.append(dialog);
  let pending=false,closing=false,timer=0,observer=null,returnFocus=null;
  function place(){
   if(mobile.matches){if(trigger.parentNode!==brand)brand.insertBefore(trigger,toggle);}
   else if(trigger.parentNode!==social)social.insertBefore(trigger,social.firstChild);
   if(!mobile.matches){const r=trigger.getBoundingClientRect();dialog.style.setProperty('--desk-top',Math.max(8,Math.min(r.bottom+10,innerHeight-100))+'px');dialog.style.setProperty('--desk-right',Math.max(16,innerWidth-r.right)+'px');}
  }
  function cleanup(restore){clearTimeout(timer);closing=false;dialog.classList.remove('is-closing');if(dialog.open)dialog.close();trigger.setAttribute('aria-expanded','false');document.body.classList.remove('vmg-desk-open');if(restore)(returnFocus?.isConnected&&returnFocus.getClientRects().length?returnFocus:trigger).focus({preventScroll:true});}
  function dismiss(restore=true){if(!dialog.open||closing)return;closing=true;if(reduce.matches){cleanup(restore);return;}dialog.classList.add('is-closing');timer=setTimeout(()=>cleanup(restore),230);}
  function show(){
   if(observer){observer.disconnect();observer=null;}clearTimeout(timer);pending=false;
   if(dialog.open||document.querySelector('.opening-popup-overlay, .vmg-c2-mega:not([hidden])')){document.body.classList.remove('vmg-desk-open');return;}
   place();document.body.classList.add('vmg-desk-open');dialog.showModal();trigger.setAttribute('aria-expanded','true');close.focus({preventScroll:true});
  }
  function request(e){
   e.preventDefault();e.stopPropagation();if(pending||dialog.open)return;
   returnFocus=trigger;pending=true;document.body.classList.add('vmg-desk-open');
   if(nav.classList.contains('open'))toggle.click();
   if(nav.dataset.vmgReveal==='opening'||nav.dataset.vmgReveal==='closing'||document.body.classList.contains('vmg-reveal-hold')){
    observer=new MutationObserver(()=>{if(nav.dataset.vmgReveal==='closed')show();});observer.observe(nav,{attributes:true,attributeFilter:['data-vmg-reveal']});timer=setTimeout(show,550);
   }else show();
  }
  trigger.addEventListener('click',request);
  document.addEventListener('click',e=>{const a=e.target.closest?.('.vmg-mobile-desk');if(a)request(e);},true);
  close.addEventListener('click',()=>dismiss());dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss();});
  let start=null;handle.addEventListener('touchstart',e=>{start=e.touches[0].clientY;},{passive:true});handle.addEventListener('touchend',e=>{if(start!==null&&e.changedTouches[0].clientY-start>45)dismiss();start=null;},{passive:true});
  dialog.addEventListener('close',()=>{document.body.classList.remove('vmg-desk-open');trigger.setAttribute('aria-expanded','false');});
  place();window.addEventListener('resize',place,{passive:true});window.addEventListener('scroll',()=>{if(dialog.open&&!mobile.matches)place();},{passive:true});mobile.addEventListener?.('change',place);
  document.body.classList.add('vmg-desk-installed');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Shared VMG help desk: native modal with mobile bottom sheet / desktop anchored panel. */
(function(){
 'use strict';
 function init(){
  const brand=document.querySelector('.site-header.vmg-econship-header .vmg-nav-brand-row'),social=brand?.querySelector('.vmg-nav-socials'),nav=document.getElementById('site-nav'),toggle=brand?.querySelector('.nav-toggle');
  if(!brand||!social||!nav||!toggle||document.getElementById('vmg-desk-dialog')||!window.HTMLDialogElement?.prototype.showModal)return;
  const mobile=matchMedia('(max-width:991px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const paths={headset:'M3 14v-3a9 9 0 0 1 18 0v3M3 13h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1zM21 13h-2a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1zM21 18v1a3 3 0 0 1-3 3h-4',phone:'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.26a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.69A2 2 0 0 1 22 16.92z',mail:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm-2 3 10 6 10-6',chat:'M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.8A8.5 8.5 0 1 1 21 11.5z',help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4m.1 3h.01',chevron:'m9 6 6 6-6 6',close:'M6 6l12 12M18 6 6 18'};
  function icon(name){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.65');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',paths[name]);s.append(p);return s;}
  function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
  function button(cls,label,ico){const b=node('button',cls);b.type='button';b.setAttribute('aria-label',label);b.append(icon(ico));return b;}
  const existing=document.getElementById('vmg-header-desk');
  if(!existing)return;
  const trigger=existing;trigger.id='vmg-header-desk';trigger.setAttribute('aria-expanded','false');
  const label=node('span','vmg-desk-trigger-label','Support'),arrow=icon('chevron');arrow.classList.add('vmg-desk-trigger-chevron');if(!existing)trigger.append(label,arrow);
  const dialog=node('dialog','vmg-desk-dialog');dialog.id='vmg-desk-dialog';dialog.setAttribute('aria-labelledby','vmg-desk-title');
  const dropdown=node('div','vmg-desk-dropdown');dropdown.id='vmg-desk-dropdown';dropdown.hidden=true;dropdown.setAttribute('role','region');dropdown.setAttribute('aria-labelledby','vmg-desk-title');
  const panel=node('section','vmg-desk-panel'),close=button('vmg-desk-close','Close help and support','close'),handle=node('div','vmg-desk-handle'),head=node('div','vmg-desk-heading');const title=node('h2',null,'Help & support');title.id='vmg-desk-title';head.append(title);panel.append(close,handle,head);
  const groups=[['Connect with VMG',[
   ['phone','Call VMG','tel:+919879208178','+91 98792 08178'],
   ['chat','WhatsApp','https://wa.me/919879208178?text=Hello%2C%20I%20visited%20your%20website%20and%20want%20to%20know%20more.','Chat with our team'],
   ['mail','Email Us','mailto:exim@vashudevan.com','exim@vashudevan.com']
  ]],['Information & assistance',[
   ['headset','Contact Us','/contact-us/',''],
   ['help','Frequently Asked Questions','/faq/','']
  ]]];
  const list=node('div','vmg-desk-links');
  groups.forEach(([heading,items])=>{
   const group=node('div','vmg-desk-group');group.append(node('p','vmg-desk-group-label',heading));
   items.forEach(([ico,name,url,detail])=>{
    const a=node('a','vmg-desk-row');a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';}
    const lead=ico==='chat'?node('img'):icon(ico);if(ico==='chat'){lead.src='/assets/img/social/whatsapp.svg';lead.alt='';}
    const copy=node('span','vmg-desk-row-copy');copy.append(node('span','vmg-desk-row-label',name));if(detail)copy.append(node('small','vmg-desk-row-detail',detail));
    a.append(lead,copy,icon('chevron'));a.addEventListener('click',()=>{if(mobile.matches)dismiss(false);else hideDesktop(false);});group.append(a);
   });list.append(group);
  });
  panel.append(list);dialog.append(panel);document.body.append(dialog,dropdown);
  // Share the same desktop shade as Market and Resources, including while
  // the catalogue data is still loading.
  if(!document.querySelector('body>.vmg-c2-desktop-shade')){const shade=node('div','vmg-c2-desktop-shade');shade.setAttribute('aria-hidden','true');document.body.append(shade);}
  let pending=false,closing=false,timer=0,observer=null,returnFocus=null,hoverTimer=0,leaveTimer=0,desktopOpen=false,pinned=false;
  const canHover=matchMedia('(hover:hover) and (pointer:fine)');
  function blocked(){return !!document.querySelector('.opening-popup-overlay, .vmg-c2-mega:not([hidden]), .vmg-c2-small-menu:not([hidden])')||nav.classList.contains('open')||document.body.classList.contains('vmg-reveal-hold');}
  function positionDropdown(){
   const r=trigger.getBoundingClientRect(),width=Math.min(326,innerWidth-32);
   dropdown.style.setProperty('--desk-left',Math.round(Math.max(16,Math.min(r.left,innerWidth-width-16)))+'px');
   dropdown.style.setProperty('--desk-top',Math.round(r.bottom+8)+'px');
  }
  function clearHover(){clearTimeout(hoverTimer);clearTimeout(leaveTimer);}
  function hideDesktop(restore=false){
   clearHover();if(!desktopOpen)return;desktopOpen=false;pinned=false;dropdown.hidden=true;trigger.setAttribute('aria-expanded','false');document.body.classList.remove('vmg-desk-open');if(restore)trigger.focus({preventScroll:true});
  }
  function showDesktop(focus=false){
   if(mobile.matches)return;document.dispatchEvent(new Event('vmg:desktop-nav-close'));if(blocked())return;clearHover();
   if(panel.parentNode!==dropdown)dropdown.append(panel);positionDropdown();
   dropdown.hidden=false;desktopOpen=true;document.body.classList.add('vmg-desk-open');trigger.setAttribute('aria-expanded','true');
   if(focus)list.querySelector('a')?.focus({preventScroll:true});
  }
  function place(){
   if(mobile.matches){
    hideDesktop();if(panel.parentNode!==dialog)dialog.append(panel);
    trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',dialog.id);
   }else{
    if(dialog.open){clearTimeout(timer);closing=false;dialog.classList.remove('is-closing');dialog.close();trigger.setAttribute('aria-expanded','false');document.body.classList.remove('vmg-desk-open');}
    if(panel.parentNode!==dropdown)dropdown.append(panel);trigger.removeAttribute('aria-haspopup');trigger.setAttribute('aria-controls',dropdown.id);if(desktopOpen)positionDropdown();
   }
  }
  function cleanup(restore){clearTimeout(timer);closing=false;dialog.classList.remove('is-closing');if(dialog.open)dialog.close();trigger.setAttribute('aria-expanded','false');document.body.classList.remove('vmg-desk-open');if(restore)(returnFocus?.isConnected&&returnFocus.getClientRects().length?returnFocus:trigger).focus({preventScroll:true});}
  function dismiss(restore=true){if(!dialog.open||closing)return;closing=true;if(reduce.matches){cleanup(restore);return;}dialog.classList.add('is-closing');timer=setTimeout(()=>cleanup(restore),230);}
  function show(){
   if(observer){observer.disconnect();observer=null;}clearTimeout(timer);pending=false;
   if(!mobile.matches||dialog.open||blocked()){document.body.classList.remove('vmg-desk-open');return;}
   place();document.body.classList.add('vmg-desk-open');dialog.showModal();trigger.setAttribute('aria-expanded','true');close.focus({preventScroll:true});
  }
  function request(e){
   e.preventDefault();e.stopPropagation();
   if(!mobile.matches){if(desktopOpen&&pinned){hideDesktop(e.detail===0);return;}pinned=true;showDesktop(e.detail===0);return;}
   if(pending||dialog.open)return;returnFocus=trigger;pending=true;document.body.classList.add('vmg-desk-open');
   if(nav.classList.contains('open'))toggle.click();
   if(nav.dataset.vmgReveal==='opening'||nav.dataset.vmgReveal==='closing'||document.body.classList.contains('vmg-reveal-hold')){
    observer=new MutationObserver(()=>{if(nav.dataset.vmgReveal==='closed')show();});observer.observe(nav,{attributes:true,attributeFilter:['data-vmg-reveal']});timer=setTimeout(show,550);
   }else show();
  }
  function scheduleLeave(){clearTimeout(leaveTimer);leaveTimer=setTimeout(()=>{if(!pinned&&!dropdown.matches(':hover')&&!trigger.matches(':hover')&&!dropdown.contains(document.activeElement))hideDesktop();},250);}
  trigger.addEventListener('pointerenter',e=>{if(mobile.matches||e.pointerType==='touch')return;clearHover();hoverTimer=setTimeout(()=>showDesktop(),80);});
  trigger.addEventListener('pointerleave',()=>{clearTimeout(hoverTimer);if(!mobile.matches)scheduleLeave();});
  dropdown.addEventListener('pointerenter',()=>clearTimeout(leaveTimer));dropdown.addEventListener('pointerleave',scheduleLeave);
  document.addEventListener('vmg:desktop-support-close',()=>hideDesktop());
  trigger.addEventListener('click',request);
  trigger.addEventListener('keydown',e=>{if(!mobile.matches&&e.key==='ArrowDown'){e.preventDefault();pinned=true;showDesktop(true);}});
  document.addEventListener('pointerdown',e=>{if(desktopOpen&&!trigger.contains(e.target)&&!dropdown.contains(e.target))hideDesktop();},true);
  document.addEventListener('focusin',e=>{if(desktopOpen&&!trigger.contains(e.target)&&!dropdown.contains(e.target))hideDesktop();});
  document.addEventListener('keydown',e=>{if(desktopOpen&&e.key==='Escape'){e.preventDefault();hideDesktop(true);}});
  document.addEventListener('click',e=>{const a=e.target.closest?.('.vmg-mobile-desk');if(a)request(e);},true);
  close.addEventListener('click',()=>dismiss());dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss();});
  let start=null;handle.addEventListener('touchstart',e=>{start=e.touches[0].clientY;},{passive:true});handle.addEventListener('touchend',e=>{if(start!==null&&e.changedTouches[0].clientY-start>45)dismiss();start=null;},{passive:true});
  dialog.addEventListener('close',()=>{if(!desktopOpen){document.body.classList.remove('vmg-desk-open');trigger.setAttribute('aria-expanded','false');}});
  place();window.addEventListener('resize',place,{passive:true});window.addEventListener('scroll',()=>{if(desktopOpen)positionDropdown();},{passive:true});mobile.addEventListener?.('change',()=>{clearHover();place();});
  document.body.classList.add('vmg-desk-installed');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

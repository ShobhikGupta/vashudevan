(function () {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const header = document.querySelector('.site-header');
  const submenuParents = document.querySelectorAll('.site-nav .has-submenu');
  const yearEl = document.getElementById('year');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  function closeMenu() {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.classList.remove('open');
    document.body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    submenuParents.forEach(function (parent) {
      parent.classList.remove('open');
      const link = parent.querySelector(':scope > a');
      const submenu = parent.querySelector('.submenu');
      if (link) link.setAttribute('aria-expanded', 'false');
      if (submenu) submenu.style.maxHeight = '';
    });
  }

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 4);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  if (toggle && nav) {
    toggle.addEventListener('pointerdown', function () {
      toggle.classList.add('is-pressed');
    });

    toggle.addEventListener('pointerup', function () {
      toggle.classList.remove('is-pressed');
    });

    toggle.addEventListener('pointercancel', function () {
      toggle.classList.remove('is-pressed');
    });

    toggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      document.body.classList.toggle('menu-open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Close menu when clicking on overlay background or outside drawer
  document.addEventListener('click', function (e) {
    if (nav && toggle && nav.classList.contains('open')) {
      // If clicking exactly the nav (which now has the ::before overlay) 
      // or if clicking outside both the nav and the toggle
      if (e.target === nav || (!nav.contains(e.target) && !toggle.contains(e.target))) {
        closeMenu();
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeMenu();
    }
  });

  // Mobile submenu toggle with smooth accordion animation
  submenuParents.forEach(function (parent) {
    const link = parent.querySelector(':scope > a');
    const submenu = parent.querySelector('.submenu');
    
    if (link && submenu) {
      link.setAttribute('aria-haspopup', 'true');
      link.setAttribute('aria-expanded', 'false');

      link.addEventListener('click', function (e) {
        if (window.matchMedia('(max-width: 991px)').matches) {
          e.preventDefault();
          
          // Toggle the open class
          const isOpening = !parent.classList.contains('open');
          parent.classList.toggle('open');
          link.setAttribute('aria-expanded', isOpening ? 'true' : 'false');
          
          // Remove any active state from parent link when submenu opens
          if (isOpening) {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
          }
          
          // Calculate the actual height needed for smooth animation
          if (isOpening) {
            // Opening: measure the content height
            submenu.style.maxHeight = 'none';
            const contentHeight = submenu.scrollHeight;
            submenu.style.maxHeight = '0';
            
            // Force reflow
            submenu.offsetHeight;
            
            // Animate to the calculated height
            submenu.style.maxHeight = contentHeight + 'px';
            
            // Clean up after animation
            setTimeout(() => {
              if (parent.classList.contains('open')) {
                submenu.style.maxHeight = 'none';
              }
            }, 300);
          } else {
            // Closing: animate to 0 height
            submenu.style.maxHeight = submenu.scrollHeight + 'px';
            
            // Force reflow
            submenu.offsetHeight;
            
            // Animate to 0
            submenu.style.maxHeight = '0px';
          }
        }
      });
    }
  });

  // Enhanced smooth scrolling for navigation links and anchor links
  function initSmoothScrolling() {
    // Handle all anchor links (both internal and external)
    document.querySelectorAll('a[href^="#"]').forEach(function(link) {
      link.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
          e.preventDefault();
          
          closeMenu();
          
          // Calculate offset for sticky header
          const headerHeight = 80; // Approximate header height
          const targetPosition = targetElement.offsetTop - headerHeight;
          
          // Smooth scroll to target
          window.scrollTo({
            top: targetPosition,
            behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
          });
        }
      });
    });

    // Handle navigation links to other pages with smooth scroll to sections
    document.querySelectorAll('a[href*="#"]').forEach(function(link) {
      const href = link.getAttribute('href');
      if (href.includes('.html#')) {
        link.addEventListener('click', function(e) {
          const [pageUrl, sectionId] = href.split('#');
          const currentPage = window.location.pathname.split('/').pop() || 'index.html';
          const targetPage = pageUrl.split('/').pop();
          
          // If it's the same page, handle smooth scroll
          if (currentPage === targetPage) {
            e.preventDefault();
            const targetElement = document.getElementById(sectionId);
            if (targetElement) {
              const headerHeight = 80;
              const targetPosition = targetElement.offsetTop - headerHeight;
              window.scrollTo({
                top: targetPosition,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
              });
            }
          }
        });
      }
    });
  }

  // Initialize smooth scrolling when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSmoothScrolling);
  } else {
    initSmoothScrolling();
  }

  // Back to top visibility/click behaviour is owned globally by vmg-help.js.

  // Hero Carousel functionality
  function initHeroCarousel() {
    const carousel = document.querySelector('.hero-carousel');
    if (!carousel) return;
    
    // Prevent multiple initializations
    if (carousel.dataset.initialized === 'true') {
      return;
    }
    carousel.dataset.initialized = 'true';

    const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
    const indicators = Array.from(carousel.querySelectorAll('.indicator'));
    const prevBtn = carousel.querySelector('.carousel-prev');
    const nextBtn = carousel.querySelector('.carousel-next');
    const currentSlideSpan = carousel.querySelector('.current-slide');
    const totalSlidesSpan = carousel.querySelector('.total-slides');

    let currentSlide = 0;
    let heroTransitionTimer = null;
    let queuedHeroSlide = null;
    const discoveryHero = carousel.classList.contains('vmg-discovery-hero');
    const totalSlides = slides.length;
    let autoPlayTimer = null;
    let isHovering = false;
    let dragState = null;
    const slideDuration = discoveryHero ? 4000 : 6800;
    const imageViewport = carousel.querySelector('.carousel-container');
    const finePointer = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
    let clockStart = 0, clockElapsed = 0, userPaused = false, cursor = null, ring = null, cursorFrame = 0, pauseBtn = null;
    function updateRing() {
      if (!ring) return;
      const elapsed = autoPlayTimer ? performance.now() - clockStart : clockElapsed;
      ring.style.strokeDashoffset = String(100 * (1 - Math.min(1, elapsed / slideDuration)));
    }
    function hideCursor() {
      if (!cursor) return;
      cursor.classList.remove('is-visible');
      carousel.classList.remove('vmg-cursor-active');
      cancelAnimationFrame(cursorFrame); cursorFrame = 0;
    }
    function cursorTick() {
      updateRing();
      if (cursor && cursor.classList.contains('is-visible')) cursorFrame = requestAnimationFrame(cursorTick);
      else cursorFrame = 0;
    }
    function interactiveTarget(target) {
      return !!target.closest('a,button,input,select,textarea,[contenteditable],.vmg-hero-search-slot,.vmg-hero-shortcuts,.hero-utility,.vmg-hero-action-zone');
    }
    function fitHero() {
      if (!discoveryHero || !imageViewport) return;
      const top = Math.max(0, carousel.getBoundingClientRect().top + window.scrollY);
      const fixed = carousel.querySelector('.vmg-hero-fixed');
      const inner = carousel.querySelector('.vmg-hero-fixed-inner');
      const actions = carousel.querySelector('.vmg-hero-action-zone');
      if (!fixed || !inner || !actions) return;
      const actionHeight = Math.max(64, actions.offsetHeight);
      const available = window.innerHeight - top - actionHeight - 8;
      if (window.innerWidth >= 992) {
        const minHeight = Math.max(320, inner.offsetHeight + 94);
        carousel.style.setProperty('--vmg-fit-hero-height', Math.max(minHeight, available) + 'px');
        const headline=inner.querySelector('.vmg-hero-main-title');
        if(headline){
          const titleRect=headline.getBoundingClientRect(),imageRect=imageViewport.getBoundingClientRect();
          carousel.style.setProperty('--vmg-headline-top',(titleRect.top-imageRect.top)+'px');
          carousel.style.setProperty('--vmg-headline-height',titleRect.height+'px');
        }
      } else {
        const remaining = available - fixed.offsetHeight;
        carousel.style.setProperty('--vmg-fit-mobile-height', Math.max(270, remaining) + 'px');
      }
    }
    if (discoveryHero && imageViewport) {
      cursor = document.createElement('span');
      cursor.className = 'vmg-hero-cursor';
      cursor.setAttribute('aria-hidden','true');
      cursor.innerHTML = '<svg viewBox="0 0 60 60" fill="none"><circle cx="30" cy="30" r="28" class="vmg-cursor-track"/><circle cx="30" cy="30" r="28" pathLength="100" class="vmg-cursor-ring" transform="rotate(-90 30 30)"/><path class="vmg-cursor-chevron" d="M27 23l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      imageViewport.appendChild(cursor);
      ring = cursor.querySelector('.vmg-cursor-ring');
      carousel.addEventListener('pointermove', e => {
        const r = imageViewport.getBoundingClientRect();
        if (!finePointer.matches || e.pointerType !== 'mouse' || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom || interactiveTarget(e.target) || document.body.classList.contains('vmg-global-search-open')) { hideCursor(); return; }
        const x = e.clientX-r.left, y = e.clientY-r.top;
        cursor.style.left = Math.min(r.width-31,Math.max(31,x))+'px';
        cursor.style.top = Math.min(r.height-31,Math.max(31,y))+'px';
        cursor.dataset.direction = x < r.width/2 ? 'previous' : 'next';
        cursor.classList.add('is-visible'); carousel.classList.add('vmg-cursor-active');
        if (!cursorFrame) cursorFrame=requestAnimationFrame(cursorTick);
      });
      carousel.addEventListener('pointerleave', hideCursor);
      finePointer.addEventListener('change',hideCursor);
      carousel.addEventListener('click', e => {
        if (!finePointer.matches || !cursor.classList.contains('is-visible') || interactiveTarget(e.target) || document.body.classList.contains('vmg-global-search-open')) return;
        const r=imageViewport.getBoundingClientRect();
        if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right) return;
        if(e.clientX-r.left<r.width/2) prevSlide(); else nextSlide();
        restartAutoPlay();
      });
      const progress = carousel.querySelector('.hero-progress');
      if (progress) {
        pauseBtn=document.createElement('button'); pauseBtn.type='button'; pauseBtn.className='vmg-hero-pause';
        pauseBtn.setAttribute('aria-label','Pause slideshow'); pauseBtn.setAttribute('aria-pressed','false'); pauseBtn.textContent='Ⅱ';
        progress.appendChild(pauseBtn);
        pauseBtn.addEventListener('click',()=>{
          userPaused=!userPaused; pauseBtn.setAttribute('aria-pressed',String(userPaused));
          pauseBtn.setAttribute('aria-label',userPaused?'Play slideshow':'Pause slideshow');
          pauseBtn.textContent=userPaused?'▶':'Ⅱ';
          if(userPaused)stopAutoPlay(); else startAutoPlay();
        });
      }
      let zoomFrame=0;
      const mobileMotion=window.matchMedia('(max-width: 991px) and (prefers-reduced-motion: no-preference)');
      function updatePhotoZoom(){
        zoomFrame=0;
        const r=imageViewport.getBoundingClientRect();
        const header=document.querySelector('.site-header');
        const top=header?Math.max(0,header.getBoundingClientRect().bottom):0;
        const progress=mobileMotion.matches?Math.max(0,Math.min(1,(top-r.top)/Math.max(1,r.height))):0;
        carousel.style.setProperty('--vmg-mobile-scroll-zoom',(1+0.055*progress).toFixed(4));
      }
      function schedulePhotoZoom(){if(!zoomFrame)zoomFrame=requestAnimationFrame(updatePhotoZoom);}
      window.addEventListener('scroll',schedulePhotoZoom,{passive:true});
      window.addEventListener('resize',schedulePhotoZoom,{passive:true});
      mobileMotion.addEventListener('change',schedulePhotoZoom);
      schedulePhotoZoom();
      window.addEventListener('resize',fitHero);
      window.addEventListener('load',fitHero,{once:true});
      if(document.fonts)document.fonts.ready.then(fitHero);
      if(window.ResizeObserver){const ro=new ResizeObserver(fitHero);const inner=carousel.querySelector('.vmg-hero-fixed-inner');if(inner)ro.observe(inner);}
      requestAnimationFrame(fitHero);
    }

    if (!totalSlides) return;

    function getLoopedIndex(index) {
      return (index + totalSlides) % totalSlides;
    }

    function resetSlideStyle(slide) {
      slide.classList.remove('is-dragging');
      slide.style.opacity = '';
      slide.style.transform = '';
      slide.style.transition = '';
      slide.style.zIndex = '';
    }

    function resetIndicator(indicator) {
      indicator.classList.remove('active');
      indicator.style.animation = 'none';
      indicator.offsetHeight;
      indicator.style.animation = '';
    }

    function animateHeroButtons(slide) {
      if (prefersReducedMotion.matches) return;
      const heroBtns = slide.querySelectorAll('.hero-btn');
      heroBtns.forEach((btn, btnIndex) => {
        btn.classList.remove('animate');
        btn.offsetHeight;
        setTimeout(() => {
          if (slide.classList.contains('active')) {
            btn.classList.add('animate');
          }
        }, 180 + (btnIndex * 90));
      });
    }

    // Set total slides count
    if (totalSlidesSpan) {
      totalSlidesSpan.textContent = String(totalSlides).padStart(2, '0');
    }

    // Function to show specific slide
    function showSlide(index, direction) {
      index = getLoopedIndex(index);
      if (discoveryHero && heroTransitionTimer !== null) { queuedHeroSlide = {index, direction}; return; }
      const previousIndex = currentSlide;
      const motionDirection = direction || (index < previousIndex ? -1 : 1);
      carousel.dataset.motionDirection = motionDirection < 0 ? 'backward' : 'forward';
      const animate = discoveryHero && previousIndex !== index && !prefersReducedMotion.matches;
      clearTimeout(heroTransitionTimer);
      heroTransitionTimer = null;
      slides.forEach(slide => slide.classList.remove('vmg-slide-enter','vmg-slide-exit'));
      slides.forEach(slide => {
        slide.classList.remove('active');
        resetSlideStyle(slide);
      });
      indicators.forEach(resetIndicator);

      // Add active class to current slide and indicator
      if (slides[index]) {
        slides[index].classList.add('active');
        animateHeroButtons(slides[index]);
      }
      if (indicators[index]) {
        indicators[index].classList.add('active');
        if (!prefersReducedMotion.matches) {
          indicators[index].style.animation = `progressBar ${slideDuration}ms linear forwards`;
        }
      }

      // Update counter
      if (currentSlideSpan) {
        currentSlideSpan.textContent = String(index + 1).padStart(2, '0');
      }

      currentSlide = index;
      carousel.querySelectorAll('.vmg-hero-action-pair').forEach(pair => {
        const pairIndex = Number(pair.dataset.actionSlide) - 1;
        const active = pairIndex === index;
        const exiting = animate && pairIndex === previousIndex;
        pair.classList.remove('vmg-pair-enter', 'vmg-pair-exit');
        pair.hidden = !(active || exiting);
        pair.inert = !active;
        pair.setAttribute('aria-hidden', String(!active));
        if (exiting) pair.classList.add('vmg-pair-exit');
        if (active && animate) pair.classList.add('vmg-pair-enter');
      });
      slides.forEach((slide, i) => {
        if (carousel.classList.contains('vmg-discovery-hero')) {
          slide.setAttribute('aria-hidden', String(i !== index));
          slide.inert = i !== index;
        }
      });
      if (animate) {
        slides[previousIndex].classList.add('vmg-slide-exit');
        slides[index].classList.add('vmg-slide-enter');
        heroTransitionTimer = window.setTimeout(() => {
          slides.forEach(slide => slide.classList.remove('vmg-slide-enter','vmg-slide-exit'));
          carousel.querySelectorAll('.vmg-hero-action-pair').forEach(pair => {
            pair.hidden = Number(pair.dataset.actionSlide) !== currentSlide + 1;
            pair.classList.remove('vmg-pair-enter', 'vmg-pair-exit');
          });
          carousel.style.removeProperty('--vmg-swipe-exit-start');carousel.style.removeProperty('--vmg-swipe-enter-start');
          heroTransitionTimer = null;
          const queued = queuedHeroSlide;
          queuedHeroSlide = null;
          if (queued !== null && queued.index !== currentSlide) { showSlide(queued.index, queued.direction); restartAutoPlay(); }
        }, 780);
      }
    }

    // Function to go to next slide
    function nextSlide() {
      showSlide(currentSlide + 1, 1);
    }

    // Function to go to previous slide
    function prevSlide() {
      showSlide(currentSlide - 1, -1);
    }

    // Function to start auto-play
    function startAutoPlay() {
      stopAutoPlay();
      if (userPaused || prefersReducedMotion.matches || document.hidden || dragState || (!discoveryHero && isHovering) || (carousel.contains(document.activeElement) && !document.activeElement.closest('.carousel-nav,.carousel-indicators,.vmg-hero-pause')) || document.body.classList.contains('vmg-global-search-open')) return;
      clockStart=performance.now();clockElapsed=0;
      if(discoveryHero && indicators[currentSlide]){const i=indicators[currentSlide];i.style.animation='none';void i.offsetWidth;i.style.animation=`progressBar ${slideDuration}ms linear forwards`;i.style.animationPlayState='running';}
      updateRing();

      autoPlayTimer = window.setTimeout(() => {
        nextSlide();
        startAutoPlay();
      }, slideDuration);
    }

    // Function to stop auto-play
    function stopAutoPlay() {
      if (autoPlayTimer) {
        clockElapsed=Math.min(slideDuration,performance.now()-clockStart);
        window.clearTimeout(autoPlayTimer);
        autoPlayTimer = null;
        if(discoveryHero && indicators[currentSlide])indicators[currentSlide].style.animationPlayState='paused';
        updateRing();
      }
    }

    function restartAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    // Event listeners for navigation buttons
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        restartAutoPlay();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        restartAutoPlay();
      });
    }

    // Event listeners for indicators
    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        showSlide(index);
        restartAutoPlay();
      });
    });

    // Keyboard navigation
    carousel.addEventListener('keydown', (e) => {
      if (interactiveTarget(e.target) && !e.target.closest('.carousel-nav,.carousel-indicators,.vmg-hero-pause')) return;
      if (e.key === 'ArrowLeft') {
        prevSlide();
        restartAutoPlay();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
        restartAutoPlay();
      }
    });

    // Pause auto-play on hover
    carousel.addEventListener('mouseenter', () => {
      isHovering = true;
      if (!discoveryHero) stopAutoPlay();
    });
    carousel.addEventListener('mouseleave', () => {
      isHovering = false;
      if (!discoveryHero) startAutoPlay();
    });

    carousel.addEventListener('focusin', (e) => { if (!discoveryHero || !e.target.closest('.carousel-nav,.carousel-indicators,.vmg-hero-pause')) stopAutoPlay(); });
    carousel.addEventListener('focusout', () => { window.setTimeout(startAutoPlay, 0); });
    if (carousel.classList.contains('vmg-discovery-hero')) {
      new MutationObserver(() => { if (document.body.classList.contains('vmg-global-search-open')) {hideCursor();stopAutoPlay();} else if(!autoPlayTimer)startAutoPlay(); }).observe(document.body, {attributes:true,attributeFilter:['class']});
    }

    // Only pause auto-play when page is not visible (tab switch), not when scrolling
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoPlay();
      } else {
        startAutoPlay();
      }
    });

    function projectVelocity(initialVelocity, decelerationRate = 0.992) {
      return (initialVelocity / 1000) * decelerationRate / (1 - decelerationRate);
    }

    function getReleaseVelocity(history) {
      const now = performance.now();
      const recent = history.filter(point => now - point.t < 140);
      const points = recent.length >= 2 ? recent : history;
      const first = points[0];
      const last = points[points.length - 1];
      if (!first || !last || first.t === last.t) return 0;
      return ((last.x - first.x) / (last.t - first.t)) * 1000;
    }

    function prepareDragSlide(slide) {
      slide.classList.add('is-dragging');
      slide.style.transition = 'none';
    }

    function updateDragFrame(dx) {
      if (!dragState) return;
      const width = dragState.width || carousel.clientWidth || 1;
      const absDx = Math.abs(dx);
      const direction = dx < 0 ? 1 : -1;
      const targetIndex = getLoopedIndex(currentSlide + direction);
      const active = slides[currentSlide];
      const target = slides[targetIndex];
      const progress = Math.min(absDx / width, 1);

      if (dragState.targetIndex !== targetIndex) {
        if (typeof dragState.targetIndex === 'number') {
          resetSlideStyle(slides[dragState.targetIndex]);
        }
        dragState.targetIndex = targetIndex;
      }

      prepareDragSlide(active);
      prepareDragSlide(target);
      if(discoveryHero){const x=Math.max(-width,Math.min(width,dx));active.style.zIndex='3';active.style.opacity='1';active.style.transform=`translateX(${x}px)`;target.style.zIndex='2';target.style.opacity='1';target.style.transform=`translateX(${x+direction*width}px)`;return;}

      active.style.zIndex = '3';
      active.style.opacity = String(1 - Math.min(progress * 0.24, 0.24));
      active.style.transform = 'none';

      target.style.zIndex = '2';
      target.style.opacity = String(Math.min(progress * 0.78, 0.78));
      target.style.transform = 'none';
    }

    function finishDrag(shouldCommit, direction) {
      if (!dragState) return;
      if (discoveryHero) {
        const width=dragState.width||carousel.clientWidth||1;
        const x=Math.max(-width,Math.min(width,dragState.currentX-dragState.startX));
        const oldIndex=currentSlide,targetIndex=dragState.targetIndex;
        const active=slides[oldIndex],target=slides[targetIndex];
        dragState=null;
        if(shouldCommit && target && targetIndex===getLoopedIndex(oldIndex+direction)){
          carousel.style.setProperty('--vmg-swipe-exit-start',x+'px');
          carousel.style.setProperty('--vmg-swipe-enter-start',(x+direction*width)+'px');
          showSlide(targetIndex,direction);
          if(prefersReducedMotion.matches){carousel.style.removeProperty('--vmg-swipe-exit-start');carousel.style.removeProperty('--vmg-swipe-enter-start');}
        }else{showSlide(oldIndex);}
        startAutoPlay();return;
      }
      const width = dragState.width || carousel.clientWidth || 1;
      const active = slides[currentSlide];
      const targetIndex = getLoopedIndex(currentSlide + direction);
      const target = slides[targetIndex];
      const transition = prefersReducedMotion.matches
        ? 'none'
        : 'opacity 520ms cubic-bezier(0.22, 1, 0.36, 1)';

      [active, target].forEach(slide => {
        if (!slide) return;
        slide.classList.remove('is-dragging');
        slide.style.transition = transition;
      });

      if (shouldCommit && target) {
        active.style.transform = 'none';
        active.style.opacity = '0';
        target.style.transform = 'none';
        target.style.opacity = '1';
        window.setTimeout(() => {
          showSlide(targetIndex);
          startAutoPlay();
        }, prefersReducedMotion.matches ? 0 : 520);
      } else {
        active.style.transform = 'none';
        active.style.opacity = '1';
        if (target) {
          target.style.transform = 'none';
          target.style.opacity = '0';
        }
        window.setTimeout(() => {
          showSlide(currentSlide);
          startAutoPlay();
        }, prefersReducedMotion.matches ? 0 : 520);
      }

      dragState = null;
    }

    carousel.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('a, button, input, select, textarea')) return;
      if (discoveryHero && (e.pointerType === 'mouse' || heroTransitionTimer !== null || !e.target.closest('.carousel-container'))) return;

      stopAutoPlay();
      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        currentX: e.clientX,
        width: carousel.clientWidth || 1,
        history: [{ x: e.clientX, t: performance.now() }],
        targetIndex: null,
        hasMoved: false
      };
      carousel.setPointerCapture(e.pointerId);
    });

    carousel.addEventListener('pointermove', (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const dx = e.clientX - dragState.startX;
      dragState.currentX = e.clientX;
      dragState.history.push({ x: e.clientX, t: performance.now() });
      dragState.history = dragState.history.slice(-8);

      if (Math.abs(dx) > 8) {
        dragState.hasMoved = true;
        e.preventDefault();
      }

      if (dragState.hasMoved) updateDragFrame(dx);
    });

    function handlePointerEnd(e) {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const dx = dragState.currentX - dragState.startX;
      const width = dragState.width || carousel.clientWidth || 1;
      const velocity = getReleaseVelocity(dragState.history);
      const projected = dx + projectVelocity(velocity);
      const direction = projected < 0 ? 1 : -1;
      const shouldCommit = Math.abs(projected) > width * 0.24 || Math.abs(dx) > width * 0.34;

      try {
        carousel.releasePointerCapture(e.pointerId);
      } catch (_) {}

      if (!dragState.hasMoved) {
        dragState = null;
        startAutoPlay();
        return;
      }

      finishDrag(shouldCommit, direction);
    }

    carousel.addEventListener('pointerup', handlePointerEnd);
    carousel.addEventListener('pointercancel', (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      finishDrag(false, dragState.currentX - dragState.startX < 0 ? 1 : -1);
    });

    // Initialize carousel
    showSlide(0);
    
    // Start auto-play with a small delay to ensure everything is ready
    window.setTimeout(() => {
      if (discoveryHero || !isHovering) {
        startAutoPlay();
      }
    }, 120);

    // Make carousel focusable for keyboard navigation
    carousel.setAttribute('tabindex', '0');
  }

  // Initialize hero carousel when DOM is loaded
  function initHeroCarouselWhenReady() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initHeroCarousel);
    } else {
      // Add a small delay to ensure all elements are properly rendered
      setTimeout(initHeroCarousel, 50);
    }
  }
  
  initHeroCarouselWhenReady();
  
  // Backup initialization on window load
  window.addEventListener('load', function() {
    const carousel = document.querySelector('.hero-carousel');
    if (carousel && carousel.dataset.initialized !== 'true') {
      console.log('Backup initialization of hero carousel on window load');
      initHeroCarousel();
    }
  });

  // One counter controller for the existing responsive homepage statistics.
  function initHomepageStats(){
    const strip=document.querySelector('.home-main .home-trust[data-vmg-stats]');
    if(!strip||strip.dataset.statsReady)return;
    strip.dataset.statsReady='true';
    const items=Array.from(strip.querySelectorAll('[data-stat-value]'));
    const format=new Intl.NumberFormat('en-US');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,inside=false,ready=false;
    function render(progress,final){
      for(const item of items){
        const value=Number(item.dataset.statValue);
        const display=item.querySelector('.home-stat-number');
        if(!Number.isFinite(value)||!display)continue;
        display.textContent=format.format(Math.floor(value*progress))+(final?'+':'');
        if(final)item.setAttribute('aria-label',format.format(value)+'+ '+item.querySelector('.home-stat-label').textContent);
      }
    }
    function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;}
    function run(){
      cancel();
      if(motion.matches||document.hidden){render(1,true);return;}
      render(0,false);
      const start=performance.now();
      function tick(now){
        const t=Math.min(1,(now-start)/1600);
        render(1-Math.pow(1-t,3),t===1);
        frame=t<1?requestAnimationFrame(tick):0;
      }
      frame=requestAnimationFrame(tick);
    }
    function initialize(){
      ready=true;render(1,true);
      if(!('IntersectionObserver' in window))return;
      const observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting){inside=false;cancel();render(1,true);}
          else if(!inside&&entry.intersectionRatio>=.35){inside=true;run();}
        }
      },{threshold:[0,.35]});
      observer.observe(strip);
    }
    motion.addEventListener?.('change',()=>{cancel();render(1,true);});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();render(1,true);}});
    const product=items.find(item=>item.dataset.statSource==='catalogue');
    if(product&&window.VMGSearchCore){
      window.VMGSearchCore.loadProducts().then(products=>{
        const count=products.reduce((sum,p)=>sum+(Array.isArray(p.subproducts)?p.subproducts.length:0),0);
        if(count>0)product.dataset.statValue=String(count);
      }).catch(()=>{}).finally(initialize);
    }else initialize();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHomepageStats,{once:true});
  else initHomepageStats();

  // Mobile location strip: preserve the slow marquee until the visitor
  // interacts, then leave the native horizontal scroll entirely in their control.
  function initHomepageNetworkScroll(){
    const viewport=document.querySelector('.home-main .vmg-location-rail .country-ticker');
    const track=viewport?.querySelector('.country-ticker-track');
    if(!track||viewport.dataset.nativeScrollReady)return;
    viewport.dataset.nativeScrollReady='true';
    const mobile=matchMedia('(max-width:768px)');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,last=0,position=0,visible=true,manual=false;
    function stop(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;last=0;
    }
    function allowed(){
      return mobile.matches&&!reduced.matches&&!manual&&!document.hidden&&visible&&
        track.children.length>1&&viewport.scrollWidth>viewport.clientWidth;
    }
    function tick(now){
      frame=0;
      if(!allowed()){last=0;return;}
      const width=track.firstElementChild.getBoundingClientRect().width;
      if(width<=0){last=0;return;}
      const dt=last?Math.min(now-last,50):0;
      last=now;position=(position+width*dt/59600)%width;
      viewport.scrollLeft=position;
      frame=requestAnimationFrame(tick);
    }
    function reconcile(){
      if(!mobile.matches){
        stop();viewport.scrollLeft=0;viewport.removeAttribute('tabindex');
        viewport.removeAttribute('role');viewport.removeAttribute('aria-label');return;
      }
      viewport.tabIndex=0;viewport.setAttribute('role','region');
      viewport.setAttribute('aria-label','Scroll import and export markets');
      if(!allowed()){stop();return;}
      if(!frame){position=viewport.scrollLeft;last=0;frame=requestAnimationFrame(tick);}
    }
    function takeControl(){manual=true;stop();}
    for(const name of ['pointerdown','touchstart','wheel','keydown','focusin']){
      viewport.addEventListener(name,takeControl,{passive:true});
    }
    mobile.addEventListener?.('change',reconcile);
    reduced.addEventListener?.('change',reconcile);
    document.addEventListener('visibilitychange',reconcile);
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;reconcile();
    }).observe(viewport);
    if('MutationObserver' in window)new MutationObserver(reconcile).observe(track,{childList:true});
    reconcile();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHomepageNetworkScroll,{once:true});
  else initHomepageNetworkScroll();

  // Homepage-only, one-time editorial reveal system.
  function initHomepageReveals() {
    const homeMain = document.querySelector('.home-main');
    if (!homeMain) return;

    const revealItems = Array.from(homeMain.querySelectorAll('.home-reveal'));
    if (!revealItems.length) return;

    revealItems.forEach((item) => {
      const delay = Number.parseInt(item.dataset.revealDelay || '0', 10);
      item.style.setProperty('--home-reveal-delay', `${Math.max(0, delay)}ms`);
    });

    homeMain.classList.add('home-motion-ready');

    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.12
    });

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHomepageReveals);
  } else {
    initHomepageReveals();
  }

  // Company Highlights Carousel functionality
  function initHighlightsCarousel() {
    const carousel = document.querySelector('.highlights-carousel');
    if (!carousel) return;

    const slides = carousel.querySelectorAll('.highlight-slide');
    const indicators = carousel.querySelectorAll('.highlight-indicator');
    const prevBtn = carousel.querySelector('.highlight-prev');
    const nextBtn = carousel.querySelector('.highlight-next');

    let currentSlide = 0;
    const totalSlides = slides.length;
    let autoPlayInterval;

    // Function to show specific slide
    function showSlide(index) {
      // Remove active class from all slides and indicators
      slides.forEach(slide => slide.classList.remove('active'));
      indicators.forEach(indicator => indicator.classList.remove('active'));

      // Add active class to current slide and indicator
      if (slides[index]) {
        slides[index].classList.add('active');
      }
      if (indicators[index]) {
        indicators[index].classList.add('active');
      }

      currentSlide = index;
    }

    // Function to go to next slide
    function nextSlide() {
      const nextIndex = (currentSlide + 1) % totalSlides;
      showSlide(nextIndex);
    }

    // Function to go to previous slide
    function prevSlide() {
      const prevIndex = (currentSlide - 1 + totalSlides) % totalSlides;
      showSlide(prevIndex);
    }

    // Function to start auto-play
    function startAutoPlay() {
      stopAutoPlay();
      if (prefersReducedMotion.matches || document.hidden) return;
      autoPlayInterval = setInterval(nextSlide, 3000); // Change slide every 3 seconds
    }

    // Function to stop auto-play
    function stopAutoPlay() {
      if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
        autoPlayInterval = null;
      }
    }

    // Event listeners for navigation buttons
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        stopAutoPlay();
        startAutoPlay();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        stopAutoPlay();
        startAutoPlay();
      });
    }

    // Event listeners for indicators
    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        showSlide(index);
        stopAutoPlay();
        startAutoPlay();
      });
    });

    // Pause auto-play on hover
    carousel.addEventListener('mouseenter', stopAutoPlay);
    carousel.addEventListener('mouseleave', startAutoPlay);

    // Touch/swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    });

    carousel.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    });

    function handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
        stopAutoPlay();
        startAutoPlay();
      }
    }

    // Initialize carousel
    showSlide(0);
    startAutoPlay();
  }

  // Initialize highlights carousel when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHighlightsCarousel);
  } else {
    initHighlightsCarousel();
  }

  // Global function to highlight search terms with smart color detection
  function highlightSearchTerm(text, searchTerm, highlightType = false) {
    if (!searchTerm || searchTerm.trim().length < 2) {
      return text;
    }
    
    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    let highlightClass;
    
    if (highlightType === 'yellow-text') {
      highlightClass = 'search-highlight-yellow-text';
    } else if (highlightType === true || highlightType === 'green') {
      highlightClass = 'search-highlight-black';
    } else {
      highlightClass = 'search-highlight-yellow';
    }
    
    return text.replace(regex, `<span class="${highlightClass}">$1</span>`);
  }

  // Smart highlighting function that detects text color context and applies appropriate contrast
  function smartHighlightSearchTerm(text, searchTerm, contextElement = null) {
    if (!searchTerm || searchTerm.trim() === '') {
      return text;
    }
    
    // If contextElement is provided, detect the text color
    if (contextElement) {
      const computedStyle = window.getComputedStyle(contextElement);
      const textColor = computedStyle.color;
      
      // Parse RGB values to determine if text is light or dark
      const rgbMatch = textColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
      if (rgbMatch) {
        const r = parseInt(rgbMatch[1]);
        const g = parseInt(rgbMatch[2]);
        const b = parseInt(rgbMatch[3]);
        
        // Calculate luminance to determine if text is light or dark
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        
        // If text is light (yellow/light colored), use black background
        // If text is dark (black/dark colored), use yellow background
        if (luminance > 0.5) {
          return highlightSearchTerm(text, searchTerm, 'yellow-text');
        } else {
          return highlightSearchTerm(text, searchTerm, false);
        }
      }
    }
    
    // Fallback: assume black text and use yellow highlighting
    return highlightSearchTerm(text, searchTerm, false);
  }

  // Product search functionality
  function initProductSearch() {
    const input=document.getElementById('product-search');
    const clear=document.getElementById('clear-search');
    const count=document.getElementById('search-results-count');
    const grid=document.getElementById('main-products-grid');
    const toggle=document.getElementById('vmg-browse-toggle');
    const menu=document.getElementById('vmg-category-browse');
    const categorySection=document.getElementById('vmg-matching-category-section');
    const categoryList=document.getElementById('vmg-matching-category-list');
    const resultsControls=document.getElementById('vmg-results-controls');
    const resultsTitle=document.getElementById('vmg-results-title');
    const resultsSummary=document.getElementById('vmg-results-summary');
    const productsTab=document.getElementById('vmg-products-tab');
    const categoriesTab=document.getElementById('vmg-categories-tab');
    const productsTabCount=document.getElementById('vmg-products-tab-count');
    const categoriesTabCount=document.getElementById('vmg-categories-tab-count');
    const emptyState=document.getElementById('vmg-no-results');
    const emptyHeading=document.getElementById('vmg-empty-heading');
    const emptyCategories=document.getElementById('vmg-empty-categories');
    const browseEmpty=document.getElementById('vmg-empty-browse');
    const errorBox=document.getElementById('vmg-search-error');
    const retry=document.getElementById('vmg-search-retry');
    const moreWrap=document.getElementById('vmg-search-more-wrap');
    const moreButton=document.getElementById('vmg-search-more');
    const visibleCount=document.getElementById('vmg-search-visible-count');
    const PAGE_SIZE=20;
    let visibleLimit=PAGE_SIZE;
    if(!input||!grid)return;
    const normalize=value=>window.VMGSearchCore?window.VMGSearchCore.normalize(value):String(value||'').toLowerCase().replace(/aluminium/g,'aluminum').replace(/[^a-z0-9]+/g,' ').trim();
    const score=(name,slug,term)=>{
      if(window.VMGSearchCore)return Math.min(window.VMGSearchCore.rank(name,term),window.VMGSearchCore.rank(slug,term));
      const candidates=[normalize(name),normalize(slug)];
      if(candidates.some(x=>x===term))return 0;
      if(candidates.some(x=>x.startsWith(term)))return 1;
      if(candidates.some(x=>x.includes(term)))return 2;
      return Infinity;
    };
    let data=null,pending=false,failed=false,activeTab='products';
    const originalBrowse=menu?menu.querySelector('.vmg-browse-options')?.innerHTML||'':'';
    const parentCards=()=>Array.from(grid.querySelectorAll('.vmg-atlas-parent'));
    const setStatus=value=>{if(count)count.textContent=value;const reset=document.getElementById('vmg-directory-reset');if(reset)reset.hidden=!input.value.trim();};
    const closeMenu=()=>{if(menu)menu.hidden=true;if(toggle)toggle.setAttribute('aria-expanded','false');};
    const showError=show=>{if(errorBox)errorBox.hidden=!show;};
    const setTab=(which,focus)=>{
      activeTab=which;
      const isProducts=which==='products';
      if(productsTab){productsTab.setAttribute('aria-selected',String(isProducts));productsTab.tabIndex=isProducts?0:-1;}
      if(categoriesTab){categoriesTab.setAttribute('aria-selected',String(!isProducts));categoriesTab.tabIndex=isProducts?-1:0;}
      const searching=!!input.value.trim(),ready=!!data&&!failed;
      grid.hidden=searching&&ready&&!isProducts;
      if(categorySection)categorySection.hidden=!searching||!ready||isProducts;
      if(moreWrap)moreWrap.hidden=!searching||!ready||!isProducts||grid.querySelectorAll('.subproduct-search-result').length<=0||grid.querySelectorAll('.subproduct-search-result').length<20;
      if(focus)(isProducts?productsTab:categoriesTab)?.focus();
    };
    const makeCategoryRow=product=>{
      const link=document.createElement('a');link.className='vmg-matching-category-card';link.href=product.url||'/products/';
      const img=document.createElement('img');img.src=product.icon||'';img.alt='';img.loading='lazy';img.decoding='async';
      const copy=document.createElement('span');copy.className='vmg-matching-category-copy';
      const eyebrow=document.createElement('small');eyebrow.textContent='Matching Category';
      const title=document.createElement('strong');window.VMGSearchCore.highlight(title,product.slug==='aluminum'?'Aluminium':product.name,input.value.trim());
      const quantity=document.createElement('span');quantity.textContent='View all '+(product.subproducts||[]).length+' materials';
      const arrow=document.createElement('span');arrow.className='vmg-category-arrow';arrow.textContent='→';arrow.setAttribute('aria-hidden','true');
      copy.append(eyebrow,title,quantity);link.append(img,copy,arrow);return link;
    };
    function createDeepLinkSubproductCard(parentProduct, subproduct, searchTerm) {
      const card = document.createElement('article');
      card.className = 'card product subproduct-search-result';
      card.setAttribute('data-subproduct-id', subproduct.slug);

      // The complete card is a single, keyboard-accessible link. No decorative
      // favourite buttons or non-functional 'selected' toggle are rendered.
      const link = document.createElement('a');
      link.className = 'subproduct-deep-link';
      link.href = window.VMGSearchCore.materialURL(parentProduct,subproduct);
      link.setAttribute('aria-label', 'View ' + subproduct.name + ' in ' + parentProduct.name);

      const categoryName = parentProduct.slug === 'aluminum' ? 'Aluminium' : parentProduct.name;
      const visual = document.createElement('div');
      visual.className = 'vmg-atlas-result-visual';
      const image = document.createElement('img');
      image.className = 'vmg-atlas-result-image';
      image.src = subproduct.image || parentProduct.icon || '';
      image.alt = subproduct.name;
      image.loading = 'lazy';
      image.decoding = 'async';
      const badge = document.createElement('span');
      badge.className = 'vmg-atlas-result-badge';
      badge.textContent = categoryName;
      visual.append(image, badge);

      const details = document.createElement('div');
      details.className = 'vmg-atlas-result-copy';
      const name = document.createElement('span');
      name.className = 'vmg-atlas-result-name';
      window.VMGSearchCore.highlight(name,subproduct.name,searchTerm);
      const action = document.createElement('span');
      action.className = 'vmg-atlas-result-action';
      // The complete card is already a link with an accessible material name.
      // Keep just a small arrow to avoid a redundant full-width 'View Material' row.
      action.setAttribute('aria-hidden', 'true');
      const arrow = document.createElement('span');
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');
      action.appendChild(arrow);
      details.append(name, action);
      link.append(visual, details);
      card.appendChild(link);

      // Existing destination and deep-link tracking remain unchanged.
      link.addEventListener('click', function () {
        try { sessionStorage.setItem('highlightSubproduct', subproduct.slug); } catch (_) {}
      });
      return card;
    }



    const rankItems=(items,term,name,slug)=>items.map((item,i)=>({item,i,rank:score(name(item),slug(item),term)})).filter(x=>x.rank<Infinity).sort((a,b)=>a.rank-b.rank||a.i-b.i).map(x=>x.item);
    const render=()=>{
      const raw=input.value.trim(),term=normalize(raw);
      if(clear)clear.classList.toggle('visible',!!raw);
      grid.querySelectorAll('.subproduct-search-result,.no-results').forEach(node=>node.remove());
      if(categoryList)categoryList.replaceChildren();
      parentCards().forEach(card=>card.classList.toggle('hidden',!!raw));
      if(!raw){
        if(moreWrap)moreWrap.hidden=true;
        activeTab='products';
        if(resultsControls)resultsControls.hidden=true;
        if(categorySection)categorySection.hidden=true;
        if(emptyState)emptyState.hidden=true;
        grid.hidden=false;setTab('products');
        showError(false);setStatus('Showing all products');return;
      }
      if(resultsTitle)resultsTitle.textContent='Search Results for “'+raw+'”';
      if(!data||failed){
        if(resultsControls)resultsControls.hidden=true;
        if(categorySection)categorySection.hidden=true;
        if(emptyState)emptyState.hidden=true;
        grid.hidden=false;
        showError(failed);
        setStatus(failed?'Search unavailable. Browse categories or retry.':'Loading material catalogue…');
        return;
      }
      showError(false);
      const categories=rankItems(data,term,p=>p.name,p=>p.slug);
      const entries=[];data.forEach(p=>(p.subproducts||[]).forEach(sub=>entries.push({p,sub})));
      const materials=entries.map((item,i)=>({item,i,rank:window.VMGSearchCore.materialRank(item.p,item.sub,raw)})).filter(x=>Number.isFinite(x.rank)).sort((a,b)=>a.rank-b.rank||a.i-b.i).map(x=>x.item);
      const total=categories.length+materials.length;
      if(resultsSummary)resultsSummary.textContent=materials.length+' material'+(materials.length===1?'':'s')+' · '+categories.length+' categor'+(categories.length===1?'y':'ies');
      if(productsTabCount)productsTabCount.textContent='('+materials.length+')';
      if(categoriesTabCount)categoriesTabCount.textContent='('+categories.length+')';
      if(resultsControls)resultsControls.hidden=total===0;
      if(emptyState)emptyState.hidden=total!==0;
      if(emptyState&&total===0){const core=window.VMGSearchCore;const reset=value=>{input.value=value;visibleLimit=PAGE_SIZE;activeTab='products';input.dispatchEvent(new Event('input',{bubbles:true}));const url=new URL(location.href);if(value)url.searchParams.set('q',value);else url.searchParams.delete('q');history.replaceState(history.state,'',url);if(!value)document.dispatchEvent(new Event('vmg:directory-query-reset'));};emptyState.replaceChildren(core.recovery({browse:()=>location.assign('/products/?view=catalogue'),clear:()=>reset(''),ask:()=>core.ask(raw),suggestion:core.suggest(data,raw),onSuggestion:reset}));}
      if(emptyCategories)emptyCategories.hidden=categories.length!==0;
      categories.forEach(p=>categoryList?.appendChild(makeCategoryRow(p)));
      materials.slice(0,visibleLimit).forEach(({p,sub})=>grid.appendChild(createDeepLinkSubproductCard(p,sub,raw)));
      if(moreWrap)moreWrap.hidden=materials.length<=PAGE_SIZE||activeTab!=='products';
      if(moreButton){
        const hasMore=visibleLimit<materials.length;
        moreButton.hidden=!hasMore;
        moreButton.textContent='Show More Materials';
      }
      if(visibleCount)visibleCount.textContent=materials.length>PAGE_SIZE
        ?'Showing '+Math.min(visibleLimit,materials.length)+' of '+materials.length+' materials':'';

      setStatus(materials.length+' material'+(materials.length===1?'':'s')+' · '+categories.length+' categor'+(categories.length===1?'y':'ies'));
      setTab(activeTab);
      if(!total)grid.hidden=true;
    };
    const fetchCatalogue=()=>{
      if(pending)return;
      pending=true;failed=false;showError(false);
      if(input.value.trim())setStatus('Loading material catalogue…');
      (window.VMGSearchCore?window.VMGSearchCore.loadProducts():
        fetch('/assets/data/products.json',{cache:'no-cache'})
          .then(response=>{if(!response.ok)throw Error('Catalogue request '+response.status);return response.json();})
          .then(value=>value.products))
        .then(products=>{if(!Array.isArray(products)||!products.length)throw Error('Invalid catalogue');data=products;failed=false;})
        .catch(error=>{failed=true;console.error('VMG catalogue search:',error);})
        .finally(()=>{pending=false;render();});
    };
    function chooseTab(which,focus){closeMenu();setTab(which,focus);}
    [productsTab,categoriesTab].forEach((button,index)=>{
      if(!button)return;
      const target=index===0?'products':'categories';
      button.addEventListener('click',()=>chooseTab(target,false));
      button.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        event.preventDefault();
        const next=event.key==='Home'?'products':event.key==='End'?'categories':event.key==='ArrowRight'?'categories':'products';
        chooseTab(next,true);
      });
    });
    if(toggle&&menu){
      toggle.addEventListener('click',()=>{
        const opening=menu.hidden;
        menu.hidden=!opening;
        toggle.setAttribute('aria-expanded',String(opening));
        if(opening){
          const box=menu.querySelector('.vmg-browse-options');
          if(box){const tpl=document.createElement('template');tpl.innerHTML=originalBrowse;box.replaceChildren(tpl.content.cloneNode(true));}
          menu.classList.remove('vmg-suggestion-mode');
          const title=menu.querySelector('.vmg-browse-header strong');
          const n=menu.querySelector('.vmg-browse-header span');
          if(title)title.textContent='Browse material categories';
          if(n)n.textContent=(data?.length||parentCards().length)+' categories';
        }
      });
      document.addEventListener('pointerdown',event=>{
        if(!menu.hidden&&!menu.contains(event.target)&&!toggle.contains(event.target))closeMenu();
      });
      document.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&!menu.hidden){event.preventDefault();closeMenu();toggle.focus();}
      });
    }
    input.addEventListener('focus',closeMenu);
    input.addEventListener('input',()=>{closeMenu();activeTab='products';visibleLimit=PAGE_SIZE;render();});
    input.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&(!menu||menu.hidden)&&input.value){input.value='';render();}
    });
    if(clear)clear.addEventListener('click',()=>{input.value='';closeMenu();visibleLimit=PAGE_SIZE;render();input.focus();});
    if(moreButton)moreButton.addEventListener('click',()=>{
      visibleLimit+=PAGE_SIZE;
      render();
    });
    if(retry)retry.addEventListener('click',fetchCatalogue);
    if(browseEmpty)browseEmpty.addEventListener('click',()=>{closeMenu();if(toggle)toggle.click();else document.dispatchEvent(new Event('vmg:directory-browse'));});
    document.getElementById('vmg-directory-reset')?.addEventListener('click',()=>{input.value='';activeTab='products';visibleLimit=PAGE_SIZE;render();document.dispatchEvent(new Event('vmg:directory-query-reset'));});
    document.addEventListener('vmg:products-rendered',render);
    // Support direct search links from the mobile header overlay.
    try{
      const q=new URLSearchParams(window.location.search).get('q');
      if(q&&!input.value)input.value=q.slice(0,120);
    }catch(_){}
    render();fetchCatalogue();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initProductSearch);
  else initProductSearch();

    // Subproduct search functionality
  function initSubproductSearch() {
    const searchInput = document.getElementById('subproduct-search-input');
    const clearButton = document.getElementById('clear-subproduct-search');
    const resultsCount = document.getElementById('subproduct-search-results-count');
    const subproductsGrid = document.getElementById('subproducts-grid');
    const searchContainer = document.getElementById('subproduct-search');
    
    if (!searchInput || !subproductsGrid) {
      return;
    }

    // Show search when subproducts are loaded
    function showSearch() {
      if (searchContainer) {
        searchContainer.style.display = 'block';
      }
    }

    // Simple search function for subproducts
    function searchSubproducts(term) {
      const searchTerm = term.toLowerCase().trim();
      const subproductCards = subproductsGrid.querySelectorAll('.card.product');
      let visibleCount = 0;
      

      // Remove existing no-results message
      const existingNoResults = subproductsGrid.querySelector('.no-results');
      if (existingNoResults) {
        existingNoResults.remove();
      }

      if (searchTerm === '') {
        // Show all subproducts and clear any highlighting
        subproductCards.forEach(card => {
          card.classList.remove('hidden', 'highlighted');
          
          // Clear any HTML highlighting from figcaptions
          const figcaption = card.querySelector('figcaption');
          if (figcaption) {
            // Store original text if not already stored
            if (!figcaption.dataset.originalText) {
              figcaption.dataset.originalText = figcaption.textContent;
            }
            // Restore original text content
            figcaption.textContent = figcaption.dataset.originalText;
          }
          
          // Parent product badges are not highlighted, so no need to clear them
          
          visibleCount++;
        });
        if (resultsCount) resultsCount.textContent = 'Showing all subproducts';
      } else {
        // Filter subproducts based on text content
        subproductCards.forEach(card => {
          const cardText = card.textContent.toLowerCase();
          const isMatch = cardText.includes(searchTerm);
          
          if (isMatch) {
            card.classList.remove('hidden');
            card.classList.add('highlighted');
            
            // Apply highlighting to the figcaption text
            const figcaption = card.querySelector('figcaption');
            if (figcaption) {
              // Store original text if not already stored
              if (!figcaption.dataset.originalText) {
                figcaption.dataset.originalText = figcaption.textContent;
              }
              const originalText = figcaption.dataset.originalText;
              // Apply smart highlighting to subproduct names
              const highlightedText = smartHighlightSearchTerm(originalText, searchTerm, figcaption);
              figcaption.innerHTML = highlightedText;
            }
            
            // Parent product badges should not be highlighted - they serve categorization purposes
            
            visibleCount++;
          } else {
            card.classList.add('hidden');
            card.classList.remove('highlighted');
          }
        });

        // Update results count
        if (visibleCount === 0) {
          showNoResults();
          if (resultsCount) resultsCount.textContent = 'No products or subproducts found';
        } else {
          if (resultsCount) resultsCount.textContent = `Found ${visibleCount} result${visibleCount === 1 ? '' : 's'}`;
        }
      }

      // Show/hide clear button
      if (clearButton) {
        if (searchTerm === '') {
          clearButton.classList.remove('visible');
        } else {
          clearButton.classList.add('visible');
        }
      }
    }

    // Show no results message
    function showNoResults() {
      const noResultsDiv = document.createElement('div');
      noResultsDiv.className = 'no-results';
      noResultsDiv.innerHTML = `
        <h3>No products or subproducts found</h3>
        <p>Try searching with different keywords</p>
      `;
      subproductsGrid.appendChild(noResultsDiv);
    }

    // Event listeners
    searchInput.addEventListener('input', function() {
      searchSubproducts(this.value);
    });

    if (clearButton) {
      clearButton.addEventListener('click', function() {
        searchInput.value = '';
        searchSubproducts('');
        searchInput.focus();
      });
    }

    // Keyboard shortcuts
    searchInput.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        this.value = '';
        searchSubproducts('');
      }
    });

    // Store original text for all subproduct cards on initialization
    function storeSubproductOriginalText() {
      const subproductCards = subproductsGrid.querySelectorAll('.card.product');
      subproductCards.forEach(card => {
        const figcaption = card.querySelector('figcaption');
        if (figcaption && !figcaption.dataset.originalText) {
          figcaption.dataset.originalText = figcaption.textContent;
        }
      });
    }

    // Initialize
    storeSubproductOriginalText();
    searchSubproducts('');

    // Show search after a short delay to ensure subproducts are loaded
    setTimeout(showSearch, 500);
  }

  // Initialize subproduct search when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSubproductSearch);
  } else {
    initSubproductSearch();
  }

  // Deep-linking functionality for product detail pages
  function initDeepLinking() {
    // Check if we're on a product detail page
    if (!window.location.pathname.includes('product.html')) {
      return;
    }

    // Check for subproduct to highlight from session storage
    const highlightSubproduct = sessionStorage.getItem('highlightSubproduct');
    if (highlightSubproduct) {
      // Clear the session storage
      sessionStorage.removeItem('highlightSubproduct');
      
      // Wait for subproducts to load, then highlight and scroll
      waitForSubproductsAndHighlight(highlightSubproduct);
    }

    // Also check URL hash for direct linking
    const urlHash = window.location.hash.substring(1);
    if (urlHash) {
      waitForSubproductsAndHighlight(urlHash);
    }
  }

  // Wait for subproducts to load and then highlight
  function waitForSubproductsAndHighlight(subproductSlug) {
    let attempts = 0;
    const maxAttempts = 20; // 10 seconds max wait time
    
    function tryHighlight() {
      attempts++;
      console.log(`Attempt ${attempts}: Looking for subproduct with slug: ${subproductSlug}`);
      
      const subproductElement = document.querySelector(`[data-subproduct-slug="${subproductSlug}"]`);
      
      if (subproductElement) {
        console.log('Found subproduct element, highlighting...');
        highlightAndScrollToSubproduct(subproductSlug);
        return;
      }
      
      if (attempts < maxAttempts) {
        console.log(`Subproduct not found yet, retrying in 500ms... (attempt ${attempts}/${maxAttempts})`);
        setTimeout(tryHighlight, 500);
      } else {
        console.warn(`Could not find subproduct with slug: ${subproductSlug} after ${maxAttempts} attempts`);
        // Try to find by partial match as fallback
        const partialMatch = document.querySelector(`[data-subproduct-slug*="${subproductSlug}"]`);
        if (partialMatch) {
          console.log('Found partial match, highlighting...');
          highlightAndScrollToSubproduct(subproductSlug);
        }
      }
    }
    
    // Start trying after a short delay
    setTimeout(tryHighlight, 500);
  }

  // Highlight and scroll to specific subproduct
  function highlightAndScrollToSubproduct(subproductSlug) {
    const subproductElement = document.querySelector(`[data-subproduct-slug="${subproductSlug}"]`);
    
    if (subproductElement) {
      console.log('Highlighting subproduct element:', subproductElement);
      
      // Add highlighting class
      subproductElement.classList.add('highlighted-subproduct');
      
      // Ensure the element is visible
      subproductElement.scrollIntoView({ 
        behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
        block: 'center',
        inline: 'nearest'
      });
      
      // Additional scroll adjustment for header
      setTimeout(() => {
        const headerHeight = document.querySelector('.site-header')?.offsetHeight || 80;
        const elementTop = subproductElement.offsetTop - headerHeight - 20;
        
        window.scrollTo({
          top: Math.max(0, elementTop),
          behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
        });
      }, 100);

      // Add a professional pulsing effect
      subproductElement.style.animation = 'professional-highlight 2s cubic-bezier(0.4, 0, 0.2, 1)';
      
      // Remove highlighting after 2.5 seconds
      setTimeout(() => {
        subproductElement.classList.remove('highlighted-subproduct');
        subproductElement.style.animation = '';
      }, 2500);
      
      // Add a temporary focus for accessibility
      subproductElement.setAttribute('tabindex', '-1');
      subproductElement.focus();
      
    } else {
      console.warn(`Subproduct element not found for slug: ${subproductSlug}`);
      // Log all available subproduct elements for debugging
      const allSubproducts = document.querySelectorAll('[data-subproduct-slug]');
      console.log('Available subproduct slugs:', Array.from(allSubproducts).map(el => el.getAttribute('data-subproduct-slug')));
    }
  }

  // Initialize deep-linking when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDeepLinking);
  } else {
    initDeepLinking();
  }

  // Expose function for external scripts to trigger deep-linking
  window.initDeepLinkingAfterRender = function() {
    console.log('Deep-linking triggered after subproducts render');
    
    // Check for subproduct to highlight from session storage
    const highlightSubproduct = sessionStorage.getItem('highlightSubproduct');
    if (highlightSubproduct) {
      console.log('Found subproduct to highlight from session storage:', highlightSubproduct);
      sessionStorage.removeItem('highlightSubproduct');
      highlightAndScrollToSubproduct(highlightSubproduct);
      return;
    }

    // Also check URL hash for direct linking
    const urlHash = window.location.hash.substring(1);
    if (urlHash) {
      console.log('Found subproduct to highlight from URL hash:', urlHash);
      highlightAndScrollToSubproduct(urlHash);
    }
  };

  // Contact form validation and submit via configured endpoint
  // DISABLED: Contact form now uses inline Google Apps Script handler in /contact-us/
  // to avoid duplicate submissions. This handler is kept for reference only.
  const form = document.getElementById('contact-form');
  if (false && form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // If no custom endpoint is configured, skip this default handler entirely
      // to allow the inline Google Apps Script handler to process the submit.
      var endpointEarly = (window.AppConfig && window.AppConfig.contactEndpoint) || '';
      if (!endpointEarly) {
        return;
      }
      const fullname = document.getElementById('fullname');
      const contact = document.getElementById('contact');
      const email = document.getElementById('emailID') || document.getElementById('email');
      const organization = document.getElementById('organization');
      const country = document.getElementById('country');
      const type = document.getElementById('type');
      const message = document.getElementById('message');
      const privacy = document.getElementById('privacy');
      const result = document.getElementById('form-result');

      let valid = true;
      function setError(input, msg) {
        let error;
        // Special handling for privacy checkbox due to its nested structure
        if (input && input.id === 'privacy') {
          error = input.closest('.form-checkbox').querySelector('.error');
        } else {
          error = input.parentElement.querySelector('.error');
        }
        
        if (error) {
          if (msg) {
            error.textContent = msg;
            error.classList.add('show'); // Show error message
          } else {
            error.textContent = '';
            error.classList.remove('show'); // Hide error message
          }
        }
      }

      // Clear all errors (hide them)
      [fullname, contact, email, organization, country, type, message, privacy].forEach(function (input) { 
        if (input) setError(input, ''); 
      });

      // Validate required fields
      if (!fullname || !fullname.value.trim()) { 
        if (fullname) setError(fullname, 'Please enter full name.'); 
        valid = false; 
      }
      
      if (!contact || !contact.value.trim()) { 
        if (contact) setError(contact, 'Not a valid phone number.'); 
        valid = false; 
      } else if (contact && !contact.value.match(/^\+?[0-9\-()\s]{7,20}$/)) { 
        setError(contact, 'Not a valid phone number.'); 
        valid = false; 
      }
      
      if (!email || !email.value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) { 
        if (email) setError(email, 'Please enter email.'); 
        valid = false; 
      }
      
      if (!organization || !organization.value.trim()) { 
        if (organization) setError(organization, 'Please enter organization.'); 
        valid = false; 
      }
      
      if (!country || !country.value) { 
        if (country) setError(country, 'Please select country.'); 
        valid = false; 
      }
      
      if (!type || !type.value) { 
        if (type) setError(type, 'Please select category.'); 
        valid = false; 
      }
      
      if (!message || !message.value.trim()) { 
        if (message) setError(message, 'Please enter your message.'); 
        valid = false; 
      }
      
      if (!privacy || !privacy.checked) {
        if (privacy) setError(privacy, 'Please accept the privacy policy to continue.');
        valid = false;
      }

      if (!valid) return;

      var endpoint = (window.AppConfig && window.AppConfig.contactEndpoint) || '';
      if (!endpoint) {
        if (result) {
          result.textContent = 'Submission endpoint is not configured.';
          result.className = 'form-result error';
        }
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.setAttribute('disabled', 'true');
        submitBtn.classList.add('is-loading');
      }
      
      if (result) {
        result.textContent = 'Sending...';
        result.className = 'form-result';
      }

      var payload = {
        fullname: fullname ? fullname.value.trim() : '',
        contact: contact ? contact.value.trim() : '',
        email: email ? email.value.trim() : '',
        organization: organization ? organization.value.trim() : '',
        country: country ? country.value : '',
        type: type ? type.value : '',
        message: message ? message.value.trim() : '',
        page: window.location.href,
        submittedAt: new Date().toISOString()
      };

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json().catch(function(){ return {}; });
      }).then(function () {
        if (result) {
          result.textContent = 'Thanks! Your message has been sent.';
          result.className = 'form-result success';
        }
        form.reset();
        setTimeout(function () { 
          if (result) {
            result.textContent = ''; 
            result.className = 'form-result';
          }
        }, 5000);
      }).catch(function (err) {
        console.error(err);
        if (result) {
          result.textContent = 'Sorry, there was a problem sending your message. Please try again later.';
          result.className = 'form-result error';
        }
      }).finally(function(){
        if (submitBtn) {
          submitBtn.removeAttribute('disabled');
          submitBtn.classList.remove('is-loading');
        }
      });
    });

    // Add real-time validation for privacy checkbox
    if (privacy) {
      privacy.addEventListener('change', function() {
        if (this.checked) {
          setError(this, ''); // Clear error when checked
        }
      });
    }
  }

  // Image attributes and resilient fallbacks without rewriting working paths
  document.addEventListener('DOMContentLoaded', function () {
    function attachImgHandlers(img) {
      if (!img || img.__hasFallbackListener) return;
      img.__hasFallbackListener = true;
      var triedAlt = false;
      // Mark loaded to counter CSS opacity for lazy images
      var markLoaded = function(){ img.classList.add('loaded'); };
      img.addEventListener('load', markLoaded, { once: true });
      if (img.complete) { markLoaded(); }
      img.addEventListener('error', function () {
        if (triedAlt) return;
        triedAlt = true;
        var fallback = img.getAttribute('data-fallback');
        if (fallback && fallback !== img.getAttribute('src')) {
          img.setAttribute('src', fallback);
          return;
        }
        var current = img.getAttribute('src') || '';
        if (current.startsWith('/')) {
          img.setAttribute('src', current.replace(/^\//, ''));
        } else if (current.startsWith('./')) {
          img.setAttribute('src', current.slice(2));
        } else if (current.startsWith('assets/')) {
          img.setAttribute('src', './' + current);
        } else {
          img.setAttribute('src', '/' + current);
        }
      }, { once: true });
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
    }

    document.querySelectorAll('img').forEach(attachImgHandlers);

    // Observe future images (e.g., rendered by catalog.js)
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes && m.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.tagName && node.tagName.toLowerCase() === 'img') {
            attachImgHandlers(node);
          } else {
            node.querySelectorAll && node.querySelectorAll('img').forEach(attachImgHandlers);
          }
        });
      });
    });
    observer.observe(document.documentElement || document.body, { childList: true, subtree: true });
  });

  // Keep product cards as real links; remove only tooltip-causing attributes.
  function disableProductTooltips() {
    function processProductCards() {
      const productLinks = document.querySelectorAll('.card.product a[href]');
      productLinks.forEach(link => {
        link.removeAttribute('title');
        link.style.pointerEvents = '';
        link.style.cursor = '';
      });
      
      const figcaptions = document.querySelectorAll('.card.product figcaption');
      figcaptions.forEach(caption => {
        caption.removeAttribute('title');
      });
    }
    
    // Process existing cards
    processProductCards();
    
    // Process dynamically created elements
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        mutation.addedNodes.forEach(function(node) {
          if (node.nodeType === 1) { // Element node
            if (node.classList && node.classList.contains('card') && node.classList.contains('product')) {
              processProductCards();
            } else if (node.querySelectorAll) {
              const productCards = node.querySelectorAll('.card.product');
              if (productCards.length > 0) {
                processProductCards();
              }
            }
          }
        });
      });
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Add click handlers for div-based product cards
  function addClickHandlers() {
    const productDivs = document.querySelectorAll('.card.product div[data-href]');
    productDivs.forEach(div => {
      div.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const href = this.getAttribute('data-href');
        if (href) {
          window.location.href = href;
        }
      });
    });
  }

  // Image intersection observer for dynamic animations
  function initImageAnimations() {
    // Check if IntersectionObserver is supported
    if (!('IntersectionObserver' in window)) {
      // Fallback: add animation class to all images immediately
      document.querySelectorAll('img').forEach(img => {
        addRandomAnimation(img);
      });
      return;
    }

    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          addRandomAnimation(img);
          img.classList.add('in-view');
          observer.unobserve(img); // Stop observing once animated
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    // Function to add regular animation to all images
    function addRandomAnimation(img) {
      // All images use the same elegant zoom animation
      img.classList.add('image-elegant-zoom');
    }

    // Observe all images
    document.querySelectorAll('img').forEach(img => {
      img.classList.add('image-observe');
      imageObserver.observe(img);
    });

    // Observe dynamically added images
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) { // Element node
            if (node.tagName && node.tagName.toLowerCase() === 'img') {
              node.classList.add('image-observe');
              imageObserver.observe(node);
            } else if (node.querySelectorAll) {
              node.querySelectorAll('img').forEach(img => {
                img.classList.add('image-observe');
                imageObserver.observe(img);
              });
            }
          }
        });
      });
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Add click animations for interactive images
    document.addEventListener('click', function(e) {
      const img = e.target.closest('img');
      if (img && img.closest('.card.product')) {
        img.classList.add('image-modern-pulse');
        setTimeout(() => img.classList.remove('image-modern-pulse'), 400);
      }
    });
  }

  // Initialize tooltip disabling when DOM is loaded
  function safe(fn){ try { fn && fn(); } catch(e) { console.error('Init error:', e); } }
  function onReady(){
    safe(disableProductTooltips);
    safe(addClickHandlers);
    // Image animations disabled per request
    // WhatsApp is owned by the unified VMG floating-action stack (vmg-help.js).
    safe(window.initOpeningPopup);
    // Initialize intl-tel-input for main contact form (default: India)
    safe(function(){
      var phoneInput = document.getElementById('contact');
      if (!phoneInput) {
        return;
      }
      
      function loadCss(href){ 
        try { 
          var link = document.getElementById('__iti_css__'); 
          if (!link) { 
            link = document.createElement('link'); 
            link.id='__iti_css__'; 
            link.rel='stylesheet'; 
            link.href=href; 
            var premium=document.querySelector('link[href*="vmg-premium-system.css"]');
            if (premium) document.head.insertBefore(link,premium); else document.head.appendChild(link);
            console.log('intl-tel-input CSS loaded');
          } 
        } catch(e) {
          console.error('Failed to load CSS:', e);
        } 
      }
      
      function loadScript(src, cb){ 
        var s = document.getElementById('__iti_js__'); 
        if (window.intlTelInput) { 
          console.log('intl-tel-input already loaded');
          cb && cb(); 
          return; 
        } 
        if (!s) { 
          s = document.createElement('script'); 
          s.id='__iti_js__'; 
          s.src=src; 
          s.async=true; 
          s.onload=function(){
            console.log('intl-tel-input JS loaded');
            cb && cb();
          }; 
          s.onerror=function(e){
            console.error('Failed to load intl-tel-input JS:', e);
          }; 
          document.head.appendChild(s);
        } else { 
          s.onload = cb; 
        } 
      }
      
      var cssUrl = 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/css/intlTelInput.min.css';
      var jsUrl = 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/js/intlTelInput.min.js';
      var utilsUrl = 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/js/utils.js';
      
      console.log('Loading intl-tel-input library...');
      loadCss(cssUrl);
      loadScript(jsUrl, function(){
        try {
          console.log('Initializing intl-tel-input on phone input...');
          var iti = window.intlTelInput(phoneInput, {
            initialCountry: 'in',
            separateDialCode: true,
            nationalMode: false,
            autoPlaceholder: 'aggressive',
            utilsScript: utilsUrl
          });
          phoneInput._iti = iti;
          console.log('intl-tel-input initialized successfully with separateDialCode: true');
          
          // Sync with country select if present
          var countrySelect = document.getElementById('country');
          if (countrySelect) {
            // Create a mapping from country names to ISO2 codes
            var countryMapping = {
              'afghanistan': 'af', 'albania': 'al', 'algeria': 'dz', 'andorra': 'ad', 'angola': 'ao',
              'argentina': 'ar', 'armenia': 'am', 'australia': 'au', 'austria': 'at', 'azerbaijan': 'az',
              'bahamas': 'bs', 'bahrain': 'bh', 'bangladesh': 'bd', 'belarus': 'by', 'belgium': 'be',
              'belize': 'bz', 'benin': 'bj', 'bhutan': 'bt', 'bolivia': 'bo', 'bosnia-and-herzegovina': 'ba',
              'botswana': 'bw', 'brazil': 'br', 'brunei': 'bn', 'bulgaria': 'bg', 'burkina-faso': 'bf',
              'burundi': 'bi', 'cambodia': 'kh', 'cameroon': 'cm', 'canada': 'ca', 'central-african-republic': 'cf',
              'chad': 'td', 'chile': 'cl', 'china': 'cn', 'colombia': 'co', 'comoros': 'km', 'congo': 'cg',
              'congo-democratic-republic': 'cd', 'costa-rica': 'cr', 'cote-divoire': 'ci', 'croatia': 'hr',
              'cuba': 'cu', 'cyprus': 'cy', 'czech-republic': 'cz', 'denmark': 'dk', 'djibouti': 'dj',
              'dominica': 'dm', 'dominican-republic': 'do', 'ecuador': 'ec', 'egypt': 'eg', 'el-salvador': 'sv',
              'equatorial-guinea': 'gq', 'eritrea': 'er', 'estonia': 'ee', 'eswatini': 'sz', 'ethiopia': 'et',
              'fiji': 'fj', 'finland': 'fi', 'france': 'fr', 'gabon': 'ga', 'gambia': 'gm', 'georgia': 'ge',
              'germany': 'de', 'ghana': 'gh', 'greece': 'gr', 'grenada': 'gd', 'guatemala': 'gt', 'guinea': 'gn',
              'guinea-bissau': 'gw', 'guyana': 'gy', 'haiti': 'ht', 'honduras': 'hn', 'hungary': 'hu',
              'iceland': 'is', 'india': 'in', 'indonesia': 'id', 'iran': 'ir', 'iraq': 'iq', 'ireland': 'ie',
              'israel': 'il', 'italy': 'it', 'jamaica': 'jm', 'japan': 'jp', 'jordan': 'jo', 'kazakhstan': 'kz',
              'kenya': 'ke', 'kiribati': 'ki', 'korea-north': 'kp', 'korea-south': 'kr', 'kuwait': 'kw',
              'kyrgyzstan': 'kg', 'laos': 'la', 'latvia': 'lv', 'lebanon': 'lb', 'lesotho': 'ls', 'liberia': 'lr',
              'libya': 'ly', 'liechtenstein': 'li', 'lithuania': 'lt', 'luxembourg': 'lu', 'madagascar': 'mg',
              'malawi': 'mw', 'malaysia': 'my', 'maldives': 'mv', 'mali': 'ml', 'malta': 'mt',
              'marshall-islands': 'mh', 'mauritania': 'mr', 'mauritius': 'mu', 'mexico': 'mx', 'micronesia': 'fm',
              'moldova': 'md', 'monaco': 'mc', 'mongolia': 'mn', 'montenegro': 'me', 'morocco': 'ma',
              'mozambique': 'mz', 'myanmar': 'mm', 'namibia': 'na', 'nauru': 'nr', 'nepal': 'np',
              'netherlands': 'nl', 'new-zealand': 'nz', 'nicaragua': 'ni', 'niger': 'ne', 'nigeria': 'ng',
              'north-macedonia': 'mk', 'norway': 'no', 'oman': 'om', 'pakistan': 'pk', 'palau': 'pw',
              'palestine': 'ps', 'panama': 'pa', 'papua-new-guinea': 'pg', 'paraguay': 'py', 'peru': 'pe',
              'philippines': 'ph', 'poland': 'pl', 'portugal': 'pt', 'qatar': 'qa', 'romania': 'ro',
              'russia': 'ru', 'rwanda': 'rw', 'samoa': 'ws', 'san-marino': 'sm', 'sao-tome-and-principe': 'st',
              'saudi-arabia': 'sa', 'senegal': 'sn', 'serbia': 'rs', 'seychelles': 'sc', 'sierra-leone': 'sl',
              'singapore': 'sg', 'slovakia': 'sk', 'slovenia': 'si', 'solomon-islands': 'sb', 'somalia': 'so',
              'south-africa': 'za', 'south-sudan': 'ss', 'spain': 'es', 'sri-lanka': 'lk', 'sudan': 'sd',
              'suriname': 'sr', 'sweden': 'se', 'switzerland': 'ch', 'syria': 'sy', 'taiwan': 'tw',
              'tajikistan': 'tj', 'tanzania': 'tz', 'thailand': 'th', 'timor-leste': 'tl', 'togo': 'tg',
              'tonga': 'to', 'trinidad-and-tobago': 'tt', 'tunisia': 'tn', 'turkey': 'tr', 'turkmenistan': 'tm',
              'tuvalu': 'tv', 'uganda': 'ug', 'ukraine': 'ua', 'united-arab-emirates': 'ae',
              'united-kingdom': 'gb', 'united-states': 'us', 'uruguay': 'uy', 'uzbekistan': 'uz',
              'vanuatu': 'vu', 'vatican-city': 'va', 'venezuela': 've', 'vietnam': 'vn', 'yemen': 'ye',
              'zambia': 'zm', 'zimbabwe': 'zw'
            };
            // expose globally for other helpers/fallbacks
            try { window.countryMapping = countryMapping; } catch(_) {}
            
            function syncCountryToPhone() {
              if (!iti || !countrySelect) return;
              var selectedValue = countrySelect.value;
              console.log('Country selected:', selectedValue);
              
              if (selectedValue && countryMapping[selectedValue]) {
                var iso2 = countryMapping[selectedValue];
                iti.setCountry(iso2);
                var countryData = iti.getSelectedCountryData();
                console.log('Main form: Country synced to', countryData.name, '+' + countryData.dialCode);
                try {
                  var codeEl1 = document.getElementById('contact-dial-code');
                  if (codeEl1 && countryData && countryData.dialCode) {
                    codeEl1.textContent = '+' + String(countryData.dialCode);
                  }
                } catch(_) {}
              }
            }
            
            countrySelect.addEventListener('change', function(){ 
              console.log('Country change event triggered');
              syncCountryToPhone();
            });
            countrySelect.addEventListener('input', syncCountryToPhone);
            
            // Set initial sync
            syncCountryToPhone();
          }
          
          console.log('intl-tel-input initialized for main contact form with India as default');
        } catch(e) {
          console.error('Failed to initialize intl-tel-input:', e);
        }
      });
    });
    
    // Fallback initialization in case DOM ready already fired
    setTimeout(function(){
      var phoneInput = document.getElementById('contact');
      if (phoneInput && !phoneInput._iti) {
        console.log('Fallback: Initializing intl-tel-input (respecting current selection)...');
        var countrySelect = document.getElementById('country');
        var selectedValue = (countrySelect && countrySelect.value) ? countrySelect.value : 'india';
        var iso2 = (window.countryMapping && window.countryMapping[selectedValue]) || 'in';
        if (window.intlTelInput) {
          try {
            var iti = window.intlTelInput(phoneInput, {
              initialCountry: iso2,
              separateDialCode: true,
              nationalMode: false,
              autoPlaceholder: 'aggressive',
              utilsScript: 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/js/utils.js'
            });
            phoneInput._iti = iti;
            console.log('Fallback: intl-tel-input initialized with', iso2);
          } catch(e) {
            console.error('Fallback: Failed to initialize intl-tel-input:', e);
          }
        }
      }
    }, 1000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();

// Unified floating-action stack (vmg-help.js) exclusively owns #whatsapp-float.
// Do not create a standalone legacy WhatsApp link on DOMContentLoaded.

// Lightweight country code sync for contact form custom phone input
document.addEventListener('DOMContentLoaded', function() {
  try {
    var countrySelect = document.getElementById('country');
    var codeEl = document.getElementById('contact-dial-code');
    var phoneEl = document.getElementById('contact');
    if (!countrySelect || !codeEl || !phoneEl) return;

    // Build a robust slug -> {iso2, dialCode} map from intl-tel-input data
    function slugify(s){
      return String(s || '')
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    var slugToCountry = {};
    try {
      var cdList = (window.intlTelInputGlobals && window.intlTelInputGlobals.getCountryData)
        ? window.intlTelInputGlobals.getCountryData()
        : [];
      for (var i = 0; i < cdList.length; i++) {
        var cd = cdList[i];
        var base = slugify(cd.name);
        slugToCountry[base] = { iso2: cd.iso2, dialCode: String(cd.dialCode) };
        // Provide a few tolerant variants to match our select values
        // Remove common fillers like "of-the"
        var noOfThe = base.replace(/-of-the/g, '');
        slugToCountry[noOfThe] = slugToCountry[base];
        // Compact articles e.g., cote-d-ivoire -> cote-divoire
        var compactArticles = base.replace(/-d-/g, '-');
        slugToCountry[compactArticles] = slugToCountry[base];
      }
      // Also wire our existing value->iso2 mapping if present
      if (window.countryMapping) {
        Object.keys(window.countryMapping).forEach(function(val){
          var iso2 = window.countryMapping[val];
          var entry = null;
          var byText = slugToCountry[slugify(val)];
          if (byText && byText.dialCode) { entry = byText; }
          else if (window.iso2ToDial && window.iso2ToDial[iso2]) { entry = { iso2: iso2, dialCode: window.iso2ToDial[iso2] }; }
          if (entry) slugToCountry[slugify(val)] = entry;
        });
      }
    } catch(_){ }

    function getSelectedInfo(){
      var opt = countrySelect.options[countrySelect.selectedIndex];
      var value = countrySelect.value || '';
      var valSlug = slugify(value);
      var textSlug = slugify(opt ? opt.text : '');

      // 1) Prefer exact mapping value -> iso2 -> dial
      var iso2 = (window.countryMapping && window.countryMapping[value]) || null;
      if (!iso2 && window.countryMapping) {
        // try text slug lookup against keys
        Object.keys(window.countryMapping).some(function(k){
          if (slugify(k) === textSlug) { iso2 = window.countryMapping[k]; return true; }
          return false;
        });
      }
      if (iso2 && window.iso2ToDial && window.iso2ToDial[iso2]) {
        return { iso2: iso2, dial: String(window.iso2ToDial[iso2]) };
      }

      // 2) Use slug map built from intl data
      var match = slugToCountry[valSlug] || slugToCountry[textSlug];
      if (match) return { iso2: match.iso2, dial: match.dialCode };

      // 3) Fallback to plugin current selection
      try {
        if (phoneEl._iti && typeof phoneEl._iti.getSelectedCountryData === 'function') {
          var cur = phoneEl._iti.getSelectedCountryData();
          if (cur && cur.iso2 && cur.dialCode) return { iso2: cur.iso2, dial: String(cur.dialCode) };
        }
      } catch(_){ }

      return { iso2: 'in', dial: '91' };
    }

    function updateDialCode(){
      var info = getSelectedInfo();
      codeEl.textContent = '+' + info.dial;
      // If plugin exists, try to keep it in sync as well
      try {
        if (phoneEl._iti && typeof phoneEl._iti.setCountry === 'function' && info.iso2) {
          phoneEl._iti.setCountry(info.iso2);
        }
      } catch(_){ }
    }

    var timer = null;
    function scheduleUpdate(){
      if (timer) clearTimeout(timer);
      timer = setTimeout(updateDialCode, 50); // allow other listeners (like setCountry) first
    }

    // Precompute dial codes for each <option> for deterministic lookups
    (function buildOptionDialMap(){
      try {
        var countryData = (window.intlTelInputGlobals && window.intlTelInputGlobals.getCountryData)
          ? window.intlTelInputGlobals.getCountryData()
          : [];
        var byIso2 = {};
        for (var i=0;i<countryData.length;i++){ byIso2[countryData[i].iso2] = String(countryData[i].dialCode); }
        for (var j=0;j<countrySelect.options.length;j++){
          var opt = countrySelect.options[j];
          var v = opt.value || '';
          var iso2 = (window.countryMapping && window.countryMapping[v]) || null;
          if (!iso2) {
            // try match by text against our slug map
            var m = slugToCountry[slugify(opt.text)];
            if (m) iso2 = m.iso2;
          }
          var dial = (iso2 && (window.iso2ToDial && window.iso2ToDial[iso2])) ? window.iso2ToDial[iso2]
                    : (iso2 && byIso2[iso2]) ? byIso2[iso2]
                    : null;
          if (!dial) {
            var m2 = slugToCountry[slugify(opt.text)] || slugToCountry[slugify(v)];
            if (m2) dial = m2.dialCode;
          }
          if (dial) opt.dataset.dial = String(dial);
        }
      } catch(_){ }
    })();

    function updateFromOption(){
      var sel = countrySelect.options[countrySelect.selectedIndex];
      var info = getSelectedInfo();
      // Prefer driving plugin by iso2 derived from dropdown for 100% accuracy
      try {
        if (phoneEl._iti && typeof phoneEl._iti.setCountry === 'function' && info.iso2) {
          phoneEl._iti.setCountry(info.iso2);
          setTimeout(function(){
            try {
              var cd = phoneEl._iti.getSelectedCountryData();
              if (cd && cd.dialCode) { codeEl.textContent = '+' + String(cd.dialCode); return; }
            } catch(_) {}
            codeEl.textContent = '+' + info.dial;
          }, 10);
          return;
        }
      } catch(_) {}
      var dial = (sel && sel.dataset && sel.dataset.dial) ? sel.dataset.dial : info.dial;
      codeEl.textContent = '+' + dial;
    }

    countrySelect.addEventListener('change', function(){ scheduleUpdate(); setTimeout(updateFromOption, 20); });
    countrySelect.addEventListener('input', function(){ scheduleUpdate(); setTimeout(updateFromOption, 20); });
    // Initial default: use India only if nothing selected; otherwise honor current selection
    if (!countrySelect.value) { countrySelect.value = 'india'; }
    setTimeout(function(){
      try {
        if (phoneEl._iti) {
          var info = getSelectedInfo();
          if (info && info.iso2) { phoneEl._iti.setCountry(info.iso2); }
        }
      } catch(_){}
      updateFromOption();
    }, 250);

    // Also react when phone plugin country changes
    phoneEl.addEventListener('countrychange', function(){
      setTimeout(updateDialCode, 10);
    });
  } catch(_){ }
});

// Opening popup form (Home + Market; document-lifecycle state)
(function(){
  var SHOW_DELAY_MS = 2000;
  var REOPEN_DELAY_MS = 45000;
  var submittedThisPageLoad = false;
  var isPopupOpen = false;
  var popupReopenTimer = null;
  var initialPopupTimer = null;

  function normalizedPopupPath() {
    try {
      var path = (window.location && window.location.pathname) ? window.location.pathname : '/';
      if (!path) return '/';
      return path.replace(/\/{2,}/g, '/');
    } catch(e) {}
    return '/';
  }

  function isPopupEligiblePage() {
    var path = normalizedPopupPath();
    return path === '/' ||
      path === '/index.html' ||
      path === '/market/' ||
      path === '/market/' ||
      path === '/market/';
  }

  function shouldShowPopup() {
    return isPopupEligiblePage() && !submittedThisPageLoad && !isPopupOpen;
  }

  function clearPopupReopenTimer() {
    if (popupReopenTimer === null) return;
    window.clearTimeout(popupReopenTimer);
    popupReopenTimer = null;
  }

  function schedulePopupReopen() {
    clearPopupReopenTimer();
    if (!isPopupEligiblePage() || submittedThisPageLoad) return;

    popupReopenTimer = window.setTimeout(function(){
      popupReopenTimer = null;
      if (!submittedThisPageLoad && !isPopupOpen) {
        createPopup();
      }
    }, REOPEN_DELAY_MS);
  }

  function buildCountryOptions() {
    var select = document.getElementById('contact-form');
    var pageCountrySelect = document.getElementById('country');
    if (pageCountrySelect) {
      return pageCountrySelect.innerHTML;
    }
    return `
<option value="">Select country</option>
<option value="afghanistan">Afghanistan</option>
<option value="albania">Albania</option>
<option value="algeria">Algeria</option>
<option value="andorra">Andorra</option>
<option value="angola">Angola</option>
<option value="antigua-and-barbuda">Antigua and Barbuda</option>
<option value="argentina">Argentina</option>
<option value="armenia">Armenia</option>
<option value="australia">Australia</option>
<option value="austria">Austria</option>
<option value="azerbaijan">Azerbaijan</option>
<option value="bahamas">Bahamas</option>
<option value="bahrain">Bahrain</option>
<option value="bangladesh">Bangladesh</option>
<option value="barbados">Barbados</option>
<option value="belarus">Belarus</option>
<option value="belgium">Belgium</option>
<option value="belize">Belize</option>
<option value="benin">Benin</option>
<option value="bhutan">Bhutan</option>
<option value="bolivia">Bolivia</option>
<option value="bosnia-and-herzegovina">Bosnia and Herzegovina</option>
<option value="botswana">Botswana</option>
<option value="brazil">Brazil</option>
<option value="brunei">Brunei</option>
<option value="bulgaria">Bulgaria</option>
<option value="burkina-faso">Burkina Faso</option>
<option value="burundi">Burundi</option>
<option value="cabo-verde">Cabo Verde</option>
<option value="cambodia">Cambodia</option>
<option value="cameroon">Cameroon</option>
<option value="canada">Canada</option>
<option value="central-african-republic">Central African Republic</option>
<option value="chad">Chad</option>
<option value="chile">Chile</option>
<option value="china">China</option>
<option value="colombia">Colombia</option>
<option value="comoros">Comoros</option>
<option value="congo">Congo</option>
<option value="congo-democratic-republic">Congo, Democratic Republic of the</option>
<option value="costa-rica">Costa Rica</option>
<option value="cote-divoire">Côte d\'Ivoire</option>
<option value="croatia">Croatia</option>
<option value="cuba">Cuba</option>
<option value="cyprus">Cyprus</option>
<option value="czech-republic">Czech Republic</option>
<option value="denmark">Denmark</option>
<option value="djibouti">Djibouti</option>
<option value="dominica">Dominica</option>
<option value="dominican-republic">Dominican Republic</option>
<option value="ecuador">Ecuador</option>
<option value="egypt">Egypt</option>
<option value="el-salvador">El Salvador</option>
<option value="equatorial-guinea">Equatorial Guinea</option>
<option value="eritrea">Eritrea</option>
<option value="estonia">Estonia</option>
<option value="eswatini">Eswatini</option>
<option value="ethiopia">Ethiopia</option>
<option value="fiji">Fiji</option>
<option value="finland">Finland</option>
<option value="france">France</option>
<option value="gabon">Gabon</option>
<option value="gambia">Gambia</option>
<option value="georgia">Georgia</option>
<option value="germany">Germany</option>
<option value="ghana">Ghana</option>
<option value="greece">Greece</option>
<option value="grenada">Grenada</option>
<option value="guatemala">Guatemala</option>
<option value="guinea">Guinea</option>
<option value="guinea-bissau">Guinea-Bissau</option>
<option value="guyana">Guyana</option>
<option value="haiti">Haiti</option>
<option value="honduras">Honduras</option>
<option value="hungary">Hungary</option>
<option value="iceland">Iceland</option>
<option value="india">India</option>
<option value="indonesia">Indonesia</option>
<option value="iran">Iran</option>
<option value="iraq">Iraq</option>
<option value="ireland">Ireland</option>
<option value="israel">Israel</option>
<option value="italy">Italy</option>
<option value="jamaica">Jamaica</option>
<option value="japan">Japan</option>
<option value="jordan">Jordan</option>
<option value="kazakhstan">Kazakhstan</option>
<option value="kenya">Kenya</option>
<option value="kiribati">Kiribati</option>
<option value="korea-north">Korea, North</option>
<option value="korea-south">Korea, South</option>
<option value="kuwait">Kuwait</option>
<option value="kyrgyzstan">Kyrgyzstan</option>
<option value="laos">Laos</option>
<option value="latvia">Latvia</option>
<option value="lebanon">Lebanon</option>
<option value="lesotho">Lesotho</option>
<option value="liberia">Liberia</option>
<option value="libya">Libya</option>
<option value="liechtenstein">Liechtenstein</option>
<option value="lithuania">Lithuania</option>
<option value="luxembourg">Luxembourg</option>
<option value="madagascar">Madagascar</option>
<option value="malawi">Malawi</option>
<option value="malaysia">Malaysia</option>
<option value="maldives">Maldives</option>
<option value="mali">Mali</option>
<option value="malta">Malta</option>
<option value="marshall-islands">Marshall Islands</option>
<option value="mauritania">Mauritania</option>
<option value="mauritius">Mauritius</option>
<option value="mexico">Mexico</option>
<option value="micronesia">Micronesia</option>
<option value="moldova">Moldova</option>
<option value="monaco">Monaco</option>
<option value="mongolia">Mongolia</option>
<option value="montenegro">Montenegro</option>
<option value="morocco">Morocco</option>
<option value="mozambique">Mozambique</option>
<option value="myanmar">Myanmar</option>
<option value="namibia">Namibia</option>
<option value="nauru">Nauru</option>
<option value="nepal">Nepal</option>
<option value="netherlands">Netherlands</option>
<option value="new-zealand">New Zealand</option>
<option value="nicaragua">Nicaragua</option>
<option value="niger">Niger</option>
<option value="nigeria">Nigeria</option>
<option value="north-macedonia">North Macedonia</option>
<option value="norway">Norway</option>
<option value="oman">Oman</option>
<option value="pakistan">Pakistan</option>
<option value="palau">Palau</option>
<option value="palestine">Palestine</option>
<option value="panama">Panama</option>
<option value="papua-new-guinea">Papua New Guinea</option>
<option value="paraguay">Paraguay</option>
<option value="peru">Peru</option>
<option value="philippines">Philippines</option>
<option value="poland">Poland</option>
<option value="portugal">Portugal</option>
<option value="qatar">Qatar</option>
<option value="romania">Romania</option>
<option value="russia">Russia</option>
<option value="rwanda">Rwanda</option>
<option value="saint-kitts-and-nevis">Saint Kitts and Nevis</option>
<option value="saint-lucia">Saint Lucia</option>
<option value="saint-vincent-and-the-grenadines">Saint Vincent and the Grenadines</option>
<option value="samoa">Samoa</option>
<option value="san-marino">San Marino</option>
<option value="sao-tome-and-principe">São Tomé and Príncipe</option>
<option value="saudi-arabia">Saudi Arabia</option>
<option value="senegal">Senegal</option>
<option value="serbia">Serbia</option>
<option value="seychelles">Seychelles</option>
<option value="sierra-leone">Sierra Leone</option>
<option value="singapore">Singapore</option>
<option value="slovakia">Slovakia</option>
<option value="slovenia">Slovenia</option>
<option value="solomon-islands">Solomon Islands</option>
<option value="somalia">Somalia</option>
<option value="south-africa">South Africa</option>
<option value="south-sudan">South Sudan</option>
<option value="spain">Spain</option>
<option value="sri-lanka">Sri Lanka</option>
<option value="sudan">Sudan</option>
<option value="suriname">Suriname</option>
<option value="sweden">Sweden</option>
<option value="switzerland">Switzerland</option>
<option value="syria">Syria</option>
<option value="taiwan">Taiwan</option>
<option value="tajikistan">Tajikistan</option>
<option value="tanzania">Tanzania</option>
<option value="thailand">Thailand</option>
<option value="timor-leste">Timor-Leste</option>
<option value="togo">Togo</option>
<option value="tonga">Tonga</option>
<option value="trinidad-and-tobago">Trinidad and Tobago</option>
<option value="tunisia">Tunisia</option>
<option value="turkey">Turkey</option>
<option value="turkmenistan">Turkmenistan</option>
<option value="tuvalu">Tuvalu</option>
<option value="uganda">Uganda</option>
<option value="ukraine">Ukraine</option>
<option value="united-arab-emirates">United Arab Emirates</option>
<option value="united-kingdom">United Kingdom</option>
<option value="united-states">United States</option>
<option value="uruguay">Uruguay</option>
<option value="uzbekistan">Uzbekistan</option>
<option value="vanuatu">Vanuatu</option>
<option value="vatican-city">Vatican City</option>
<option value="venezuela">Venezuela</option>
<option value="vietnam">Vietnam</option>
<option value="yemen">Yemen</option>
<option value="zambia">Zambia</option>
<option value="zimbabwe">Zimbabwe</option>`;
  }

  function navigationBusy(){
    var nav=document.getElementById('site-nav');
    return !!(document.body && (document.body.classList.contains('vmg-desk-open') || document.body.classList.contains('menu-open') || document.body.classList.contains('vmg-reveal-hold') || document.body.classList.contains('vmg-c2-sheet-open') || (nav && nav.classList.contains('open')) || document.querySelector('.vmg-c2-mega:not([hidden]), .vmg-c2-small-menu:not([hidden])')));
  }
  function createPopup() {
    if(navigationBusy()){
      if(initialPopupTimer!==null)window.clearTimeout(initialPopupTimer);
      initialPopupTimer=window.setTimeout(function(){initialPopupTimer=null;createPopup();},5000);
      return;
    }
    if (!shouldShowPopup()) return;

    var overlay = document.createElement('div');
    overlay.className = 'opening-popup-overlay';
    // Accessibility and interaction: explicit non-dismissable overlay
    overlay.setAttribute('aria-hidden', 'false');

    var card = document.createElement('div');
    card.className = 'opening-popup-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', "Let's Stay Connected");

    card.innerHTML = `
      <div class="opening-popup-header">
        <div>
          <h3 class="opening-popup-title">Let's Stay Connected</h3>
          <p class="opening-popup-subtitle">Please share your details so we can reach you better.</p>
        </div>
        <button type="button" class="opening-popup-close" aria-label="Close">×</button>
      </div>
      <form class="opening-popup-form" novalidate>
        <div class="field">
          <label for="op-country">Country*</label>
          <select id="op-country" name="country" required aria-required="true">${buildCountryOptions()}</select>
          <div class="error-text" data-for="country"></div>
        </div>
        <div class="field">
          <label for="op-phone">Phone Number*</label>
          <div class="opening-phone-wrap">
            <div class="opening-dial-code" id="op-dial-code">+91</div>
            <input id="op-phone" name="contactNumber" type="tel" placeholder="Phone Number" inputmode="tel" required aria-required="true">
          </div>
          <div class="error-text" data-for="phone"></div>
        </div>
        <div class="field">
          <label for="op-email">Email ID*</label>
          <input id="op-email" name="EmailID" type="email" placeholder="Email ID" inputmode="email" autocomplete="email" required aria-required="true">
          <div class="error-text" data-for="email"></div>
        </div>
        <div class="opening-popup-actions">
          <button type="submit" class="opening-popup-submit">Submit</button>
        </div>
        <div class="opening-popup-success" style="display:none;">Thank you! We'll be in touch soon.</div>
      </form>`;

    overlay.appendChild(card);
    document.body.appendChild(overlay);
    clearPopupReopenTimer();
    isPopupOpen = true;

    // Lock body scroll while popup is open
    var __prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    var closeBtn = card.querySelector('.opening-popup-close');
    var form = card.querySelector('form');
    var submitBtn = card.querySelector('.opening-popup-submit');
    var successEl = card.querySelector('.opening-popup-success');
    var popupCountry = card.querySelector('#op-country');
    var popupPhone = card.querySelector('#op-phone');
    var popupDialCode = card.querySelector('#op-dial-code');
    var popupEmail = card.querySelector('#op-email');
    
    // Country mappings available immediately (used for UI + intl-tel-input when loaded)
    var __countryIso2ByValue = {
      'afghanistan': 'af', 'albania': 'al', 'algeria': 'dz', 'andorra': 'ad', 'angola': 'ao',
      'argentina': 'ar', 'armenia': 'am', 'australia': 'au', 'austria': 'at', 'azerbaijan': 'az',
      'bahamas': 'bs', 'bahrain': 'bh', 'bangladesh': 'bd', 'belarus': 'by', 'belgium': 'be',
      'belize': 'bz', 'benin': 'bj', 'bhutan': 'bt', 'bolivia': 'bo', 'bosnia-and-herzegovina': 'ba',
      'botswana': 'bw', 'brazil': 'br', 'brunei': 'bn', 'bulgaria': 'bg', 'burkina-faso': 'bf',
      'burundi': 'bi', 'cambodia': 'kh', 'cameroon': 'cm', 'canada': 'ca', 'central-african-republic': 'cf',
      'chad': 'td', 'chile': 'cl', 'china': 'cn', 'colombia': 'co', 'comoros': 'km', 'congo': 'cg',
      'congo-democratic-republic': 'cd', 'costa-rica': 'cr', 'cote-divoire': 'ci', 'croatia': 'hr',
      'cuba': 'cu', 'cyprus': 'cy', 'czech-republic': 'cz', 'denmark': 'dk', 'djibouti': 'dj',
      'dominica': 'dm', 'dominican-republic': 'do', 'ecuador': 'ec', 'egypt': 'eg', 'el-salvador': 'sv',
      'equatorial-guinea': 'gq', 'eritrea': 'er', 'estonia': 'ee', 'eswatini': 'sz', 'ethiopia': 'et',
      'fiji': 'fj', 'finland': 'fi', 'france': 'fr', 'gabon': 'ga', 'gambia': 'gm', 'georgia': 'ge',
      'germany': 'de', 'ghana': 'gh', 'greece': 'gr', 'grenada': 'gd', 'guatemala': 'gt', 'guinea': 'gn',
      'guinea-bissau': 'gw', 'guyana': 'gy', 'haiti': 'ht', 'honduras': 'hn', 'hungary': 'hu',
      'iceland': 'is', 'india': 'in', 'indonesia': 'id', 'iran': 'ir', 'iraq': 'iq', 'ireland': 'ie',
      'israel': 'il', 'italy': 'it', 'jamaica': 'jm', 'japan': 'jp', 'jordan': 'jo', 'kazakhstan': 'kz',
      'kenya': 'ke', 'kiribati': 'ki', 'korea-north': 'kp', 'korea-south': 'kr', 'kuwait': 'kw',
      'kyrgyzstan': 'kg', 'laos': 'la', 'latvia': 'lv', 'lebanon': 'lb', 'lesotho': 'ls', 'liberia': 'lr',
      'libya': 'ly', 'liechtenstein': 'li', 'lithuania': 'lt', 'luxembourg': 'lu', 'madagascar': 'mg',
      'malawi': 'mw', 'malaysia': 'my', 'maldives': 'mv', 'mali': 'ml', 'malta': 'mt',
      'marshall-islands': 'mh', 'mauritania': 'mr', 'mauritius': 'mu', 'mexico': 'mx', 'micronesia': 'fm',
      'moldova': 'md', 'monaco': 'mc', 'mongolia': 'mn', 'montenegro': 'me', 'morocco': 'ma',
      'mozambique': 'mz', 'myanmar': 'mm', 'namibia': 'na', 'nauru': 'nr', 'nepal': 'np',
      'netherlands': 'nl', 'new-zealand': 'nz', 'nicaragua': 'ni', 'niger': 'ne', 'nigeria': 'ng',
      'north-macedonia': 'mk', 'norway': 'no', 'oman': 'om', 'pakistan': 'pk', 'palau': 'pw',
      'palestine': 'ps', 'panama': 'pa', 'papua-new-guinea': 'pg', 'paraguay': 'py', 'peru': 'pe',
      'philippines': 'ph', 'poland': 'pl', 'portugal': 'pt', 'qatar': 'qa', 'romania': 'ro',
      'russia': 'ru', 'rwanda': 'rw', 'samoa': 'ws', 'san-marino': 'sm', 'sao-tome-and-principe': 'st',
      'saudi-arabia': 'sa', 'senegal': 'sn', 'serbia': 'rs', 'seychelles': 'sc', 'sierra-leone': 'sl',
      'singapore': 'sg', 'slovakia': 'sk', 'slovenia': 'si', 'solomon-islands': 'sb', 'somalia': 'so',
      'south-africa': 'za', 'south-sudan': 'ss', 'spain': 'es', 'sri-lanka': 'lk', 'sudan': 'sd',
      'suriname': 'sr', 'sweden': 'se', 'switzerland': 'ch', 'syria': 'sy', 'taiwan': 'tw',
      'tajikistan': 'tj', 'tanzania': 'tz', 'thailand': 'th', 'timor-leste': 'tl', 'togo': 'tg',
      'tonga': 'to', 'trinidad-and-tobago': 'tt', 'tunisia': 'tn', 'turkey': 'tr', 'turkmenistan': 'tm',
      'tuvalu': 'tv', 'uganda': 'ug', 'ukraine': 'ua', 'united-arab-emirates': 'ae',
      'united-kingdom': 'gb', 'united-states': 'us', 'uruguay': 'uy', 'uzbekistan': 'uz',
      'vanuatu': 'vu', 'vatican-city': 'va', 'venezuela': 've', 'vietnam': 'vn', 'yemen': 'ye',
      'zambia': 'zm', 'zimbabwe': 'zw'
    };
    var __dialCodeByValue = {
      'afghanistan': '93', 'albania': '355', 'algeria': '213', 'andorra': '376', 'angola': '244',
      'argentina': '54', 'armenia': '374', 'australia': '61', 'austria': '43', 'azerbaijan': '994',
      'bahamas': '1242', 'bahrain': '973', 'bangladesh': '880', 'belarus': '375', 'belgium': '32',
      'belize': '501', 'benin': '229', 'bhutan': '975', 'bolivia': '591', 'bosnia-and-herzegovina': '387',
      'botswana': '267', 'brazil': '55', 'brunei': '673', 'bulgaria': '359', 'burkina-faso': '226',
      'burundi': '257', 'cambodia': '855', 'cameroon': '237', 'canada': '1', 'central-african-republic': '236',
      'chad': '235', 'chile': '56', 'china': '86', 'colombia': '57', 'comoros': '269', 'congo': '242',
      'congo-democratic-republic': '243', 'costa-rica': '506', 'cote-divoire': '225', 'croatia': '385',
      'cuba': '53', 'cyprus': '357', 'czech-republic': '420', 'denmark': '45', 'djibouti': '253',
      'dominica': '1767', 'dominican-republic': '1809', 'ecuador': '593', 'egypt': '20', 'el-salvador': '503',
      'equatorial-guinea': '240', 'eritrea': '291', 'estonia': '372', 'eswatini': '268', 'ethiopia': '251',
      'fiji': '679', 'finland': '358', 'france': '33', 'gabon': '241', 'gambia': '220', 'georgia': '995',
      'germany': '49', 'ghana': '233', 'greece': '30', 'grenada': '1473', 'guatemala': '502', 'guinea': '224',
      'guinea-bissau': '245', 'guyana': '592', 'haiti': '509', 'honduras': '504', 'hungary': '36',
      'iceland': '354', 'india': '91', 'indonesia': '62', 'iran': '98', 'iraq': '964', 'ireland': '353',
      'israel': '972', 'italy': '39', 'jamaica': '1876', 'japan': '81', 'jordan': '962', 'kazakhstan': '7',
      'kenya': '254', 'kiribati': '686', 'korea-north': '850', 'korea-south': '82', 'kuwait': '965',
      'kyrgyzstan': '996', 'laos': '856', 'latvia': '371', 'lebanon': '961', 'lesotho': '266', 'liberia': '231',
      'libya': '218', 'liechtenstein': '423', 'lithuania': '370', 'luxembourg': '352', 'madagascar': '261',
      'malawi': '265', 'malaysia': '60', 'maldives': '960', 'mali': '223', 'malta': '356',
      'marshall-islands': '692', 'mauritania': '222', 'mauritius': '230', 'mexico': '52', 'micronesia': '691',
      'moldova': '373', 'monaco': '377', 'mongolia': '976', 'montenegro': '382', 'morocco': '212',
      'mozambique': '258', 'myanmar': '95', 'namibia': '264', 'nauru': '674', 'nepal': '977',
      'netherlands': '31', 'new-zealand': '64', 'nicaragua': '505', 'niger': '227', 'nigeria': '234',
      'north-macedonia': '389', 'norway': '47', 'oman': '968', 'pakistan': '92', 'palau': '680',
      'palestine': '970', 'panama': '507', 'papua-new-guinea': '675', 'paraguay': '595', 'peru': '51',
      'philippines': '63', 'poland': '48', 'portugal': '351', 'qatar': '974', 'romania': '40',
      'russia': '7', 'rwanda': '250', 'samoa': '685', 'san-marino': '378', 'sao-tome-and-principe': '239',
      'saudi-arabia': '966', 'senegal': '221', 'serbia': '381', 'seychelles': '248', 'sierra-leone': '232',
      'singapore': '65', 'slovakia': '421', 'slovenia': '386', 'solomon-islands': '677', 'somalia': '252',
      'south-africa': '27', 'south-sudan': '211', 'spain': '34', 'sri-lanka': '94', 'sudan': '249',
      'suriname': '597', 'sweden': '46', 'switzerland': '41', 'syria': '963', 'taiwan': '886',
      'tajikistan': '992', 'tanzania': '255', 'thailand': '66', 'timor-leste': '670', 'togo': '228',
      'tonga': '676', 'trinidad-and-tobago': '1868', 'tunisia': '216', 'turkey': '90', 'turkmenistan': '993',
      'tuvalu': '688', 'uganda': '256', 'ukraine': '380', 'united-arab-emirates': '971',
      'united-kingdom': '44', 'united-states': '1', 'uruguay': '598', 'uzbekistan': '998',
      'vanuatu': '678', 'vatican-city': '379', 'venezuela': '58', 'vietnam': '84', 'yemen': '967',
      'zambia': '260', 'zimbabwe': '263'
    };
    
    function syncCountryUIAndITI(){
      if (!popupCountry) return;
      var val = popupCountry.value;
      // Update visible dial code immediately
      if (popupDialCode && __dialCodeByValue[val]) {
        popupDialCode.textContent = '+' + __dialCodeByValue[val];
      }
      // Update intl-tel-input when available
      try {
        if (popupPhone && popupPhone._iti && __countryIso2ByValue[val]) {
          popupPhone._iti.setCountry(__countryIso2ByValue[val]);
        }
      } catch(_) {}
    }
    
    // Attach listeners immediately so UI updates even before library loads
    if (popupCountry) {
      popupCountry.addEventListener('change', syncCountryUIAndITI);
      popupCountry.addEventListener('input', syncCountryUIAndITI);
      popupCountry.addEventListener('click', function(){ setTimeout(syncCountryUIAndITI, 0); });
    }
    
    // Default to India if no value is preselected
    if (popupCountry && !popupCountry.value) {
      try { popupCountry.value = 'india'; } catch(_) {}
    }
    // Ensure UI shows correct dial code immediately
    try { syncCountryUIAndITI && syncCountryUIAndITI(); } catch(_) {}

    // Initialize intl-tel-input for popup phone field
    (function initPopupIntlTel(){
      function loadCss(href){
        if (document.getElementById('__iti_css__')) return;
        var link = document.createElement('link'); 
        link.id = '__iti_css__';
        link.rel = 'stylesheet'; 
        link.href = href; 
        var premium=document.querySelector('link[href*="vmg-premium-system.css"]');
        if (premium) document.head.insertBefore(link,premium); else document.head.appendChild(link);
      }
      
      function loadScript(src, cb){
        var s = document.getElementById('__iti_js__');
        if (window.intlTelInput) { 
          cb && cb(); 
          return; 
        }
        if (!s) {
          s = document.createElement('script'); 
          s.id = '__iti_js__';
          s.src = src; 
          s.async = true; 
          s.onload = cb; 
          s.onerror = function(){}; 
          document.head.appendChild(s);
        } else {
          s.onload = cb;
        }
      }
      
      var cssUrl = 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/css/intlTelInput.min.css';
      var jsUrl = 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/js/intlTelInput.min.js';
      var utilsUrl = 'https://cdn.jsdelivr.net/npm/intl-tel-input@18.5.12/build/js/utils.js';
      
      try { loadCss(cssUrl); } catch(_) {}
      
      loadScript(jsUrl, function(){
        try {
          if (!window.intlTelInput || !popupPhone) return;
          
          var iti = window.intlTelInput(popupPhone, {
            initialCountry: 'in',
            separateDialCode: false,
            nationalMode: false, // capture full international format
            autoPlaceholder: 'aggressive',
            utilsScript: utilsUrl
          });
          
          popupPhone._iti = iti;
          
          // Sync with country select if present
          if (popupCountry) {
            // Use the same country mapping as main form
            var countryMapping = {
              'afghanistan': 'af', 'albania': 'al', 'algeria': 'dz', 'andorra': 'ad', 'angola': 'ao',
              'argentina': 'ar', 'armenia': 'am', 'australia': 'au', 'austria': 'at', 'azerbaijan': 'az',
              'bahamas': 'bs', 'bahrain': 'bh', 'bangladesh': 'bd', 'belarus': 'by', 'belgium': 'be',
              'belize': 'bz', 'benin': 'bj', 'bhutan': 'bt', 'bolivia': 'bo', 'bosnia-and-herzegovina': 'ba',
              'botswana': 'bw', 'brazil': 'br', 'brunei': 'bn', 'bulgaria': 'bg', 'burkina-faso': 'bf',
              'burundi': 'bi', 'cambodia': 'kh', 'cameroon': 'cm', 'canada': 'ca', 'central-african-republic': 'cf',
              'chad': 'td', 'chile': 'cl', 'china': 'cn', 'colombia': 'co', 'comoros': 'km', 'congo': 'cg',
              'congo-democratic-republic': 'cd', 'costa-rica': 'cr', 'cote-divoire': 'ci', 'croatia': 'hr',
              'cuba': 'cu', 'cyprus': 'cy', 'czech-republic': 'cz', 'denmark': 'dk', 'djibouti': 'dj',
              'dominica': 'dm', 'dominican-republic': 'do', 'ecuador': 'ec', 'egypt': 'eg', 'el-salvador': 'sv',
              'equatorial-guinea': 'gq', 'eritrea': 'er', 'estonia': 'ee', 'eswatini': 'sz', 'ethiopia': 'et',
              'fiji': 'fj', 'finland': 'fi', 'france': 'fr', 'gabon': 'ga', 'gambia': 'gm', 'georgia': 'ge',
              'germany': 'de', 'ghana': 'gh', 'greece': 'gr', 'grenada': 'gd', 'guatemala': 'gt', 'guinea': 'gn',
              'guinea-bissau': 'gw', 'guyana': 'gy', 'haiti': 'ht', 'honduras': 'hn', 'hungary': 'hu',
              'iceland': 'is', 'india': 'in', 'indonesia': 'id', 'iran': 'ir', 'iraq': 'iq', 'ireland': 'ie',
              'israel': 'il', 'italy': 'it', 'jamaica': 'jm', 'japan': 'jp', 'jordan': 'jo', 'kazakhstan': 'kz',
              'kenya': 'ke', 'kiribati': 'ki', 'korea-north': 'kp', 'korea-south': 'kr', 'kuwait': 'kw',
              'kyrgyzstan': 'kg', 'laos': 'la', 'latvia': 'lv', 'lebanon': 'lb', 'lesotho': 'ls', 'liberia': 'lr',
              'libya': 'ly', 'liechtenstein': 'li', 'lithuania': 'lt', 'luxembourg': 'lu', 'madagascar': 'mg',
              'malawi': 'mw', 'malaysia': 'my', 'maldives': 'mv', 'mali': 'ml', 'malta': 'mt',
              'marshall-islands': 'mh', 'mauritania': 'mr', 'mauritius': 'mu', 'mexico': 'mx', 'micronesia': 'fm',
              'moldova': 'md', 'monaco': 'mc', 'mongolia': 'mn', 'montenegro': 'me', 'morocco': 'ma',
              'mozambique': 'mz', 'myanmar': 'mm', 'namibia': 'na', 'nauru': 'nr', 'nepal': 'np',
              'netherlands': 'nl', 'new-zealand': 'nz', 'nicaragua': 'ni', 'niger': 'ne', 'nigeria': 'ng',
              'north-macedonia': 'mk', 'norway': 'no', 'oman': 'om', 'pakistan': 'pk', 'palau': 'pw',
              'palestine': 'ps', 'panama': 'pa', 'papua-new-guinea': 'pg', 'paraguay': 'py', 'peru': 'pe',
              'philippines': 'ph', 'poland': 'pl', 'portugal': 'pt', 'qatar': 'qa', 'romania': 'ro',
              'russia': 'ru', 'rwanda': 'rw', 'samoa': 'ws', 'san-marino': 'sm', 'sao-tome-and-principe': 'st',
              'saudi-arabia': 'sa', 'senegal': 'sn', 'serbia': 'rs', 'seychelles': 'sc', 'sierra-leone': 'sl',
              'singapore': 'sg', 'slovakia': 'sk', 'slovenia': 'si', 'solomon-islands': 'sb', 'somalia': 'so',
              'south-africa': 'za', 'south-sudan': 'ss', 'spain': 'es', 'sri-lanka': 'lk', 'sudan': 'sd',
              'suriname': 'sr', 'sweden': 'se', 'switzerland': 'ch', 'syria': 'sy', 'taiwan': 'tw',
              'tajikistan': 'tj', 'tanzania': 'tz', 'thailand': 'th', 'timor-leste': 'tl', 'togo': 'tg',
              'tonga': 'to', 'trinidad-and-tobago': 'tt', 'tunisia': 'tn', 'turkey': 'tr', 'turkmenistan': 'tm',
              'tuvalu': 'tv', 'uganda': 'ug', 'ukraine': 'ua', 'united-arab-emirates': 'ae',
              'united-kingdom': 'gb', 'united-states': 'us', 'uruguay': 'uy', 'uzbekistan': 'uz',
              'vanuatu': 'vu', 'vatican-city': 'va', 'venezuela': 've', 'vietnam': 'vn', 'yemen': 'ye',
              'zambia': 'zm', 'zimbabwe': 'zw'
            };
            
            // Direct country to dial code mapping as fallback
            var countryDialCodes = {
              'afghanistan': '93', 'albania': '355', 'algeria': '213', 'andorra': '376', 'angola': '244',
              'argentina': '54', 'armenia': '374', 'australia': '61', 'austria': '43', 'azerbaijan': '994',
              'bahamas': '1242', 'bahrain': '973', 'bangladesh': '880', 'belarus': '375', 'belgium': '32',
              'belize': '501', 'benin': '229', 'bhutan': '975', 'bolivia': '591', 'bosnia-and-herzegovina': '387',
              'botswana': '267', 'brazil': '55', 'brunei': '673', 'bulgaria': '359', 'burkina-faso': '226',
              'burundi': '257', 'cambodia': '855', 'cameroon': '237', 'canada': '1', 'central-african-republic': '236',
              'chad': '235', 'chile': '56', 'china': '86', 'colombia': '57', 'comoros': '269', 'congo': '242',
              'congo-democratic-republic': '243', 'costa-rica': '506', 'cote-divoire': '225', 'croatia': '385',
              'cuba': '53', 'cyprus': '357', 'czech-republic': '420', 'denmark': '45', 'djibouti': '253',
              'dominica': '1767', 'dominican-republic': '1809', 'ecuador': '593', 'egypt': '20', 'el-salvador': '503',
              'equatorial-guinea': '240', 'eritrea': '291', 'estonia': '372', 'eswatini': '268', 'ethiopia': '251',
              'fiji': '679', 'finland': '358', 'france': '33', 'gabon': '241', 'gambia': '220', 'georgia': '995',
              'germany': '49', 'ghana': '233', 'greece': '30', 'grenada': '1473', 'guatemala': '502', 'guinea': '224',
              'guinea-bissau': '245', 'guyana': '592', 'haiti': '509', 'honduras': '504', 'hungary': '36',
              'iceland': '354', 'india': '91', 'indonesia': '62', 'iran': '98', 'iraq': '964', 'ireland': '353',
              'israel': '972', 'italy': '39', 'jamaica': '1876', 'japan': '81', 'jordan': '962', 'kazakhstan': '7',
              'kenya': '254', 'kiribati': '686', 'korea-north': '850', 'korea-south': '82', 'kuwait': '965',
              'kyrgyzstan': '996', 'laos': '856', 'latvia': '371', 'lebanon': '961', 'lesotho': '266', 'liberia': '231',
              'libya': '218', 'liechtenstein': '423', 'lithuania': '370', 'luxembourg': '352', 'madagascar': '261',
              'malawi': '265', 'malaysia': '60', 'maldives': '960', 'mali': '223', 'malta': '356',
              'marshall-islands': '692', 'mauritania': '222', 'mauritius': '230', 'mexico': '52', 'micronesia': '691',
              'moldova': '373', 'monaco': '377', 'mongolia': '976', 'montenegro': '382', 'morocco': '212',
              'mozambique': '258', 'myanmar': '95', 'namibia': '264', 'nauru': '674', 'nepal': '977',
              'netherlands': '31', 'new-zealand': '64', 'nicaragua': '505', 'niger': '227', 'nigeria': '234',
              'north-macedonia': '389', 'norway': '47', 'oman': '968', 'pakistan': '92', 'palau': '680',
              'palestine': '970', 'panama': '507', 'papua-new-guinea': '675', 'paraguay': '595', 'peru': '51',
              'philippines': '63', 'poland': '48', 'portugal': '351', 'qatar': '974', 'romania': '40',
              'russia': '7', 'rwanda': '250', 'samoa': '685', 'san-marino': '378', 'sao-tome-and-principe': '239',
              'saudi-arabia': '966', 'senegal': '221', 'serbia': '381', 'seychelles': '248', 'sierra-leone': '232',
              'singapore': '65', 'slovakia': '421', 'slovenia': '386', 'solomon-islands': '677', 'somalia': '252',
              'south-africa': '27', 'south-sudan': '211', 'spain': '34', 'sri-lanka': '94', 'sudan': '249',
              'suriname': '597', 'sweden': '46', 'switzerland': '41', 'syria': '963', 'taiwan': '886',
              'tajikistan': '992', 'tanzania': '255', 'thailand': '66', 'timor-leste': '670', 'togo': '228',
              'tonga': '676', 'trinidad-and-tobago': '1868', 'tunisia': '216', 'turkey': '90', 'turkmenistan': '993',
              'tuvalu': '688', 'uganda': '256', 'ukraine': '380', 'united-arab-emirates': '971',
              'united-kingdom': '44', 'united-states': '1', 'uruguay': '598', 'uzbekistan': '998',
              'vanuatu': '678', 'vatican-city': '379', 'venezuela': '58', 'vietnam': '84', 'yemen': '967',
              'zambia': '260', 'zimbabwe': '263'
            };
            
            function syncCountryToPhone() {
              if (!popupCountry) {
                console.log('Popup sync failed: popupCountry not available');
                return;
              }
              var selectedValue = popupCountry.value;
              console.log('Popup country selected:', selectedValue);
              
              // Always use the fallback method first for immediate response
              updateDialCodeFallback(selectedValue);
              
              // Then try to update intl-tel-input if available (for phone validation)
              if (iti && selectedValue && countryMapping[selectedValue]) {
                var iso2 = countryMapping[selectedValue];
                console.log('Setting country to ISO2:', iso2);
                try {
                  iti.setCountry(iso2);
                  console.log('intl-tel-input country set to:', iso2);
                } catch(e) {
                  console.log('Error setting intl-tel-input country:', e);
                }
              }
            }
            
            function updateDialCodeFallback(selectedValue) {
              if (selectedValue && countryDialCodes[selectedValue]) {
                var dialCode = countryDialCodes[selectedValue];
                console.log('Using fallback dial code for', selectedValue, ':', dialCode);
                
                if (popupDialCode) {
                  popupDialCode.textContent = '+' + dialCode;
                  console.log('Updated dial code display to:', '+' + dialCode);
                }
              } else {
                console.log('No dial code mapping found for country:', selectedValue);
              }
            }
            
            // Add multiple event listeners to ensure we catch all changes
            popupCountry.addEventListener('change', function(){ 
              console.log('Popup country change event triggered');
              syncCountryToPhone();
            });
            popupCountry.addEventListener('input', function(){
              console.log('Popup country input event triggered');
              syncCountryToPhone();
            });
            popupCountry.addEventListener('click', function(){
              console.log('Popup country click event triggered');
              // Small delay to allow dropdown to update
              setTimeout(syncCountryToPhone, 50);
            });
            
            // Set initial country and sync immediately
            if (popupCountry.value) {
              syncCountryToPhone();
            } else {
              // Set default to India if no value
              popupCountry.value = 'india';
              syncCountryToPhone();
            }
          }
          
          console.log('intl-tel-input initialized for popup with India as default');
        } catch(e) {
          console.error('Failed to initialize popup intl-tel-input:', e);
        }
      });
    })();

    function removePopup() {
      if (!isPopupOpen) return;
      isPopupOpen = false;
      card.classList.add('fade-out');
      setTimeout(function(){
        if (overlay.isConnected) overlay.remove();
        // Restore body scroll
        document.body.style.overflow = __prevBodyOverflow || '';
      }, 240);
    }

    function showError(key, msg) {
      var el = card.querySelector('.error-text[data-for="' + key + '"]');
      if (el) { el.textContent = msg || ''; el.classList.toggle('show', !!msg); }
    }

    function clearErrors() {
      ['country','phone','email'].forEach(function(k){ showError(k, ''); });
    }

    function validate(values) {
      var ok = true;
      clearErrors();
      if (!values.country) { showError('country', 'Please select country.'); ok = false; }
      if (!values.phone) { showError('phone', 'Please enter phone number.'); ok = false; }
      else if (!/^\+?[0-9\-()\s]{7,20}$/.test(values.phone)) { showError('phone', 'Not a valid phone number.'); ok = false; }
      if (!values.email) { showError('email', 'Please enter email.'); ok = false; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) { showError('email', 'Please enter a valid email.'); ok = false; }
      return ok;
    }

    // Disable submit until all required fields look valid (basic regex checks)
    function updateSubmitState() {
      try {
        var hasCountry = !!(popupCountry && popupCountry.value);
        var phoneVal = popupPhone && popupPhone.value.trim();
        var emailVal = popupEmail && popupEmail.value.trim();

        var phoneOk = !!phoneVal && /^\+?[0-9\-()\s]{7,20}$/.test(phoneVal);
        var emailOk = !!emailVal && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

        // Live inline errors for text fields: only show when user has typed something
        if (phoneVal && !phoneOk) {
          showError('phone', 'Not a valid phone number.');
        } else {
          showError('phone', '');
        }

        if (emailVal && !emailOk) {
          showError('email', 'Please enter a valid email.');
        } else {
          showError('email', '');
        }

        if (submitBtn) submitBtn.disabled = !(hasCountry && phoneOk && emailOk);
      } catch(_) {}
    }
    if (submitBtn) submitBtn.disabled = true;
    if (popupCountry) popupCountry.addEventListener('change', updateSubmitState);
    if (popupPhone) popupPhone.addEventListener('input', updateSubmitState);
    if (popupEmail) popupEmail.addEventListener('input', updateSubmitState);
    // Initial state
    updateSubmitState();

    function onClose() {
      if (!isPopupOpen) return;
      removePopup();
      schedulePopupReopen();
    }

    // Prevent overlay clicks from dismissing the popup or interacting with the page
    overlay.addEventListener('click', function(e){
      if (e.target === overlay) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    closeBtn.addEventListener('click', function(e){ e.preventDefault(); onClose(); });

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var country = card.querySelector('#op-country').value || '';
      var phone = card.querySelector('#op-phone').value.trim();
      var email = card.querySelector('#op-email').value.trim();

      var values = { country: country, phone: phone, email: email };
      if (!validate(values)) return;

      submittedThisPageLoad = true;
      clearPopupReopenTimer();
      submitBtn.disabled = true;

      // Prepare data and send to Google Apps Script used on the site
      var scriptUrl = (window.AppConfig && window.AppConfig.googleScriptUrl) || '';
      if (!scriptUrl) {
        // Preserve the existing client-side thank-you behavior if no endpoint is configured.
        successEl.style.display = 'block';
        successEl.textContent = "Thank you! Your details have been submitted.";
        setTimeout(removePopup, 1600);
        return;
      }

      var timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      });

      // Get full phone number with country code - always use country dropdown
      var fullPhone = (function(){
        var rawPhone = (phone || '').trim();
        var digits = rawPhone.replace(/\D/g, '');
        
        // If user already typed a number starting with +, use it as-is
        if (rawPhone.charAt(0) === '+') {
          return rawPhone.replace(/\s+/g, '');
        }
        
        // Otherwise, always prepend the dial code from the selected country
        try {
          var selectedVal = popupCountry && popupCountry.value;
          var dc = __dialCodeByValue && __dialCodeByValue[selectedVal];
          if (dc && digits) {
            return '+' + dc + digits;
          }
        } catch(_) {}
        
        // Final fallback: try intl-tel-input if available
        try {
          if (popupPhone && popupPhone._iti && typeof popupPhone._iti.getNumber === 'function') {
            var utils = (window.intlTelInputUtils || {}).numberFormat ? window.intlTelInputUtils : null;
            var number = utils ? popupPhone._iti.getNumber(utils.numberFormat.E164) : popupPhone._iti.getNumber();
            if (number) return String(number).replace(/\s+/g, '');
          }
        } catch(_) {}
        
        return rawPhone;
      })();

      // Normalize country text once to reuse across payload variants
      var countryText = (function(){
        try {
          var sel = popupCountry;
          if (sel) {
            var opt = sel.options && sel.options[sel.selectedIndex];
            return (opt && opt.text ? opt.text : (sel.value || '')).trim();
          }
        } catch(_) {}
        return country;
      })();

      // Build payload: include routing fields Apps Script expects AND exact header keys
      var data = {
        // routing/meta
        source: 'popup',
        submittedAt: timestamp,
        page: window.location.href,
        // standard keys that many scripts expect
        phone: fullPhone,
        email: email,
        country: countryText,
        // exact sheet headers to ensure correct placement
        'PHONE NUMBER': fullPhone,
        'MAIL ID': email,
        'Country': countryText
      };

      try {
        // Primary: JSON POST (no-cors) — Apps Script will still receive body
        try {
          fetch(scriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
        } catch(_) {}

        // Fallback: sendBeacon with JSON blob
        try {
          var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
          navigator.sendBeacon(scriptUrl, blob);
        } catch(_) {}

        // Final fallback: URL-encoded with both standard and header field names
        try {
          var formData = new URLSearchParams();
          formData.append('source', 'popup');
          formData.append('submittedAt', timestamp);
          formData.append('page', window.location.href);
          formData.append('phone', fullPhone);
          formData.append('email', email);
          formData.append('country', countryText);
          formData.append('PHONE NUMBER', fullPhone);
          formData.append('MAIL ID', email);
          formData.append('Country', countryText);
          fetch(scriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData.toString()
          });
        } catch(_) {}

        // User feedback
        successEl.style.display = 'block';
        successEl.textContent = "Thank you! Your details have been submitted.";
        setTimeout(removePopup, 1400);
      } finally {
        setTimeout(function(){ submitBtn.disabled = false; }, 1600);
      }
    });
  }

  window.initLegacyOpeningPopup = function initLegacyOpeningPopup(){
    if (!isPopupEligiblePage() || submittedThisPageLoad) return;

    if (initialPopupTimer !== null) {
      window.clearTimeout(initialPopupTimer);
    }

    initialPopupTimer = window.setTimeout(function(){
      initialPopupTimer = null;
      if (!submittedThisPageLoad) {
        createPopup();
      }
    }, SHOW_DELAY_MS);
  };
})();

(function () {
  const topBar = document.getElementById('readerTopBar');
  const languageSwitch = document.querySelector('.lang-switch');
  if (!topBar) return;
  const useHomepageMotion = document.body.classList.contains('guide-theme');
  const reappearanceDelay = useHomepageMotion ? 1000 : 220;

  const aboutTitle = document.querySelector('.about-guide-page .about-copy h1');
  if (aboutTitle) {
    const syncAboutTitleClearance = function () {
      const titleBounds = aboutTitle.getBoundingClientRect();
      const titleUnderHeader = titleBounds.top < topBar.offsetHeight && titleBounds.bottom > 0;
      document.body.classList.toggle('reader-title-under-header', titleUnderHeader);
    };
    syncAboutTitleClearance();
    window.addEventListener('scroll', syncAboutTitleClearance, { passive: true });
    window.addEventListener('resize', syncAboutTitleClearance, { passive: true });
    if (typeof window.ResizeObserver === 'function') {
      const observer = new window.ResizeObserver(syncAboutTitleClearance);
      observer.observe(topBar);
      observer.observe(aboutTitle);
    }
  }

  // Keep story text clear of the actual navigation at every width.
  if (useHomepageMotion && document.body.classList.contains('article-page')) {
    const syncStoryHeaderHeight = function () {
      document.body.style.setProperty('--story-header-height', topBar.offsetHeight + 'px');
    };
    syncStoryHeaderHeight();
    if (typeof window.ResizeObserver === 'function') {
      new window.ResizeObserver(syncStoryHeaderHeight).observe(topBar);
    } else {
      window.addEventListener('resize', syncStoryHeaderHeight, { passive: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncStoryHeaderHeight);
      }
    }
  }

  let scrollStopTimer = null;

  function showTopBar() {
    topBar.classList.remove('reader-hidden-top');
    if (languageSwitch) {
      languageSwitch.classList.remove('reader-hidden-language');
    }
  }

  function hideTopBarWhileScrolling() {
    if (window.scrollY <= 20) {
      showTopBar();
      return;
    }

    topBar.classList.add('reader-hidden-top');
    if (languageSwitch) {
      languageSwitch.classList.add('reader-hidden-language');
    }
  }

  function scheduleTopBarAppearance() {
    window.clearTimeout(scrollStopTimer);
    scrollStopTimer = window.setTimeout(function () {
      scrollStopTimer = null;
      showTopBar();
    }, reappearanceDelay);
  }

  function handleScroll() {
    if (!window.matchMedia('(max-width: 1020px)').matches) {
      wakeTopBar();
      return;
    }
    hideTopBarWhileScrolling();
    scheduleTopBarAppearance();
  }

  function wakeTopBar(event) {
    const keyboardFocus = event && event.type === 'keydown' && event.key === 'Tab';
    if (useHomepageMotion && window.matchMedia('(max-width: 1020px)').matches &&
        scrollStopTimer !== null && !keyboardFocus) return;
    window.clearTimeout(scrollStopTimer);
    scrollStopTimer = null;
    showTopBar();
  }

  topBar.classList.add('reader-auto-hide-target');
  window.addEventListener('scroll', handleScroll, { passive: true });
  if (useHomepageMotion) {
    window.addEventListener('touchstart', function () {
      if (window.matchMedia('(max-width: 1020px)').matches) scheduleTopBarAppearance();
      else wakeTopBar();
    }, { passive: true });
    ['mousemove', 'keydown', 'resize'].forEach(function (eventName) {
      window.addEventListener(eventName, wakeTopBar, { passive: true });
    });
    ['touchend', 'touchcancel', 'pointerup', 'scrollend'].forEach(function (eventName) {
      window.addEventListener(eventName, scheduleTopBarAppearance, { passive: true });
    });
  } else {
    window.addEventListener('touchstart', showTopBar, { passive: true });
    window.addEventListener('touchend', showTopBar, { passive: true });
    window.addEventListener('pointerup', showTopBar, { passive: true });
    window.addEventListener('scrollend', showTopBar, { passive: true });
    window.addEventListener('mousemove', showTopBar, { passive: true });
    window.addEventListener('keydown', showTopBar);
    window.addEventListener('resize', wakeTopBar, { passive: true });
  }

  showTopBar();
  })();

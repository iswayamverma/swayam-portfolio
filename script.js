/* ================================================
   PORTFOLIO JAVASCRIPT
   Handles: navigation, typed effect, scroll reveal,
   contributions, filters, form
   ================================================ */

// ── Wait for DOM ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Initialize Lucide icons
  lucide.createIcons();


  /* ================================================
     NAVBAR: active link
     ================================================ */
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('section[id]');
  const navbar = document.getElementById('navbar');
  const scrollSpySectionIds = new Set([
    'hero',
    'contributions',
    'skills',
    'projects',
    'experience',
    'contact'
  ]);
  const scrollSpySections = Array.from(sections).filter(section =>
    scrollSpySectionIds.has(section.id)
  );
  const setActiveNavLink = (sectionId) => {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${sectionId}`);
    });
  };

  if (navbar) {
    let lastScrollY = window.scrollY;
    let isVisible = true;
    let isHovered = false;
    let scrollFrame = null;

    const renderNavbarVisibility = () => {
      navbar.classList.toggle('is-hidden', !isVisible);
    };

    const updateNavbarVisibility = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 80) {
        isVisible = true;
        lastScrollY = currentScrollY;
      } else if (currentScrollY > lastScrollY + 10) {
        if (!isHovered) isVisible = false;
        lastScrollY = currentScrollY;
      } else if (currentScrollY < lastScrollY - 8) {
        isVisible = true;
        lastScrollY = currentScrollY;
      }

      renderNavbarVisibility();
      scrollFrame = null;
    };

    const handleNavbarScroll = () => {
      if (scrollFrame === null) {
        scrollFrame = window.requestAnimationFrame(updateNavbarVisibility);
      }
    };

    const handleNavbarMouseEnter = () => {
      isHovered = true;
    };
    const handleNavbarMouseLeave = () => {
      isHovered = false;
    };
    const attachNavbarListeners = () => {
      navbar.addEventListener('mouseenter', handleNavbarMouseEnter);
      navbar.addEventListener('mouseleave', handleNavbarMouseLeave);
      window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    };
    const detachNavbarListeners = () => {
      navbar.removeEventListener('mouseenter', handleNavbarMouseEnter);
      navbar.removeEventListener('mouseleave', handleNavbarMouseLeave);
      window.removeEventListener('scroll', handleNavbarScroll);
      if (scrollFrame !== null) {
        window.cancelAnimationFrame(scrollFrame);
        scrollFrame = null;
      }
    };

    attachNavbarListeners();
    window.addEventListener('pagehide', detachNavbarListeners);
    window.addEventListener('pageshow', attachNavbarListeners);
  }

  if ('IntersectionObserver' in window) {
    const intersectingSections = new Set();
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) intersectingSections.add(entry.target);
        else intersectingSections.delete(entry.target);
      });

      const activeSection = Array.from(intersectingSections)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
      if (activeSection) setActiveNavLink(activeSection.id);
    }, {
      rootMargin: '-20% 0px -65% 0px',
      threshold: 0
    });

    scrollSpySections.forEach(section => sectionObserver.observe(section));
  }

  window.addEventListener('scroll', () => {
    if (!('IntersectionObserver' in window)) {
      let current = '';
      scrollSpySections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 120) current = section.id;
      });
      if (current) setActiveNavLink(current);
    }

    // Back-to-top button
    const backTop = document.getElementById('backTop');
    if (backTop) backTop.classList.toggle('visible', window.scrollY > 500);
  });

  // Back to top
  const backTop = document.getElementById('backTop');
  if (backTop) {
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ================================================
     LIVE GITHUB CONTRIBUTIONS
     ================================================ */
  const contributionCard = document.getElementById('contributionCard');
  const contributionGrid = document.getElementById('contributionGrid');
  const contributionMonths = document.getElementById('contributionMonths');
  const contributionStatus = document.getElementById('contributionStatus');
  const contributionTotal = document.getElementById('contributionTotal');
  const contributionYears = document.getElementById('contributionYears');
  const contributionTooltip = document.getElementById('contributionTooltip');

  if (
    contributionCard &&
    contributionGrid &&
    contributionMonths &&
    contributionStatus &&
    contributionTotal &&
    contributionYears &&
    contributionTooltip
  ) {
    const githubUsername = 'iswayamverma';
    const currentYear = new Date().getFullYear();
    const dayMilliseconds = 24 * 60 * 60 * 1000;
    const weekMilliseconds = 7 * dayMilliseconds;
    const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
    const dateFormatter = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    });
    let activeRequestId = 0;
    let activeController = null;
    let tooltipCell = null;
    let selectedYear = currentYear;

    const calendarBounds = (year) => {
      const firstDay = new Date(Date.UTC(year, 0, 1));
      const lastDay = new Date(Date.UTC(year, 11, 31));
      const start = new Date(Date.UTC(year, 0, 1 - firstDay.getUTCDay()));
      const end = new Date(Date.UTC(year, 11, 31 + (6 - lastDay.getUTCDay())));
      return {
        start,
        weekCount: Math.ceil((end.getTime() - start.getTime() + dayMilliseconds) / weekMilliseconds)
      };
    };

    const renderCalendarShell = (year) => {
      const { start, weekCount } = calendarBounds(year);
      contributionMonths.replaceChildren();
      contributionGrid.replaceChildren();
      contributionMonths.style.gridTemplateColumns = `repeat(${weekCount}, 10px)`;

      for (let month = 0; month < 12; month += 1) {
        const monthDate = new Date(Date.UTC(year, month, 1));
        const nextMonthDate = new Date(Date.UTC(year, month + 1, 1));
        const firstWeek = Math.floor((monthDate.getTime() - start.getTime()) / weekMilliseconds);
        const nextWeek = month === 11
          ? weekCount
          : Math.floor((nextMonthDate.getTime() - start.getTime()) / weekMilliseconds);
        const label = document.createElement('span');
        label.textContent = monthFormatter.format(monthDate);
        label.style.gridColumn = `${firstWeek + 1} / span ${Math.max(1, nextWeek - firstWeek)}`;
        contributionMonths.append(label);
      }

      return { start, weekCount };
    };

    const setLoadingState = (year) => {
      const { weekCount } = renderCalendarShell(year);
      contributionCard.setAttribute('aria-busy', 'true');
      contributionStatus.textContent = `Loading GitHub contributions for ${year}…`;
      contributionTotal.textContent = `Loading contributions in ${year}…`;

      for (let index = 0; index < weekCount * 7; index += 1) {
        const cell = document.createElement('span');
        cell.className = 'contribution-skeleton-cell';
        cell.setAttribute('aria-hidden', 'true');
        cell.style.animationDelay = `${(index % 7) * 35}ms`;
        contributionGrid.append(cell);
      }
    };

    const renderContributionData = (year, contributions, total) => {
      const { start, weekCount } = renderCalendarShell(year);
      const unavailable = contributions === null;
      contributionCard.setAttribute('aria-busy', 'false');
      contributionStatus.textContent = unavailable
        ? 'Contribution data is temporarily unavailable. Please try again later.'
        : total === 0
          ? `No contributions recorded in ${year}.`
          : '';
      contributionTotal.textContent = unavailable
        ? `Contributions unavailable for ${year}`
        : `${new Intl.NumberFormat().format(total)} contributions in ${year}`;

      for (let week = 0; week < weekCount; week += 1) {
        for (let day = 0; day < 7; day += 1) {
          const date = new Date(start.getTime() + (week * 7 + day) * dayMilliseconds);
          const dateKey = date.toISOString().slice(0, 10);
          const entry = contributions && contributions.get(dateKey);
          const count = entry ? entry.count : 0;
          const level = entry ? entry.level : 0;
          const formattedDate = dateFormatter.format(date);
          const tooltipText = unavailable
            ? `Contribution data unavailable for ${formattedDate}`
            : `${count} ${count === 1 ? 'contribution' : 'contributions'} on ${formattedDate}`;
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = `contribution-day level-${level}`;
          cell.setAttribute('aria-label', tooltipText);
          cell.dataset.tooltip = tooltipText;
          contributionGrid.append(cell);
        }
      }
    };

    const showTooltip = (cell) => {
      tooltipCell = cell;
      contributionTooltip.textContent = cell.dataset.tooltip;
      contributionTooltip.classList.add('visible');
      const cellBounds = cell.getBoundingClientRect();
      const tooltipWidth = contributionTooltip.offsetWidth;
      const halfWidth = tooltipWidth / 2;
      const center = cellBounds.left + cellBounds.width / 2;
      const left = Math.max(halfWidth + 8, Math.min(window.innerWidth - halfWidth - 8, center));
      const top = Math.max(contributionTooltip.offsetHeight + 12, cellBounds.top - 8);
      contributionTooltip.style.left = `${left}px`;
      contributionTooltip.style.top = `${top}px`;
    };

    const hideTooltip = () => {
      tooltipCell = null;
      contributionTooltip.classList.remove('visible');
    };

    contributionGrid.addEventListener('pointerover', (event) => {
      const cell = event.target.closest('.contribution-day');
      if (cell) showTooltip(cell);
    });
    contributionGrid.addEventListener('pointerout', (event) => {
      if (event.target.closest('.contribution-day')) hideTooltip();
    });
    contributionGrid.addEventListener('focusin', (event) => {
      const cell = event.target.closest('.contribution-day');
      if (cell) showTooltip(cell);
    });
    contributionGrid.addEventListener('focusout', hideTooltip);
    window.addEventListener('scroll', () => {
      if (tooltipCell && (tooltipCell.matches(':hover') || document.activeElement === tooltipCell)) {
        showTooltip(tooltipCell);
      } else {
        hideTooltip();
      }
    }, { passive: true });

    const loadContributions = async (year) => {
      const requestId = ++activeRequestId;
      if (activeController) activeController.abort();
      const controller = new AbortController();
      activeController = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 12000);
      selectedYear = year;
      setLoadingState(year);
      hideTooltip();
      contributionYears.querySelectorAll('.contribution-year').forEach((button) => {
        const isSelected = Number(button.dataset.year) === year;
        button.classList.toggle('active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
      });

      try {
        const response = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(githubUsername)}?y=${year}`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error(`Contribution API returned HTTP ${response.status}`);
        const payload = await response.json();
        if (!payload || !Array.isArray(payload.contributions)) {
          throw new TypeError('Contribution API returned an invalid response');
        }

        const contributionMap = new Map();
        payload.contributions.forEach((item) => {
          if (
            !item ||
            typeof item.date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(item.date) ||
            item.date.slice(0, 4) !== String(year) ||
            !Number.isFinite(Number(item.count)) ||
            Number(item.count) < 0
          ) return;

          const count = Number(item.count);
          const level = Number.isInteger(Number(item.level))
            ? Math.max(0, Math.min(4, Number(item.level)))
            : count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4;
          contributionMap.set(item.date, { count, level });
        });

        const daysInYear = new Date(Date.UTC(year + 1, 0, 1)).getTime() -
          new Date(Date.UTC(year, 0, 1)).getTime();
        const expectedDays = daysInYear / dayMilliseconds;
        if (contributionMap.size < expectedDays) {
          throw new TypeError(`Contribution API returned incomplete data for ${year}`);
        }
        if (requestId !== activeRequestId) return;

        const reportedTotal = Number(payload.total && payload.total[year]);
        const total = Number.isFinite(reportedTotal)
          ? reportedTotal
          : [...contributionMap.values()].reduce((sum, item) => sum + item.count, 0);
        renderContributionData(year, contributionMap, total);
      } catch (error) {
        if (requestId !== activeRequestId) return;
        console.error(`Unable to load GitHub contributions for ${year}.`, error);
        renderContributionData(year, null, null);
      } finally {
        window.clearTimeout(timeoutId);
        if (requestId === activeRequestId) activeController = null;
      }
    };

    [currentYear, currentYear - 1, currentYear - 2].forEach((year) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'contribution-year';
      button.dataset.year = String(year);
      button.textContent = String(year);
      button.setAttribute('aria-pressed', String(year === selectedYear));
      if (year === selectedYear) button.classList.add('active');
      contributionYears.append(button);
    });

    contributionYears.addEventListener('click', (event) => {
      const button = event.target.closest('.contribution-year');
      if (button) loadContributions(Number(button.dataset.year));
    });

    loadContributions(selectedYear);
  }


  /* ================================================
     TYPED TEXT EFFECT (Hero Section)
     ✏️ REPLACE: Change the words array with your roles
     ================================================ */
  const typedEl = document.getElementById('typed');
  if (typedEl) {
    // ✏️ REPLACE: Your actual roles/skills
    const words   = ['Agentic AI Systems.', 'Backend APIs.', 'Spring Boot Products.', 'Real-World Software.'];
    let   wIndex  = 0;
    let   cIndex  = 0;
    let   deleting = false;

    const type = () => {
      const currentWord = words[wIndex];
      if (deleting) {
        typedEl.textContent = currentWord.slice(0, cIndex--);
        if (cIndex < 0) { deleting = false; wIndex = (wIndex + 1) % words.length; }
        setTimeout(type, 60);
      } else {
        typedEl.textContent = currentWord.slice(0, cIndex++);
        if (cIndex > currentWord.length) { deleting = true; setTimeout(type, 1500); return; }
        setTimeout(type, 100);
      }
    };
    setTimeout(type, 600);
  }


  /* ================================================
     SCROLL REVEAL (Intersection Observer)
     ================================================ */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));


  /* ================================================
     PINNED PROJECT SHOWCASE
     ================================================ */
  const projectRunway = document.getElementById('projectRunway');
  const projectCardHost = document.getElementById('projectCardHost');
  const projectTemplates = [...document.querySelectorAll('.project-trace-template')];
  const projectTimeline = document.querySelector('.project-timeline');
  const projectTimelineRail = document.getElementById('projectTimelineRail');
  const projectTimelineNodes = document.querySelectorAll('.project-timeline-node');
  const projectTimelineIndex = document.getElementById('projectTimelineIndex');
  const projectTimelineTitle = document.getElementById('projectTimelineTitle');
  const projectTimelineSubtitle = document.getElementById('projectTimelineSubtitle');

  if (
    projectRunway &&
    projectCardHost &&
    projectTemplates.length &&
    projectTimeline &&
    projectTimelineRail &&
    projectTimelineNodes.length &&
    projectTimelineIndex &&
    projectTimelineTitle &&
    projectTimelineSubtitle
  ) {
    const desktopQuery = window.matchMedia('(min-width: 1025px)');
    let activeIndex = -1;
    let isDesktop = desktopQuery.matches;
    let scrollFrame = 0;

    const renderSingleProject = (index, animate) => {
      const fragment = projectTemplates[index].content.cloneNode(true);
      const card = fragment.querySelector('.project-trace');
      const content = card.querySelector('.project-trace-content');
      projectCardHost.classList.remove('is-stack');
      if (animate) content.classList.add('is-entering');
      projectCardHost.replaceChildren(fragment);

      if (animate) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => content.classList.remove('is-entering'));
        });
      }
    };

    const renderProjectStack = () => {
      const cards = projectTemplates.map((template) => template.content.cloneNode(true));
      projectCardHost.classList.add('is-stack');
      projectCardHost.replaceChildren(...cards);
    };

    const setActiveProject = (index, animate) => {
      if (!Number.isInteger(index) || index < 0 || index >= projectTemplates.length) {
        console.error(`Invalid project index: ${index}`);
        return;
      }

      const project = projectTemplates[index];
      const changed = index !== activeIndex;
      activeIndex = index;
      projectTimelineIndex.textContent = `${String(index + 1).padStart(2, '0')} · ${project.dataset.projectLabel}`;
      projectTimelineTitle.textContent = project.dataset.projectTitle;
      projectTimelineSubtitle.textContent = project.dataset.projectSubtitle;

      projectTimelineNodes.forEach((node) => {
        const isActive = Number(node.dataset.projectIndex) === index;
        node.classList.toggle('active', isActive);
        if (isActive) node.setAttribute('aria-current', 'step');
        else node.removeAttribute('aria-current');
      });

      const activeNode = projectTimelineNodes[index];
      const timelineBounds = projectTimeline.getBoundingClientRect();
      const nodeBounds = activeNode.getBoundingClientRect();
      const readoutY = nodeBounds.top - timelineBounds.top + nodeBounds.height / 2;
      projectTimeline.style.setProperty('--project-readout-y', `${readoutY}px`);

      if (isDesktop && changed) renderSingleProject(index, animate);
    };

    const updateScrollProgress = () => {
      scrollFrame = 0;
      if (!isDesktop) return;

      const scrollDistance = projectRunway.offsetHeight - window.innerHeight;
      if (scrollDistance <= 0) return;
      const runwayTop = projectRunway.getBoundingClientRect().top + window.scrollY;
      const progress = Math.max(0, Math.min(
        (window.scrollY - runwayTop) / scrollDistance,
        0.999
      ));
      const nextIndex = Math.floor(progress * projectTemplates.length);
      if (nextIndex !== activeIndex) setActiveProject(nextIndex, true);
    };

    const scheduleProgressUpdate = () => {
      if (!isDesktop || scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(updateScrollProgress);
    };

    const handleViewportChange = () => {
      const desktop = desktopQuery.matches;
      if (desktop === isDesktop) {
        scheduleProgressUpdate();
        return;
      }

      isDesktop = desktop;
      if (isDesktop) {
        if (activeIndex < 0) setActiveProject(0, false);
        else renderSingleProject(activeIndex, false);
        scheduleProgressUpdate();
      } else {
        renderProjectStack();
      }
    };

    projectTimelineNodes.forEach((node) => {
      node.addEventListener('click', () => {
        if (!isDesktop) return;
        const index = Number(node.dataset.projectIndex);
        if (!Number.isInteger(index) || index < 0 || index >= projectTemplates.length) {
          console.error(`Invalid project timeline index: ${node.dataset.projectIndex}`);
          return;
        }

        const scrollDistance = projectRunway.offsetHeight - window.innerHeight;
        const runwayTop = projectRunway.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: runwayTop + (index / projectTemplates.length) * scrollDistance,
          behavior: 'smooth'
        });
      });
    });

    window.addEventListener('scroll', scheduleProgressUpdate, { passive: true });
    window.addEventListener('resize', handleViewportChange);
    desktopQuery.addEventListener('change', handleViewportChange);

    setActiveProject(0, false);
    if (isDesktop) {
      scheduleProgressUpdate();
    } else {
      renderProjectStack();
    }
  }


  /* ================================================
     CONTACT FORM
     Sends contact details to the Spring Boot API,
     which handles email delivery through Brevo.
     ================================================ */
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');

  const SEND_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;

  const SPINNER_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="spin-icon"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;

  function setButtonLoading(isLoading, elapsed) {
    if (isLoading) {
      submitBtn.disabled = true;
      const timeText = elapsed > 0 ? ` (${elapsed}s)` : '';
      submitBtn.innerHTML = `${SPINNER_ICON} Waking up server${timeText}...`;
    } else {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `${SEND_ICON} Send Message`;
    }
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name    = form.name.value.trim();
      const email   = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();

      if (!name || !email || !subject || !message) {
        showStatus('Please fill in all fields.', 'error');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showStatus('Please enter a valid email address.', 'error');
        return;
      }

      let elapsed = 0;
      setButtonLoading(true, 0);

      const elapsedTimer = setInterval(() => {
        elapsed++;
        setButtonLoading(true, elapsed);
      }, 1000);

      try {
        const res = await fetch('https://contact-form-backend-wi5p.onrender.com/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name:        name,
            email:       email,
            opportunity: subject,
            message:     message
          })
        });

        clearInterval(elapsedTimer);

        if (res.ok) {
          showStatus('✅ Message sent successfully! I will get back to you soon.', 'success');
          form.reset();
        } else {
          showStatus('❌ Failed to send message. Please try again.', 'error');
        }

      } catch (error) {
        clearInterval(elapsedTimer);
        showStatus('⚠️ Server error. Please try again later.', 'error');
      } finally {
        setButtonLoading(false);
      }
    });
  }

  /* ================================================
     CONTACT DETAILS: clipboard actions
     ================================================ */
  const COPY_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
  const CHECK_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  const copyFeedbackTimers = new WeakMap();

  document.querySelectorAll('.copy-button').forEach(button => {
    const label = button.dataset.copyLabel;
    const tooltip = button.querySelector('.copy-tooltip');

    button.addEventListener('click', async () => {
      const currentTimer = copyFeedbackTimers.get(button);
      if (currentTimer) window.clearTimeout(currentTimer);

      const icon = button.querySelector('svg');
      try {
        await navigator.clipboard.writeText(button.dataset.copyValue);
        button.classList.remove('copy-error');
        button.classList.add('is-copied');
        if (icon) icon.outerHTML = CHECK_ICON;
        if (tooltip) tooltip.textContent = 'Copied';
        button.setAttribute('aria-label', `${label} copied`);
      } catch (error) {
        console.error(`Unable to copy the contact ${label}.`, error);
        button.classList.remove('is-copied');
        button.classList.add('copy-error');
        if (icon) icon.outerHTML = COPY_ICON;
        if (tooltip) tooltip.textContent = 'Unavailable';
        button.setAttribute('aria-label', `Unable to copy ${label}`);
      }

      const timer = window.setTimeout(() => {
        button.classList.remove('is-copied', 'copy-error');
        const currentIcon = button.querySelector('svg');
        if (currentIcon) currentIcon.outerHTML = COPY_ICON;
        if (tooltip) tooltip.textContent = 'Copy';
        button.setAttribute('aria-label', `Copy ${label}`);
        copyFeedbackTimers.delete(button);
      }, 1800);

      copyFeedbackTimers.set(button, timer);
    });
  });

  function showStatus(msg, type) {
    if (!formStatus) return;
    formStatus.textContent = msg;
    formStatus.className   = 'form-status ' + type;
    setTimeout(() => {
      formStatus.textContent = '';
      formStatus.className   = 'form-status';
    }, 6000);
  }


  /* ================================================
     SMOOTH SCROLL for anchor links
     ================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 70;
        window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
      }
    });
  });

});

(function () {
  'use strict';

  var WEEK_ISO = '2026-06-01';
  var CURRENT_USER = { initials: 'AL', name: 'You' };
  var activeTask = null;
  var activeColumnId = null;
  var activeItem = null;
  var sidebarMode = 'kanban';
  var ganttSectionOpen = {
    details: true,
    requirements: true,
    traits: true,
    bookingState: true,
    engagement: true,
    economics: true
  };
  var toastTimer = null;
  var PRIORITY_CORNER_URI = 'data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiB2aWV3Qm94PSIwIDAgMzIgMzIiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGlkPSJHcm91cCAxIj4KPHBhdGggaWQ9IlZlY3RvciAxMSIgZD0iTTAgMzJWOEMwIDMuNTgxNzIgMy41ODE3MiAwIDggMEgzMkwwIDMyWiIgZmlsbD0iI0EzMDAzQyIvPgo8cGF0aCBpZD0iUHJpbWFyeSIgZD0iTTkuNDk3NzEgNEM5LjYwMzEyIDQgOS43MDg1NCA0LjAyMzU3IDkuODA0NzkgNC4wNjgzNEwxNC4xMjIzIDUuOTUxM0MxNC42MjY0IDYuMTcwNDYgMTUuMDAyMyA2LjY4MTg1IDE1IDcuMjk5MjlDMTQuOTg4NSA5LjYzNzA4IDE0LjA1MzUgMTMuOTE0NCAxMC4xMDUgMTUuODU4NkM5LjcyMjI5IDE2LjA0NzEgOS4yNzc3MSAxNi4wNDcxIDguODk1IDE1Ljg1ODZDNC45NDQxOCAxMy45MTQ0IDQuMDExNDcgOS42MzcwOCA0LjAwMDAxIDcuMjk5MjlDMy45OTc3MiA2LjY4MTg1IDQuMzczNTUgNi4xNzA0NiA0Ljg3NzcyIDUuOTUxM0w5LjE5MjkyIDQuMDY4MzRDOS4yODkxNyA0LjAyMzU3IDkuMzkyMjkgNCA5LjQ5NzcxIDRaTTkuNDk3NzEgNS41NzQyM1YxNC40ODQ3QzEyLjY2MDIgMTIuOTEwNCAxMy41MTA0IDkuNjIyNjIgMTMuNTMxIDcuMzM0NjRMOS40OTc3MSA1LjU3NjU5VjUuNTc0MjNaIiBmaWxsPSJ3aGl0ZSIvPgo8L2c+Cjwvc3ZnPgo=';
  /* Figma Priority Indicator — chevrons-up 12px (#A3003C) */
  var PRIORITY_CHEVRONS_URI = 'data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEyIiB2aWV3Qm94PSIwIDAgMTIgMTIiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGcgaWQ9ImNoZXZyb25zLXVwIj48cGF0aCBpZD0iaWNvbiIgZD0iTTUuNTQ3MjQgNS41NDg2N0w1Ljk5ODY3IDUuMDk3MzRMNi40NTAxIDUuNTQ4NjdMMTEuNTQ4NiAxMC42NDZMMTIgMTEuMDk3M0wxMS4wOTcxIDExLjk5NzNMMTAuNjQ1NyAxMS41NDZMNS45OTg2NyA2LjlMMS4zNTE2MyAxMS41NDg3TDAuOTAwMTk5IDEyTDIuMjI4MTJlLTA3IDExLjA5NzNMMC40NDg3NzIgMTAuNjQ2TDUuNTQ3MjQgNS41NDg2N1pNNS41NDcyNCAwLjQ1MTMyN0w1Ljk5ODY3IC0xLjE5MjA5ZS0wN0w2LjQ1MDEgMC40NTEzMjdMMTEuNTQ4NiA1LjU0ODY3TDEyIDZMMTEuMDk3MSA2LjlMMTAuNjQ1NyA2LjQ0ODY3TDUuOTk4NjcgMS44MDI2NUwxLjM1MTYzIDYuNDUxMzNMMC45MDAxOTkgNi45MDI2NUwwIDZMMC40NTE0MjcgNS41NDg2N0w1LjU0NzI0IDAuNDUxMzI3WiIgZmlsbD0iI0EzMDAzQyIvPjwvZz48L3N2Zz4=';

  function syncOverlayScrollbar(ids) {
    var wrap = document.getElementById(ids.wrap);
    var scrollEl = document.getElementById(ids.scroll);
    var track = document.getElementById(ids.track);
    var thumb = document.getElementById(ids.thumb);
    if (!wrap || !scrollEl || !track || !thumb) return;

    var viewH = scrollEl.clientHeight;
    var contentH = scrollEl.scrollHeight;
    var scrollable = contentH > viewH + 1;
    wrap.classList.toggle('is-scrollable', scrollable);
    if (!scrollable) {
      thumb.style.height = '0px';
      thumb.style.transform = 'translateY(0)';
      return;
    }

    var trackH = track.clientHeight;
    var thumbH = Math.max(24, Math.round((viewH / contentH) * trackH));
    var maxTop = Math.max(0, trackH - thumbH);
    var maxScroll = Math.max(1, contentH - viewH);
    var top = Math.round((scrollEl.scrollTop / maxScroll) * maxTop);
    thumb.style.height = thumbH + 'px';
    thumb.style.transform = 'translateY(' + top + 'px)';
  }

  function syncDrawerOverlayScrollbar() {
    syncOverlayScrollbar({
      wrap: 'drawerScrollWrap',
      scroll: 'drawerBody',
      track: 'drawerScrollbar',
      thumb: 'drawerScrollbarThumb'
    });
    syncOverlayScrollbar({
      wrap: 'ganttScrollWrap',
      scroll: 'ganttBody',
      track: 'ganttScrollbar',
      thumb: 'ganttScrollbarThumb'
    });
  }

  function bindOverlayScrollbar(ids) {
    var wrap = document.getElementById(ids.wrap);
    var scrollEl = document.getElementById(ids.scroll);
    var thumb = document.getElementById(ids.thumb);
    var track = document.getElementById(ids.track);
    if (!wrap || !scrollEl || !thumb || scrollEl._overlayScrollBound) return;
    scrollEl._overlayScrollBound = true;

    var scrollHideTimer = null;
    function onScroll() {
      syncOverlayScrollbar(ids);
      wrap.classList.add('is-scrolling');
      clearTimeout(scrollHideTimer);
      scrollHideTimer = setTimeout(function () {
        wrap.classList.remove('is-scrolling');
      }, 800);
    }
    scrollEl.addEventListener('scroll', onScroll, { passive: true });

    var drag = null;
    thumb.addEventListener('mousedown', function (e) {
      e.preventDefault();
      if (!track) return;
      var trackH = track.clientHeight;
      var thumbH = thumb.offsetHeight;
      var maxTop = Math.max(0, trackH - thumbH);
      var maxScroll = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
      drag = {
        startY: e.clientY,
        startTop: scrollEl.scrollTop,
        scale: maxScroll / Math.max(1, maxTop)
      };
      wrap.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', function (e) {
      if (!drag) return;
      var dy = e.clientY - drag.startY;
      scrollEl.scrollTop = drag.startTop + dy * drag.scale;
    });
    window.addEventListener('mouseup', function () {
      if (!drag) return;
      drag = null;
      wrap.classList.remove('is-dragging');
    });

    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(function () { syncOverlayScrollbar(ids); });
      ro.observe(scrollEl);
      ro.observe(wrap);
    }
    if (typeof MutationObserver !== 'undefined') {
      var mo = new MutationObserver(function () {
        requestAnimationFrame(function () { syncOverlayScrollbar(ids); });
      });
      mo.observe(scrollEl, { attributes: true, attributeFilter: ['class', 'hidden'], subtree: true, childList: true });
    }
    syncOverlayScrollbar(ids);
  }

  function bindDrawerOverlayScrollbar() {
    bindOverlayScrollbar({
      wrap: 'drawerScrollWrap',
      scroll: 'drawerBody',
      track: 'drawerScrollbar',
      thumb: 'drawerScrollbarThumb'
    });
    bindOverlayScrollbar({
      wrap: 'ganttScrollWrap',
      scroll: 'ganttBody',
      track: 'ganttScrollbar',
      thumb: 'ganttScrollbarThumb'
    });
  }

  function priorityIndicatorHtml() {
    return (
      '<span class="PriorityIndicator" role="img" aria-label="High priority" title="High priority">' +
        '<img src="' + PRIORITY_CHEVRONS_URI + '" width="12" height="12" alt="" aria-hidden="true">' +
      '</span>'
    );
  }

  var STATUS_DEFS = [
    { id: 'to-do', title: 'To Do' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'blocked', title: 'On Hold' },
    { id: 'done', title: 'Done' }
  ];

  var MILESTONE_ICON = {
    next: { cls: 'MilestoneIcon--next', icon: 'fa-arrow-right' },
    done: { cls: 'MilestoneIcon--done', icon: 'fa-check' },
    inprogress: { cls: 'MilestoneIcon--inprogress', icon: 'fa-user-check' },
    onhold: { cls: 'MilestoneIcon--onhold', icon: 'fa-triangle-exclamation' },
    'awaiting-return': { cls: 'MilestoneIcon--pending', icon: 'fa-hourglass-half' },
    returned: { cls: 'MilestoneIcon--returned', icon: 'fa-arrows-rotate' },
    'due-soon': { cls: 'MilestoneIcon--warn', icon: 'fa-circle-exclamation' }
  };

  var MILESTONE_BADGE = {
    next: { label: 'Next up' },
    done: { label: 'Done' },
    inprogress: { label: 'In progress' },
    onhold: { label: 'On hold' },
    'awaiting-return': { label: 'Awaiting return' },
    returned: { label: 'Reverted' },
    'due-soon': { label: 'Due soon' }
  };

  function pad(n) { return String(n).padStart(2, '0'); }
  function toISODate(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function shiftISODays(iso, days) {
    var d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return toISODate(d);
  }
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function deadlineLabelFromISO(iso) {
    if (!iso) return '';
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    return months[d.getMonth()] + ' ' + d.getDate();
  }
  function shortDateFromWeekISO(weekISO) {
    return deadlineLabelFromISO(weekISO) || weekISO || '—';
  }
  function engagementLabel(type) {
    if (!type) return '';
    var parts = type.split(' - ');
    return parts[1] || type;
  }
  function jobTitle(task) {
    var eng = engagementLabel(task.engagementType);
    if (!eng) return task.company;
    var short = task.company.replace(/ Inc\.?$| LLC\.?$| Co\.?$| LLP\.?$/i, '');
    if (/return|leave|training|credits/i.test(eng)) return short + ' ' + eng;
    return eng;
  }
  function jobCodeForTask(task) {
    if (!task) return '';
    if (task.jobCode) return task.jobCode;
    if (task.engagementCode) return task.engagementCode;
    var company = (task.company || 'JOB').replace(/[^A-Za-z0-9]+/g, '').slice(0, 3).toUpperCase();
    return company + '-1120-01';
  }
  function jobSubtitleForTask(task) {
    return task.company || '';
  }
  function jobHrefForTask(task) {
    return '#job/' + encodeURIComponent(jobCodeForTask(task));
  }
  function isJobCard(task) { return !!(task && task.cardType === 'job'); }
  function isNonWorkTask(task) {
    var t = (task && task.engagementType) || '';
    return t === 'Time Off' || t === 'Training';
  }
  function taskPhaseLabel(task) {
    if (!task || isJobCard(task) || !task.workPhase) return '';
    return task.workPhase;
  }

  /** Gantt aggregation phase key → badge modifier */
  function phaseBadgeKey(phaseName) {
    var p = String(phaseName || '').toLowerCase();
    if (p.indexOf('second') !== -1) return 'second-review';
    if (p.indexOf('first') !== -1) return 'first-review';
    return 'preparation';
  }

  function phaseBadgeHtml(phaseName) {
    if (!phaseName) return '';
    return (
      '<span class="Drawer-phaseBadge Drawer-phaseBadge--' + phaseBadgeKey(phaseName) + '">' +
        '<span class="Drawer-phaseBadge-swatch" aria-hidden="true"></span>' +
        escapeHtml(phaseName) +
      '</span>'
    );
  }

  /** Gantt Schedule — Task Phase group: select (badge + caret) + clear */
  function ganttPhaseFieldHtml(phaseName) {
    var phase = phaseName || '';
    var valueHtml = phase
      ? phaseBadgeHtml(phase)
      : '<span class="Panel-phaseInput-placeholder">No phase</span>';
    return (
      '<div class="Panel-phaseGroup">' +
        '<button type="button" class="Panel-phaseInput" data-gantt-phase aria-haspopup="menu" aria-expanded="false" aria-label="Phase">' +
          '<span class="Panel-phaseInput-value">' + valueHtml + '</span>' +
          '<i class="fa-solid fa-caret-down Panel-phaseInput-caret" aria-hidden="true"></i>' +
        '</button>' +
        '<button type="button" class="Panel-phaseClear" data-gantt-phase-clear aria-label="Clear phase" title="Clear phase">' +
          '<i class="fa-solid fa-xmark" aria-hidden="true"></i>' +
        '</button>' +
      '</div>'
    );
  }

  /* Figma High Volume schedule lead icons (exported SVGs) */
  var SIDEBAR_ICON = {
    diamond: 'data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjE0IiBoZWlnaHQ9IjE0IiB2aWV3Qm94PSIwIDAgMTQgMTQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGlkPSJkaWFtb25kIj4KPHBhdGggaWQ9IlByaW1hcnkiIGQ9Ik02LjgwODU5IDEuMzkxOEwxLjM5MTggNi44MDg1OUMxLjMzOTg0IDYuODYwNTUgMS4zMTI1IDYuOTI4OTEgMS4zMTI1IDdDMS4zMTI1IDcuMDcxMDkgMS4zMzk4NCA3LjE0MjE5IDEuMzkxOCA3LjE5MTQxTDYuODA4NTkgMTIuNjA4MkM2Ljg2MDU1IDEyLjY2MDIgNi45Mjg5MSAxMi42ODc1IDcgMTIuNjg3NUM3LjA3MTA5IDEyLjY4NzUgNy4xNDIxOSAxMi42NjAyIDcuMTkxNDEgMTIuNjA4MkwxMi42MDgyIDcuMTkxNDFDMTIuNjYwMiA3LjEzOTQ1IDEyLjY4NzUgNy4wNzEwOSAxMi42ODc1IDdDMTIuNjg3NSA2LjkyODkxIDEyLjY2MDIgNi44NTc4MSAxMi42MDgyIDYuODA4NTlMNy4xOTE0MSAxLjM5MThDNy4xMzk0NSAxLjMzOTg0IDcuMDcxMDkgMS4zMTI1IDcgMS4zMTI1QzYuOTI4OTEgMS4zMTI1IDYuODU3ODEgMS4zMzk4NCA2LjgwODU5IDEuMzkxOFpNMC40NjQ4NDQgNS44Nzg5MUw1Ljg3ODkxIDAuNDY0ODQ0QzYuMTc2OTUgMC4xNjY3OTcgNi41Nzg5MSAwIDcgMEM3LjQyMTA5IDAgNy44MjMwNSAwLjE2Njc5NyA4LjEyMTA5IDAuNDY0ODQ0TDEzLjUzNTIgNS44Nzg5MUMxMy44MzMyIDYuMTc2OTUgMTQgNi41Nzg5MSAxNCA3QzE0IDcuNDIxMDkgMTMuODMzMiA3LjgyMzA1IDEzLjUzNTIgOC4xMjEwOUw4LjEyMTA5IDEzLjUzNTJDNy44MjMwNSAxMy44MzMyIDcuNDIxMDkgMTQgNyAxNEM2LjU3ODkxIDE0IDYuMTc2OTUgMTMuODMzMiA1Ljg3ODkxIDEzLjUzNTJMMC40NjQ4NDQgOC4xMjEwOUMwLjE2Njc5NyA3LjgyMzA1IDAgNy40MjEwOSAwIDdDMCA2LjU3ODkxIDAuMTY2Nzk3IDYuMTc2OTUgMC40NjQ4NDQgNS44Nzg5MVoiIGZpbGw9IiM0QzUxNzIiLz4KPC9nPgo8L3N2Zz4K',
    calendarClock: 'data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjE0IiBoZWlnaHQ9IjE0IiB2aWV3Qm94PSIwIDAgMTQgMTQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGlkPSJjYWxlbmRhci1jbG9jayI+CjxwYXRoIGlkPSJpY29uIiBkPSJNMy4xMTExMSAwQzMuNDM0MzggMCAzLjY5NDQ0IDAuMjcxNjggMy42OTQ0NCAwLjYwOTM3NUwzLjY5NDQ0IDEuNjI1TDcuMTk0NDQgMS42MjVWMC42MDkzNzVDNy4xOTQ0NCAwLjI3MTY4IDcuNDU0NTEgMCA3Ljc3Nzc4IDBDOC4xMDEwNCAwIDguMzYxMTEgMC4yNzE2OCA4LjM2MTExIDAuNjA5Mzc1VjEuNjI1TDkuMzMzMzMgMS42MjVDMTAuMTkxMyAxLjYyNSAxMC44ODg5IDIuMzUzNzEgMTAuODg4OSAzLjI1VjMuNjU2MjVWNC44NzVIMTAuNUg5LjcyMjIyTDcgNC44NzVMMS4xNjY2NyA0Ljg3NUwxLjE2NjY3IDExLjM3NUMxLjE2NjY3IDExLjU5ODQgMS4zNDE2NyAxMS43ODEyIDEuNTU1NTYgMTEuNzgxMkw2LjkxNDkzIDExLjc4MTJDNy4yMTM4OSAxMi4yNTg2IDcuNTk1NDkgMTIuNjcyNSA4LjA0MDI4IDEzTDEuNTU1NTYgMTNDMC42OTc1NyAxMyAwIDEyLjI3MTMgMCAxMS4zNzVMMCA0Ljg3NUwwIDMuNjU2MjVMMCAzLjI1QzAgMi4zNTM3MSAwLjY5NzU3IDEuNjI1IDEuNTU1NTYgMS42MjVMMi41Mjc3OCAxLjYyNUwyLjUyNzc4IDAuNjA5Mzc1QzIuNTI3NzggMC4yNzE2OCAyLjc4Nzg1IDAgMy4xMTExMSAwWk03IDkuMzQzNzVDNyA4LjM3NDA1IDcuMzY4NzUgNy40NDQwNyA4LjAyNTEzIDYuNzU4MzlDOC42ODE1IDYuMDcyNzEgOS41NzE3NCA1LjY4NzUgMTAuNSA1LjY4NzVDMTEuNDI4MyA1LjY4NzUgMTIuMzE4NSA2LjA3MjcxIDEyLjk3NDkgNi43NTgzOUMxMy42MzEzIDcuNDQ0MDcgMTQgOC4zNzQwNSAxNCA5LjM0Mzc1QzE0IDEwLjMxMzQgMTMuNjMxMyAxMS4yNDM0IDEyLjk3NDkgMTEuOTI5MUMxMi4zMTg1IDEyLjYxNDggMTEuNDI4MyAxMyAxMC41IDEzQzkuNTcxNzQgMTMgOC42ODE1IDEyLjYxNDggOC4wMjUxMyAxMS45MjkxQzcuMzY4NzUgMTEuMjQzNCA3IDEwLjMxMzQgNyA5LjM0Mzc1Wk0xMC41IDcuMzEyNUMxMC4yODYxIDcuMzEyNSAxMC4xMTExIDcuNDk1MzEgMTAuMTExMSA3LjcxODc1VjkuMzQzNzVDMTAuMTExMSA5LjU2NzE5IDEwLjI4NjEgOS43NSAxMC41IDkuNzVIMTEuNjY2N0MxMS44ODA2IDkuNzUgMTIuMDU1NiA5LjU2NzE5IDEyLjA1NTYgOS4zNDM3NUMxMi4wNTU2IDkuMTIwMzEgMTEuODgwNiA4LjkzNzUgMTEuNjY2NyA4LjkzNzVIMTAuODg4OVY3LjcxODc1QzEwLjg4ODkgNy40OTUzMSAxMC43MTM5IDcuMzEyNSAxMC41IDcuMzEyNVoiIGZpbGw9IiM0QzUxNzIiLz4KPC9nPgo8L3N2Zz4K',
    hourglass: 'data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjE0IiBoZWlnaHQ9IjE0LjAwMDUiIHZpZXdCb3g9IjAgMCAxNCAxNC4wMDA1IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZyBpZD0iSWNvbiI+CjxwYXRoIGlkPSJpY29uIiBkPSJNMiAwLjg3NUMyIDAuMzkxMDE2IDIuMzkxMDIgMCAyLjg3NSAwSDExLjYyNUMxMi4xMDkgMCAxMi41IDAuMzkxMDE2IDEyLjUgMC44NzVDMTIuNSAxLjM1ODk4IDEyLjEwOSAxLjc1IDExLjYyNSAxLjc1VjIuMDUwNzhDMTEuNjI1IDMuMjEwMTYgMTEuMTYyOSA0LjMyMzA1IDEwLjM0MjYgNS4xNDMzNkw4LjQ4NTk0IDdMMTAuMzQyNiA4Ljg1NjY0QzExLjE2MjkgOS42NzY5NSAxMS42MjUgMTAuNzg5OCAxMS42MjUgMTEuOTQ5MlYxMi4yNUMxMi4xMDkgMTIuMjUgMTIuNSAxMi42NDEgMTIuNSAxMy4xMjVDMTIuNSAxMy42MDkgMTIuMTA5IDE0IDExLjYyNSAxNEgyLjg3NUMyLjM5MTAyIDE0IDIgMTMuNjA5IDIgMTMuMTI1QzIgMTIuNjQxIDIuMzkxMDIgMTIuMjUgMi44NzUgMTIuMjVWMTEuOTQ5MkMyLjg3NSAxMC43ODk4IDMuMzM3MTEgOS42NzY5NSA0LjE1NzQyIDguODU2NjRMNi4wMTQwNiA3TDQuMTU3NDIgNS4xNDMzNkMzLjMzNzExIDQuMzIzMDUgMi44NzUgMy4yMTAxNiAyLjg3NSAyLjA1MDc4VjEuNzVDMi4zOTEwMiAxLjc1IDIgMS4zNTg5OCAyIDAuODc1Wk00LjYyNSAxLjc1VjIuMDUwNzhDNC42MjUgMi43NDgwNSA0LjkwMTE3IDMuNDE1MjMgNS4zOTMzNiAzLjkwNzQyTDcuMjUgNS43NjQwNkw5LjEwNjY0IDMuOTA3NDJDOS41OTg4MyAzLjQxNTIzIDkuODc1IDIuNzQ4MDUgOS44NzUgMi4wNTA3OFYxLjc1SDQuNjI1Wk00LjYyNSAxMi4yNUg5Ljg3NVYxMS45NDkyQzkuODc1IDExLjI1MiA5LjU5ODgzIDEwLjU4NDggOS4xMDY2NCAxMC4wOTI2TDcuMjUgOC4yMzU5NEw1LjM5MzM2IDEwLjA5MjZDNC45MDExNyAxMC41ODQ4IDQuNjI1IDExLjI1MiA0LjYyNSAxMS45NDkyVjEyLjI1WiIgZmlsbD0iIzRDNTE3MiIvPgo8L2c+Cjwvc3ZnPgo=',
    user: 'data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjEyLjI1IiBoZWlnaHQ9IjE1IiB2aWV3Qm94PSIwIDAgMTIuMjUgMTUiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGlkPSJJY29uIj4KPHBhdGggaWQ9IlZlY3RvciIgZD0iTTYuMTI1IDcuNUM2Ljc2MzAyIDcuNSA3LjM0NjM1IDcuNjU0OTUgNy44NzUgNy45NjQ4NEM4LjQwMzY1IDguMjc0NzQgOC44MzIwMyA4LjcwMzEyIDkuMTYwMTYgOS4yNUM5LjQ3MDA1IDkuNzk2ODggOS42MjUgMTAuMzgwMiA5LjYyNSAxMUM5LjYyNSAxMS42MTk4IDkuNDcwMDUgMTIuMjAzMSA5LjE2MDE2IDEyLjc1QzguODMyMDMgMTMuMjk2OSA4LjQwMzY1IDEzLjcyNTMgNy44NzUgMTQuMDM1MkM3LjM0NjM1IDE0LjM0NTEgNi43NjMwMiAxNC41IDYuMTI1IDE0LjVDNS40ODY5OCAxNC41IDQuOTAzNjUgMTQuMzQ1MSA0LjM3NSAxNC4wMzUyQzMuODQ2MzUgMTMuNzI1MyAzLjQxNzk3IDEzLjI5NjkgMy4wODk4NCAxMi43NUMyLjc3OTk1IDEyLjIwMzEgMi42MjUgMTEuNjE5OCAyLjYyNSAxMUMyLjYyNSAxMC4zODAyIDIuNzc5OTUgOS43OTY4OCAzLjA4OTg0IDkuMjVDMy40MTc5NyA4LjcwMzEyIDMuODQ2MzUgOC4yNzQ3NCA0LjM3NSA3Ljk2NDg0QzQuOTAzNjUgNy42NTQ5NSA1LjQ4Njk4IDcuNSA2LjEyNSA3LjVaTTQuODY3MTkgNi4xODc1QzMuNSA2LjE1MTA0IDIuMzUxNTYgNS42NzcwOCAxLjQyMTg4IDQuNzY1NjJDMC41MTA0MTcgMy44MzU5NCAwLjAzNjQ1ODMgMi42ODc1IDAgMS4zMjAzMUMwIDEuMDgzMzMgMC4wODIwMzEyIDAuODkxOTI3IDAuMjQ2MDk0IDAuNzQ2MDk0QzAuMzkxOTI3IDAuNTgyMDMxIDAuNTgzMzMzIDAuNSAwLjgyMDMxMiAwLjVIMTEuNDI5N0MxMS42NjY3IDAuNSAxMS44NTgxIDAuNTgyMDMxIDEyLjAwMzkgMC43NDYwOTRDMTIuMTY4IDAuODkxOTI3IDEyLjI1IDEuMDgzMzMgMTIuMjUgMS4zMjAzMUMxMi4yMTM1IDIuNjg3NSAxMS43Mzk2IDMuODM1OTQgMTAuODI4MSA0Ljc2NTYyQzkuODk4NDQgNS42NzcwOCA4Ljc1IDYuMTUxMDQgNy4zODI4MSA2LjE4NzVINC44NjcxOVoiIGZpbGw9IiM0QzUxNzIiLz4KPC9nPgo8L3N2Zz4K',
    lock: 'data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjE0IiBoZWlnaHQ9IjE0IiB2aWV3Qm94PSIwIDAgMTQgMTQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGlkPSJsb2NrIj4KPHBhdGggaWQ9Imljb24iIGQ9Ik01LjM5NTgzIDMuMjk0MTJWNC45NDExOEg4LjYwNDE3VjMuMjk0MTJDOC42MDQxNyAyLjM4NTY2IDcuODg0OCAxLjY0NzA2IDcgMS42NDcwNkM2LjExNTIgMS42NDcwNiA1LjM5NTgzIDIuMzg1NjYgNS4zOTU4MyAzLjI5NDEyWk0zLjc5MTY3IDQuOTQxMThWMy4yOTQxMkMzLjc5MTY3IDEuNDc0NjMgNS4yMjc5IDAgNyAwQzguNzcyMSAwIDEwLjIwODMgMS40NzQ2MyAxMC4yMDgzIDMuMjk0MTJWNC45NDExOEMxMS4wOTMxIDQuOTQxMTggMTEuODEyNSA1LjY3OTc4IDExLjgxMjUgNi41ODgyNFYxMi4zNTI5QzExLjgxMjUgMTMuMjYxNCAxMS4wOTMxIDE0IDEwLjIwODMgMTRIMy43OTE2N0MyLjkwNjg3IDE0IDIuMTg3NSAxMy4yNjE0IDIuMTg3NSAxMi4zNTI5VjYuNTg4MjRDMi4xODc1IDUuNjc5NzggMi45MDY4NyA0Ljk0MTE4IDMuNzkxNjcgNC45NDExOFoiIGZpbGw9IiM0QzUxNzIiLz4KPC9nPgo8L3N2Zz4K'
  };

  function sidebarLeadIconHtml(src, mod, extraClass, opts) {
    opts = opts || {};
    var cls = 'Drawer-detailIcon Drawer-detailIcon--' + mod + (extraClass ? ' ' + extraClass : '');
    var flip = opts.flipY ? ' Drawer-detailIcon--flipY' : '';
    var w = opts.w || 14;
    var h = opts.h || 14;
    return (
      '<span class="' + cls + flip + '" aria-hidden="true">' +
        '<img src="' + src + '" width="' + w + '" height="' + h + '" alt="">' +
      '</span>'
    );
  }

  function phaseLeadIconHtml(extraClass) {
    return sidebarLeadIconHtml(SIDEBAR_ICON.diamond, 'diamond', extraClass);
  }

  function scheduleLeadIconHtml(extraClass) {
    return sidebarLeadIconHtml(SIDEBAR_ICON.calendarClock, 'calendarClock', extraClass);
  }

  function effortLeadIconHtml(extraClass) {
    return sidebarLeadIconHtml(SIDEBAR_ICON.hourglass, 'hourglass', extraClass);
  }

  function resourceLeadIconHtml(extraClass) {
    /* Figma user glyph is exported upside-down; product applies scaleY(-1) */
    return sidebarLeadIconHtml(SIDEBAR_ICON.user, 'user', extraClass, { w: 12, h: 15, flipY: true });
  }

  function scheduleLockIconHtml(locked) {
    if (locked) {
      return '<img class="Drawer-scheduleLock-img" src="' + SIDEBAR_ICON.lock + '" width="14" height="14" alt="">';
    }
    return '<i class="fa-solid fa-lock-open" aria-hidden="true"></i>';
  }
  function isScheduledTask(task) {
    return !!(task && task.deadline);
  }
  function isPooledTask(task) {
    return !!(task && !task.deadline && task.cardType !== 'job');
  }
  function getCurrentPhaseIndex(workPhase) {
    var phase = (workPhase || '').toLowerCase();
    if (phase.includes('second review')) return 2;
    if (phase.includes('first review')) return 1;
    return 0;
  }
  function getCompletedPhaseCount(workPhase, columnId, task) {
    /* Explicit phaseHistory wins — allows PREV (on FR with prep incomplete) */
    if (task && task.phaseHistory && typeof task.phaseHistory === 'object') {
      if (Object.keys(task.phaseHistory).length === 0) return 0;
      var n = 0;
      if (task.phaseHistory.preparation === 'done') n = 1;
      if (task.phaseHistory.firstReview === 'done') n = 2;
      if (task.phaseHistory.secondReview === 'done') n = 3;
      return n;
    }
    if (columnId === 'to-do') return 0;
    var phase = (workPhase || '').toLowerCase();
    if (columnId === 'done') {
      if (phase.includes('second review')) return 3;
      if (phase.includes('first review')) return 2;
      if (phase.includes('preparation')) return 1;
      return 0;
    }
    if (phase.includes('second review')) return 2;
    if (phase.includes('first review')) return 1;
    return 0;
  }

  /** Scenario config: phasesOpen = 'current' | 'all' | 'none' | [0,1,…] */
  function phaseStartsOpen(phasesOpen, phaseIdx, state, currentIdx, isPhaseActive) {
    if (phasesOpen === 'none' || phasesOpen === false) return false;
    if (phasesOpen === 'all' || phasesOpen === true) return true;
    if (Array.isArray(phasesOpen)) return phasesOpen.indexOf(phaseIdx) !== -1;
    /* default: current / in-progress phase */
    return isPhaseActive || state === 'inprogress' || phaseIdx === currentIdx;
  }
  function getPreviousPhaseStatus(task) {
    if (!task || isJobCard(task) || !task.workPhase) return 'na';
    var phase = task.workPhase.toLowerCase();
    var history = task.phaseHistory || {};
    if (phase.includes('first review')) {
      return history.preparation !== undefined ? 'complete' : 'incomplete';
    }
    if (phase.includes('second review')) {
      return history.firstReview !== undefined ? 'complete' : 'incomplete';
    }
    return 'na';
  }
  function getPreviousPhaseName(workPhase) {
    var p = (workPhase || '').toLowerCase();
    if (p.includes('first review')) return 'Preparation';
    if (p.includes('second review')) return 'First Review';
    return '';
  }
  function getTimelineDates(task) {
    var months = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
    var deadlineDate = new Date(2026, 6, 15);
    if (task && task.deadline) {
      var parts = task.deadline.split(' ');
      if (parts.length === 2 && months[parts[0]] !== undefined) {
        deadlineDate = new Date(2026, months[parts[0]], parseInt(parts[1], 10));
      }
    }
    var fmt = function (d) {
      var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return names[d.getMonth()] + ' ' + d.getDate();
    };
    var secondReviewBase = new Date(deadlineDate);
    secondReviewBase.setDate(deadlineDate.getDate() - 10);
    var firstReviewBase = new Date(secondReviewBase);
    firstReviewBase.setDate(secondReviewBase.getDate() - 14);
    var preparationBase = new Date(firstReviewBase);
    preparationBase.setDate(firstReviewBase.getDate() - 14);
    return {
      preparation: fmt(preparationBase),
      firstReview: fmt(firstReviewBase),
      secondReview: fmt(secondReviewBase),
      deadline: (task && task.deadline) || fmt(deadlineDate)
    };
  }
  function resolveMilestoneState(task, columnId, phaseIdx, completedPhases, currentIdx) {
    var isPhaseCompleted = phaseIdx < completedPhases;
    var isActivePhase = phaseIdx === currentIdx;
    var isPending = columnId === 'blocked' && !!task.returnedReason;
    var isOnHold = columnId === 'blocked' && !!task.blockingReason && !task.returnedReason;
    var isReturned = !!task.returnedReason && columnId !== 'blocked';
    if (isPhaseCompleted) return 'done';
    if (isActivePhase && isPending) return 'awaiting-return';
    if (isActivePhase && isOnHold) return 'onhold';
    if (isActivePhase && isReturned) return 'returned';
    if (isActivePhase && columnId === 'in-progress') return 'inprogress';
    if (isActivePhase && columnId === 'done') return 'done';
    if (isActivePhase && task.status === 'due-soon') return 'due-soon';
    return 'next';
  }
  function resolveBookingMilestoneMeta(b, weekISO, task, columnId, isCurrentPhase) {
    /* rail: done | inprogress | current (warn) | overdue | upcoming — matches Figma Status */
    if (b.forceRail || b.forceLabel) {
      var fr = b.forceRail || 'upcoming';
      var fl = b.forceLabel || 'To Do';
      var tone = fr === 'done' ? 'is-done' : fr === 'inprogress' ? 'is-progress' : fr === 'overdue' ? 'is-danger' : fr === 'current' ? 'is-warn' : '';
      var state = fr === 'done' ? 'done' : fr === 'inprogress' ? 'inprogress' : fr === 'overdue' ? 'overdue' : fr === 'current' ? (fl === 'Due Soon' ? 'due-soon' : 'returned') : 'next';
      return { label: fl, tone: tone, state: state, rail: fr };
    }
    if (b.completed) return { label: 'Done', tone: 'is-done', state: 'done', rail: 'done' };
    if (b.inProgress) return { label: 'In Progress', tone: 'is-progress', state: 'inprogress', rail: 'inprogress' };
    if (b.week < weekISO) return { label: 'Overdue', tone: 'is-danger', state: 'overdue', rail: 'overdue' };
    var isOnHold = columnId === 'blocked' && !!task.blockingReason && !task.returnedReason;
    var isPending = columnId === 'blocked' && !!task.returnedReason;
    if (b.week === weekISO) {
      if (isCurrentPhase && isOnHold) return { label: 'On Hold', tone: 'is-danger', state: 'onhold', rail: 'overdue' };
      if (isCurrentPhase && isPending) return { label: 'Pending', tone: 'is-warn', state: 'awaiting-return', rail: 'current' };
      if (isCurrentPhase && !!task.returnedReason) return { label: 'Reverted', tone: 'is-warn', state: 'returned', rail: 'current' };
      if (isCurrentPhase && task.status === 'due-soon') return { label: 'Due Soon', tone: 'is-warn', state: 'due-soon', rail: 'current' };
      if (isCurrentPhase && task.status === 'overdue') return { label: 'Overdue', tone: 'is-danger', state: 'overdue', rail: 'overdue' };
      if (isCurrentPhase && columnId === 'in-progress') return { label: 'In Progress', tone: 'is-progress', state: 'inprogress', rail: 'inprogress' };
      return { label: 'To Do', tone: '', state: 'next', rail: 'upcoming' };
    }
    return { label: 'To Do', tone: '', state: 'next', rail: 'upcoming' };
  }
  function getBookingEffortHours(task, weekISO) {
    if (!task) return null;
    var bookings = task.bookings || [];
    if (weekISO && bookings.length) {
      var open = bookings.find(function (b) { return b.week === weekISO && !b.completed; });
      if (open && open.plannedHours != null) return Number(open.plannedHours);
      var any = bookings.find(function (b) { return b.week === weekISO; });
      if (any && any.plannedHours != null) return Number(any.plannedHours);
    }
    if (task.estimatedHours != null) return Number(task.estimatedHours);
    return null;
  }
  function formatEffortHours(value) {
    if (value == null || Number.isNaN(value)) return '—';
    var n = Number(value);
    if (n === 1) return '1 hr';
    return n + ' hrs';
  }

  function hoursToEffortParts(hours) {
    var total = Math.max(0, Number(hours) || 0);
    var h = Math.floor(total);
    var m = Math.round((total - h) * 60);
    m = Math.round(m / 15) * 15;
    if (m >= 60) { h += 1; m = 0; }
    return { h: h, m: m };
  }

  function effortPartsToHours(h, m) {
    return (parseFloat(h) || 0) + ((parseFloat(m) || 0) / 60);
  }

  function applyEffortHoursToTask(task, weekISO, hours) {
    if (!task) return;
    var n = Math.max(0, Number(hours) || 0);
    task.estimatedHours = n;
    var bookings = task.bookings || [];
    if (!bookings.length) return;
    var match = bookings.find(function (b) { return b.week === weekISO && !b.completed; })
      || bookings.find(function (b) { return b.week === weekISO; })
      || bookings.find(function (b) { return !b.completed; })
      || bookings[0];
    if (match) match.plannedHours = n;
  }

  function drawerEffortFieldsHtml(hours, opts) {
    opts = opts || {};
    var parts = hoursToEffortParts(hours != null ? hours : 0);
    var hVal = hours != null ? String(parts.h) : '';
    var mVal = hours != null ? String(parts.m) : '';
    var ro = opts.readonly ? ' readonly' : '';
    var dis = opts.disabled ? ' disabled' : '';
    var wrapClass = 'Drawer-effortFields' + (opts.disabled ? ' is-disabled' : '');
    return (
      '<div class="' + wrapClass + '" data-effort-fields>' +
        '<div class="Drawer-effortGroup">' +
          '<input type="number" min="0" step="1" value="' + hVal + '" data-effort-h aria-label="Estimated hours"' + ro + dis + '>' +
          '<span class="unit" aria-hidden="true">h</span>' +
        '</div>' +
        '<div class="Drawer-effortGroup">' +
          '<input type="number" min="0" max="45" step="15" value="' + mVal + '" data-effort-m aria-label="Estimated minutes"' + ro + dis + '>' +
          '<span class="unit" aria-hidden="true">m</span>' +
        '</div>' +
      '</div>'
    );
  }

  function drawerEffortValueHtml(hours, editable) {
    /* Figma 5055:94494 — h/m fields always editable (disabled when Done / read-only) */
    return drawerEffortFieldsHtml(hours, editable ? {} : { readonly: true, disabled: true });
  }
  function resolveAssignee(task, columnId) {
    if (!task) return null;
    if (Object.prototype.hasOwnProperty.call(task, 'assignedTo') && !task.assignedTo) return null;
    if (task.assignedTo && task.assignedTo.name) {
      return { name: task.assignedTo.name, initials: task.assignedTo.initials || '' };
    }
    if (columnId === 'to-do' && isPooledTask(task)) return null;
    if (columnId === 'in-progress' || columnId === 'blocked' || columnId === 'done' ||
        (columnId === 'to-do' && isScheduledTask(task))) {
      return { name: CURRENT_USER.name, initials: CURRENT_USER.initials };
    }
    return null;
  }
  function staffAvatarHtml(initials, name) {
    var hasInitials = !!(initials && String(initials).trim());
    var label = name || (hasInitials ? 'Staff member' : 'Unassigned');
    if (hasInitials) {
      return '<span class="StaffAvatar is-assigned" tabindex="0" role="img" aria-label="' + String(label).replace(/"/g, '&quot;') + '">' +
        '<span class="StaffAvatar-initials">' + String(initials).replace(/</g, '') + '</span></span>';
    }
    return '<span class="StaffAvatar is-unassigned" tabindex="0" role="img" aria-label="Unassigned">' +
      '<span class="StaffAvatar-person" aria-hidden="true"></span></span>';
  }
  function allTaxLabels(task) {
    if (task.taxTypes && task.taxTypes.length) return task.taxTypes.slice();
    var fallback = (task.engagementType || 'General').split(' - ')[0];
    return fallback ? [fallback] : [];
  }
  function milestoneIconHtml(state) {
    var iconCfg = MILESTONE_ICON[state] || MILESTONE_ICON.next;
    var badgeCfg = MILESTONE_BADGE[state];
    var label = badgeCfg ? badgeCfg.label : 'Status';
    return '<span class="MilestoneIconTip" tabindex="0" aria-label="' + label.replace(/"/g, '&quot;') + '">' +
      '<span class="MilestoneIcon ' + iconCfg.cls + '" aria-hidden="true">' +
      '<i class="fa-solid ' + iconCfg.icon + '"></i></span>' +
      '<span class="MilestoneIconTip-balloon" hidden>' + escapeHtml(label) + '</span></span>';
  }
  function warnNoticeRow(label) {
    return '<div class="StatusCard-head"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i><p>' +
      escapeHtml(label) + '</p></div>';
  }
  function bookingStatusLabel(meta) {
    if (meta && meta.label) return meta.label;
    var state = meta && meta.state;
    if (state === 'done') return 'Done';
    if (state === 'inprogress') return 'In Progress';
    if (state === 'due-soon') return 'Due Soon';
    if (state === 'overdue') return 'Overdue';
    if (state === 'onhold') return 'On Hold';
    if (state === 'awaiting-return') return 'Pending';
    if (state === 'returned') return 'Reverted';
    return 'To Do';
  }
  function statusMenuPillBadgeHtml(pillTone, pillLabel) {
    var variant = 'neutral';
    if (pillTone === 'in-progress') variant = 'info';
    else if (pillTone === 'blocked') variant = 'danger';
    else if (pillTone === 'done') variant = 'success';
    else if (pillTone === 'defer') variant = 'warning';
    else if (pillTone === 'revert') variant = 'warning';
    return '<span class="Badge Badge--sm Badge--' + variant + ' Badge--strong">' + escapeHtml(String(pillLabel)) + '</span>';
  }

  /** Gantt toolbar — Kanban status as view-only badge (not a StatusMenu button) */
  function ganttStatusBadgeHtml(columnId) {
    var def = STATUS_DEFS.find(function (c) { return c.id === columnId; }) || STATUS_DEFS[0];
    var variant = 'neutral';
    if (columnId === 'in-progress') variant = 'info';
    else if (columnId === 'blocked') variant = 'danger';
    else if (columnId === 'done') variant = 'success';
    return '<span class="Badge Badge--md Badge--' + variant + ' Panel-statusBadge" role="status">' +
      escapeHtml(def.title) +
    '</span>';
  }

  function getDrawerTransitions(columnId, task) {
    var items = [];
    var scheduled = isScheduledTask(task);
    var pooled = isPooledTask(task);
    var canRevert = columnId === 'in-progress' && !!task.previousPhaseName;
    if (columnId === 'to-do') {
      items.push({ action: 'forward', toColumnId: 'in-progress', actionLabel: 'Transition to', pillLabel: 'In Progress', pillTone: 'in-progress' });
      if (scheduled) {
        items.push({ action: 'hold', toColumnId: 'blocked', actionLabel: 'Transition to', pillLabel: 'On Hold', pillTone: 'blocked' });
        items.push({ action: 'defer', toColumnId: 'blocked', actionLabel: 'Defer to next week', pillLabel: 'Next week', pillTone: 'defer' });
        items.push({ action: 'complete', toColumnId: 'done', actionLabel: 'Transition to', pillLabel: 'Done', pillTone: 'done' });
      } else if (pooled) {
        items.push({ action: 'hold', toColumnId: 'blocked', actionLabel: 'Transition to', pillLabel: 'On Hold', pillTone: 'blocked' });
      }
    } else if (columnId === 'in-progress') {
      items.push({ action: 'hold', toColumnId: 'blocked', actionLabel: 'Transition to', pillLabel: 'On Hold', pillTone: 'blocked' });
      if (canRevert) {
        items.push({ action: 'revert', toColumnId: 'blocked', actionLabel: 'Revert to previous phase', pillLabel: task.previousPhaseName || 'Previous', pillTone: 'revert' });
      }
      items.push({ action: 'complete', toColumnId: 'done', actionLabel: 'Transition to', pillLabel: 'Done', pillTone: 'done' });
      items.push({ action: 'forward', toColumnId: 'to-do', actionLabel: 'Transition to', pillLabel: 'To Do', pillTone: 'to-do' });
    } else if (columnId === 'blocked') {
      items.push({ action: 'resume', toColumnId: 'in-progress', actionLabel: 'Resume', pillLabel: 'In Progress', pillTone: 'in-progress' });
    } else if (columnId === 'done') {
      items.push({ action: 'reopen', toColumnId: 'in-progress', actionLabel: 'Reopen', pillLabel: 'In Progress', pillTone: 'in-progress' });
    }
    return items;
  }

  function statusMenuHtml(columnId, task, forceOpen, idPrefix) {
    var prefix = idPrefix || 'drawer';
    var def = STATUS_DEFS.find(function (c) { return c.id === columnId; }) || STATUS_DEFS[0];
    var transitions = getDrawerTransitions(columnId, task);
    var currentRow =
      '<div class="StatusMenu-item StatusMenu-item--current" role="menuitem" aria-disabled="true">' +
        '<span class="StatusMenu-itemLabel">Current</span>' +
        '<span class="StatusMenu-itemArrow" aria-hidden="true"></span>' +
        statusMenuPillBadgeHtml(columnId, def.title) +
      '</div><div class="StatusMenu-sep" role="separator"></div>';
    var sawTerminal = false;
    var sawNonTerminal = false;
    var items = transitions.length
      ? transitions.map(function (t) {
          var isTerminal = t.pillTone === 'blocked' || t.pillTone === 'done';
          var sep = '';
          // Only separate Hold/Done from earlier actions — Current already has a sep below it
          if (isTerminal && !sawTerminal && sawNonTerminal) {
            sawTerminal = true;
            sep = '<div class="StatusMenu-sep" role="separator"></div>';
          }
          if (!isTerminal) sawNonTerminal = true;
          else sawTerminal = true;
          return sep +
            '<button type="button" class="StatusMenu-item" role="menuitem" tabindex="-1" data-drawer-transition="' + t.action + '" data-to-column="' + t.toColumnId + '">' +
              '<span class="StatusMenu-itemLabel">' + escapeHtml(t.actionLabel) + '</span>' +
              '<span class="StatusMenu-itemArrow" aria-hidden="true"><i class="fa-solid fa-chevron-right"></i></span>' +
              statusMenuPillBadgeHtml(t.pillTone, t.pillLabel) +
            '</button>';
        }).join('')
      : '<div class="StatusMenu-empty">No transitions available</div>';
    return '<div class="StatusMenu" id="' + prefix + 'StatusMenu">' +
      '<button type="button" class="StatusMenu-trigger StatusMenu-trigger--' + columnId + '" id="' + prefix + 'StatusTrigger" aria-haspopup="menu" aria-expanded="' + (forceOpen ? 'true' : 'false') + '">' +
        escapeHtml(def.title) +
        '<svg class="StatusMenu-caret" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">' +
          '<path d="M3.949 5h6.102c.422 0 .633.51.335.809L7.336 8.861a.472.472 0 0 1-.672 0L3.614 5.809C3.315 5.51 3.527 5 3.949 5Z"/>' +
        '</svg></button>' +
      '<div class="StatusMenu-panel' + (forceOpen ? ' is-open' : '') + '" id="' + prefix + 'StatusPanel" role="menu"' + (forceOpen ? '' : ' hidden') + '>' +
        currentRow + items +
      '</div></div>';
  }

  function drawerAlertsHtml(task, columnId) {
    var isBlocked = !!task.blockingReason && !task.returnedReason;
    var isReturned = !!task.returnedReason && !task.blockingReason;
    var isDone = columnId === 'done';
    var isPending = columnId === 'blocked' && !!task.returnedReason;
    var cards = [];
    if (task.status === 'overdue') {
      cards.push('<div class="StatusCard StatusCard--overdue" role="status"><div class="StatusCard-head"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i><p>Overdue</p></div><div class="StatusCard-frame" aria-hidden="true"></div></div>');
    }
    var warnNotices = [];
    var prevPhaseIncomplete = getPreviousPhaseStatus(task) === 'incomplete';
    if (prevPhaseIncomplete && !isBlocked && !isReturned && !isPending && !isDone) {
      var prev = getPreviousPhaseName(task.workPhase);
      warnNotices.push(prev === 'Preparation' ? 'Preparation: Awaiting client info' : prev + ' not yet complete');
    } else if (task.clientInfoReceived === false && !isBlocked && /preparation/i.test(task.workPhase || '')) {
      warnNotices.push('Awaiting client information');
    }
    if (warnNotices.length === 1) {
      cards.push('<div class="StatusCard StatusCard--warn" role="status">' + warnNoticeRow(warnNotices[0]) + '<div class="StatusCard-frame" aria-hidden="true"></div></div>');
    } else if (warnNotices.length > 1) {
      cards.push('<div class="StatusCard StatusCard--warnStack" role="status">' + warnNotices.map(warnNoticeRow).join('') + '<div class="StatusCard-frame" aria-hidden="true"></div></div>');
    }
    if (isBlocked && task.blockingReason) {
      var detail = task.blockingReason.details ? ' • ' + task.blockingReason.details : '';
      cards.push('<div class="StatusCard StatusCard--hold" role="status"><div class="StatusCard-head"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i><p>On Hold</p><button type="button" class="StatusCard-edit" aria-label="Edit on hold reason"><i class="fa-solid fa-pen" aria-hidden="true"></i></button></div><div class="StatusCard-body"><p>' + escapeHtml(task.blockingReason.category + detail) + '</p></div><div class="StatusCard-frame" aria-hidden="true"></div></div>');
    }
    if (isReturned && !isPending) {
      cards.push('<div class="StatusCard StatusCard--returned" role="status"><div class="StatusCard-head"><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i><p>Reverted</p></div><div class="StatusCard-body"><p>' + escapeHtml(task.returnedReason) + '</p></div><div class="StatusCard-frame" aria-hidden="true"></div></div>');
    }
    if (isPending) {
      cards.push('<div class="StatusCard StatusCard--pending" role="status"><div class="StatusCard-head"><i class="fa-solid fa-hourglass-half" aria-hidden="true"></i><p>Pending</p></div><div class="StatusCard-body"><p>' + escapeHtml(task.returnedReason) + '</p></div><div class="StatusCard-frame" aria-hidden="true"></div></div>');
    }
    if (isDone) {
      var estimatedHrs = getBookingEffortHours(task, WEEK_ISO);
      if (estimatedHrs == null && task.estimatedHours != null) estimatedHrs = Number(task.estimatedHours);
      var loggedHrs = task.timeSpent != null ? Number(task.timeSpent) : null;
      if (loggedHrs == null && task.bookings && task.bookings.length) {
        loggedHrs = task.bookings.reduce(function (sum, b) {
          var spent = Number(b.effortLogged);
          if (Number.isNaN(spent)) spent = b.completed ? (Number(b.plannedHours) || 0) : 0;
          return sum + spent;
        }, 0);
      }
      var logged = loggedHrs != null
        ? ('Time Logged • ' + formatEffortHours(loggedHrs) +
            (estimatedHrs != null ? ' / ' + formatEffortHours(estimatedHrs) + ' estimated' : ''))
        : '';
      cards.push('<div class="StatusCard StatusCard--done" role="status"><div class="StatusCard-head"><i class="fa-solid fa-circle-check" aria-hidden="true"></i><p>Completed</p></div>' +
        (logged ? '<div class="StatusCard-body"><p>' + escapeHtml(logged) + '</p></div>' : '') +
        '<div class="StatusCard-frame" aria-hidden="true"></div></div>');
    }
    return cards.join('');
  }

  function drawerTraitTagsHtml(task) {
    var all = allTaxLabels(task);
    if (!all.length) return '';
    /* Coloured schedule-type badges (same chrome as phase / Gantt traits) */
    var chips = all.map(function (t, i) {
      return '<span class="Drawer-phaseBadge Drawer-phaseBadge--trait-' + (i % 4) + ' tax">' +
        '<span class="Drawer-phaseBadge-swatch" aria-hidden="true"></span>' +
        escapeHtml(t) +
      '</span>';
    }).join('');
    return '<div class="Drawer-traitRow" data-drawer-traits>' + chips +
      '<span class="Drawer-phaseBadge Drawer-phaseBadge--trait-0 tax card-overflow" hidden tabindex="0" aria-label="More tags">' +
      '<span class="card-overflow-count">+0</span><span class="card-overflow-tip" role="tooltip"></span></span></div>';
  }

  function drawerSignalBadgeHtml(task, columnId, isBlocked) {
    /* Figma header Badge (5161:61770) — right of status row, not in Booking Details */
    if (isJobCard(task) || isBlocked || columnId === 'done') return '';
    if (getPreviousPhaseStatus(task) === 'incomplete') {
      return '<span class="Drawer-headerSignal Drawer-headerSignal--warn">Not Ready</span>';
    }
    if (task.clientInfoReceived === false && /preparation/i.test(task.workPhase || '')) {
      return '<span class="Drawer-headerSignal Drawer-headerSignal--warn">Awaiting client info</span>';
    }
    if (task.isReady) return '<span class="Drawer-headerSignal">Ready</span>';
    return '<span class="Drawer-headerSignal Drawer-headerSignal--warn">Not Ready</span>';
  }

  /** Value for <input type="datetime-local"> — YYYY-MM-DDTHH:mm */
  function toDatetimeLocalValue(isoDate, hour, minute) {
    if (!isoDate) return '';
    var hh = String(hour == null ? 8 : hour).padStart(2, '0');
    var mm = String(minute == null ? 0 : minute).padStart(2, '0');
    return isoDate + 'T' + hh + ':' + mm;
  }

  function datetimeLocalToISODate(value) {
    if (!value) return '';
    return String(value).slice(0, 10);
  }

  function getBookingScheduleMatch(task, weekISO) {
    if (!task) return null;
    var bookings = task.bookings || [];
    if (!bookings.length) return null;
    return bookings.find(function (b) { return b.week === weekISO; })
      || bookings.find(function (b) { return !b.completed; })
      || bookings[0]
      || null;
  }

  function getBookingScheduleRange(task, weekISO) {
    var match = getBookingScheduleMatch(task, weekISO);
    if (!match || !match.week) return null;
    var startISO = match.week;
    var endISO = match.endWeek || shiftISODays(startISO, 4);
    return {
      startLocal: toDatetimeLocalValue(startISO, 8, 0),
      endLocal: toDatetimeLocalValue(endISO, 17, 0)
    };
  }

  function applyScheduleToTask(task, weekISO, startLocal, endLocal) {
    if (!task) return;
    var startISO = datetimeLocalToISODate(startLocal);
    var endISO = datetimeLocalToISODate(endLocal);
    if (!startISO) return;
    if (endISO && endISO < startISO) endISO = startISO;
    var match = getBookingScheduleMatch(task, weekISO);
    if (match) {
      match.week = startISO;
      match.endWeek = endISO || shiftISODays(startISO, 4);
      return;
    }
    task.bookings = task.bookings || [];
    task.bookings.push({
      week: startISO,
      endWeek: endISO || shiftISODays(startISO, 4),
      plannedHours: task.estimatedHours || 4,
      effortLogged: 0,
      completed: false,
      assignedTo: null
    });
  }

  var DT_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  var DT_DOW_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  var DT_DOW_SUM = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  var DT_MON_SUM = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  function parseDatetimeLocal(local) {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(local || ''));
    if (!m) return null;
    return {
      y: +m[1], mo: +m[2] - 1, d: +m[3],
      h24: +m[4], min: +m[5]
    };
  }

  function toDatetimeLocalParts(parts) {
    if (!parts) return '';
    return toDatetimeLocalValue(
      parts.y + '-' + pad(parts.mo + 1) + '-' + pad(parts.d),
      parts.h24,
      parts.min
    );
  }

  /** Display stamp matching Dayshape picker: 07/05/21 09:00AM */
  function formatDatetimeLocalLabel(local) {
    var p = parseDatetimeLocal(local);
    if (!p) return '—';
    var h12 = p.h24 % 12;
    if (h12 === 0) h12 = 12;
    var ampm = p.h24 >= 12 ? 'PM' : 'AM';
    return pad(p.mo + 1) + '/' + pad(p.d) + '/' + String(p.y).slice(-2) +
      ' ' + pad(h12) + ':' + pad(p.min) + ampm;
  }

  function formatDtPickSummary(parts) {
    if (!parts) return '';
    var jsDay = new Date(parts.y, parts.mo, parts.d).getDay();
    return DT_DOW_SUM[jsDay] + ' ' + DT_MON_SUM[parts.mo] + ' ' + parts.d +
      ' <span>' + parts.y + '</span>';
  }

  function drawerScheduleValueHtml(task, weekISO, editable) {
    var range = getBookingScheduleRange(task, weekISO);
    var startVal = range ? range.startLocal : '';
    var endVal = range ? range.endLocal : '';
    if (!startVal && !endVal) {
      return '<p class="Drawer-scheduleEmpty">No dates</p>';
    }
    /* Same field chrome when Done — disabled, not plain text */
    var dis = editable ? '' : ' disabled';
    var popup = editable ? ' aria-haspopup="dialog"' : '';
    var locked = !editable;
    return (
      '<div class="Drawer-scheduleRange" data-schedule-range' + (editable ? '' : ' data-schedule-readonly') + '>' +
        '<button type="button" class="Drawer-scheduleInput" data-schedule-bound="start" data-local="' +
          escapeHtml(startVal) + '" aria-label="Booking start"' + popup + dis + '>' +
          escapeHtml(formatDatetimeLocalLabel(startVal)) +
        '</button>' +
        '<button type="button" class="Drawer-scheduleLock' + (locked ? ' is-locked' : '') + '" data-schedule-lock aria-pressed="' +
          (locked ? 'true' : 'false') + '" title="' + (locked ? 'Unlock dates' : 'Lock dates') + '"' +
          (editable ? '' : ' disabled') + '>' +
          scheduleLockIconHtml(locked) +
        '</button>' +
        '<button type="button" class="Drawer-scheduleInput" data-schedule-bound="end" data-local="' +
          escapeHtml(endVal) + '" aria-label="Booking end"' + popup + dis + '>' +
          escapeHtml(formatDatetimeLocalLabel(endVal)) +
        '</button>' +
      '</div>'
    );
  }

  function closeDtPick() {
    var open = document.getElementById('drawerDtPick');
    if (open) open.remove();
    document.querySelectorAll('.Drawer-scheduleInput.is-open, .Panel-input.is-open, [data-gantt-bound].is-open').forEach(function (el) {
      el.classList.remove('is-open');
      el.setAttribute('aria-expanded', 'false');
    });
  }

  function openDtPick(inputEl, onCommit) {
    closeDtPick();
    if (!inputEl) return;
    var parts = parseDatetimeLocal(inputEl.getAttribute('data-local')) || {
      y: 2026, mo: 5, d: 1, h24: 8, min: 0
    };
    /* Snap minutes to quarter-hour slots used by the picker */
    parts.min = [0, 15, 30, 45].reduce(function (best, m) {
      return Math.abs(m - parts.min) < Math.abs(best - parts.min) ? m : best;
    }, 0);
    var view = { y: parts.y, mo: parts.mo };

    var pop = document.createElement('div');
    pop.id = 'drawerDtPick';
    pop.className = 'DtPick';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Choose date and time');
    pop.addEventListener('mousedown', function (e) { e.stopPropagation(); });

    function commit() {
      var local = toDatetimeLocalParts(parts);
      var label = formatDatetimeLocalLabel(local);
      inputEl.setAttribute('data-local', local);
      if (inputEl.tagName === 'INPUT') inputEl.value = label;
      else inputEl.textContent = label;
      if (onCommit) onCommit();
    }

    function paint() {
      var h12 = parts.h24 % 12;
      if (h12 === 0) h12 = 12;
      var ampm = parts.h24 >= 12 ? 'PM' : 'AM';
      var hourOpts = '';
      for (var h = 1; h <= 12; h++) {
        hourOpts += '<option value="' + h + '"' + (h === h12 ? ' selected' : '') + '>' + h + '</option>';
      }
      var minOpts = '';
      [0, 15, 30, 45].forEach(function (m) {
        minOpts += '<option value="' + m + '"' + (m === parts.min ? ' selected' : '') + '>' +
          pad(m) + '</option>';
      });

      var first = new Date(view.y, view.mo, 1);
      var startOffset = (first.getDay() + 6) % 7; /* Monday-first */
      var gridStart = new Date(view.y, view.mo, 1 - startOffset);
      var cells = '';
      DT_DOW_SHORT.forEach(function (d) {
        cells += '<div class="DtPick-dow">' + d + '</div>';
      });
      for (var i = 0; i < 42; i++) {
        var day = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
        var outside = day.getMonth() !== view.mo;
        var weekend = day.getDay() === 0 || day.getDay() === 6;
        var selected = day.getFullYear() === parts.y && day.getMonth() === parts.mo &&
          day.getDate() === parts.d;
        var cls = 'DtPick-day' +
          (outside ? ' is-outside' : '') +
          (weekend ? ' is-weekend' : '') +
          (selected ? ' is-selected' : '');
        cells += '<button type="button" class="' + cls + '" data-y="' + day.getFullYear() +
          '" data-mo="' + day.getMonth() + '" data-d="' + day.getDate() + '">' +
          day.getDate() + '</button>';
        if (i >= 34 && new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getMonth() !== view.mo &&
            day.getMonth() !== view.mo) break;
      }

      pop.innerHTML =
        '<div class="DtPick-head">' +
          '<button type="button" class="DtPick-nav" data-dt-nav="-1" aria-label="Previous month"><i class="fa-solid fa-chevron-left"></i></button>' +
          '<p class="DtPick-title">' + DT_MONTHS[view.mo] + ' ' + view.y + '</p>' +
          '<button type="button" class="DtPick-nav" data-dt-nav="1" aria-label="Next month"><i class="fa-solid fa-chevron-right"></i></button>' +
        '</div>' +
        '<div class="DtPick-grid">' + cells + '</div>' +
        '<div class="DtPick-foot">' +
          '<p class="DtPick-summary">' + formatDtPickSummary(parts) + '</p>' +
          '<div class="DtPick-timeRow">' +
            '<span class="DtPick-clock" aria-hidden="true"><i class="fa-regular fa-clock"></i></span>' +
            '<select class="DtPick-timeSelect" data-dt-hour aria-label="Hour">' + hourOpts + '</select>' +
            '<span class="DtPick-colon" aria-hidden="true">:</span>' +
            '<select class="DtPick-timeSelect" data-dt-min aria-label="Minutes">' + minOpts + '</select>' +
            '<div class="DtPick-ampm" role="group" aria-label="AM or PM">' +
              '<button type="button" data-dt-ampm="AM"' + (ampm === 'AM' ? ' class="is-active"' : '') + '>AM</button>' +
              '<button type="button" data-dt-ampm="PM"' + (ampm === 'PM' ? ' class="is-active"' : '') + '>PM</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      pop.querySelectorAll('[data-dt-nav]').forEach(function (btn) {
        btn.onclick = function () {
          view.mo += Number(btn.getAttribute('data-dt-nav'));
          if (view.mo < 0) { view.mo = 11; view.y -= 1; }
          if (view.mo > 11) { view.mo = 0; view.y += 1; }
          paint();
        };
      });
      pop.querySelectorAll('.DtPick-day').forEach(function (btn) {
        btn.onclick = function () {
          parts.y = +btn.getAttribute('data-y');
          parts.mo = +btn.getAttribute('data-mo');
          parts.d = +btn.getAttribute('data-d');
          view.y = parts.y;
          view.mo = parts.mo;
          commit();
          paint();
        };
      });
      var hourEl = pop.querySelector('[data-dt-hour]');
      var minEl = pop.querySelector('[data-dt-min]');
      if (hourEl) {
        hourEl.onchange = function () {
          var h = +hourEl.value;
          var isPm = parts.h24 >= 12;
          parts.h24 = (h % 12) + (isPm ? 12 : 0);
          commit();
        };
      }
      if (minEl) {
        minEl.onchange = function () {
          parts.min = +minEl.value;
          commit();
        };
      }
      pop.querySelectorAll('[data-dt-ampm]').forEach(function (btn) {
        btn.onclick = function () {
          var next = btn.getAttribute('data-dt-ampm');
          var h12v = parts.h24 % 12;
          parts.h24 = next === 'PM' ? (h12v === 0 ? 12 : h12v + 12) : h12v;
          commit();
          paint();
        };
      });
    }

    paint();
    document.body.appendChild(pop);
    inputEl.classList.add('is-open');
    inputEl.setAttribute('aria-expanded', 'true');

    var r = inputEl.getBoundingClientRect();
    var popW = pop.offsetWidth;
    var popH = pop.offsetHeight;
    var left = Math.max(8, Math.min(r.left + r.width / 2 - popW / 2, window.innerWidth - popW - 8));
    var top = r.bottom + 10;
    if (top + popH > window.innerHeight - 8) {
      top = Math.max(8, r.top - popH - 10);
    }
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.style.setProperty('--dt-caret-x', Math.max(16, Math.min(popW - 28, r.left + r.width / 2 - left - 6)) + 'px');
  }

  function bookingEffortMetaHtml(b) {
    var planned = Number(b && b.plannedHours) || 0;
    var spent = Number(b && b.effortLogged);
    if (Number.isNaN(spent)) spent = b && b.completed ? planned : 0;
    var bits = [];
    if (planned > 0) bits.push(formatEffortHours(planned) + ' planned');
    if (spent > 0 || (b && b.completed)) bits.push(formatEffortHours(spent) + ' spent');
    if (!bits.length) return '';
    return '<p class="Drawer-msBookingMeta">' + escapeHtml(bits.join(' · ')) + '</p>';
  }

  function sumBookingPlannedHours(list) {
    return (list || []).reduce(function (sum, b) {
      return sum + (Number(b.plannedHours) || 0);
    }, 0);
  }

  function canEditBookingDetails(columnId, opts) {
    opts = opts || {};
    if (opts.scheduleEditable === false || opts.detailsEditable === false) return false;
    if (columnId === 'done') return false;
    return true;
  }

  function drawerDetailsHtml(task, columnId, phase, showPhases, weekISO, opts) {
    opts = opts || {};
    var detailsEditable = canEditBookingDetails(columnId, opts);
    var assignee = resolveAssignee(task, columnId);
    var assigneeHtml = assignee
      ? ('<span class="Drawer-resourceInput">' + staffAvatarHtml(assignee.initials, assignee.name) +
          '<span class="Drawer-detailAssigneeName">' + escapeHtml(assignee.name) + '</span></span>')
      : '<span class="Drawer-resourceInput" style="color:#6a708f">Unassigned</span>';
    var phaseHtml = showPhases && phase ? phaseBadgeHtml(phase) : '—';
    var effortHrs = getBookingEffortHours(task, weekISO);
    var rows = [];
    if (showPhases) {
      rows.push({
        iconHtml: phaseLeadIconHtml(),
        label: 'Phase',
        value: phaseHtml
      });
    }
    rows.push(
      {
        iconHtml: scheduleLeadIconHtml(),
        label: 'Start/end',
        value: drawerScheduleValueHtml(task, weekISO, detailsEditable),
        valueClass: ' Drawer-detailValue--schedule',
        rowClass: ' Drawer-detailRow--schedule'
      },
      {
        iconHtml: effortLeadIconHtml(),
        label: 'Estimated Effort',
        value: drawerEffortValueHtml(effortHrs, detailsEditable),
        valueClass: ' Drawer-detailValue--effort',
        rowClass: ' Drawer-detailRow--effort'
      },
      { iconHtml: resourceLeadIconHtml(), label: 'Assignee', value: assigneeHtml }
    );
    return '<div class="Drawer-detailsList">' + rows.map(function (row) {
      var icon = row.iconHtml ? row.iconHtml : '<i class="' + row.icon + '" aria-hidden="true"></i>';
      var tip = escapeHtml(row.label);
      return '<div class="Drawer-detailRow' + (row.rowClass || '') + '">' +
        '<span class="Drawer-detailLabel" tabindex="0" role="img" aria-label="' + tip + '" data-detail-tip="' + tip + '">' +
          icon +
        '</span>' +
        '<div class="Drawer-detailValue' + (row.valueClass || '') + '">' + row.value + '</div></div>';
    }).join('') + '</div>';
  }

  function buildPhaseBookings(task, columnId, weekISO, phaseIdx, currentIdx, completedPhases) {
    if (task.forceEmptyPhase === phaseIdx) return [];
    /* Per-scenario map wins — missing key = no bookings in that phase */
    if (task.phaseBookings && typeof task.phaseBookings === 'object') {
      var keyed = task.phaseBookings[phaseIdx];
      if (keyed == null) keyed = task.phaseBookings[String(phaseIdx)];
      if (keyed == null) return [];
      return keyed.slice().sort(function (a, b) { return a.week.localeCompare(b.week); });
    }
    /* Legacy: task.bookings belong to the current phase only */
    if (phaseIdx === currentIdx && task.bookings && task.bookings.length) {
      return task.bookings.slice().sort(function (a, b) { return a.week.localeCompare(b.week); });
    }
    var isCompleted = phaseIdx < completedPhases;
    var staffPool = [
      { initials: 'SB', name: 'Sarah Bennett' },
      { initials: 'LU', name: 'Lucas Underwood' },
      { initials: 'JL', name: 'James Liu' },
      { initials: 'DL', name: 'Dana Lee' }
    ];
    /* Future phases: no placeholder rows — keep milestones quiet until booked */
    if (phaseIdx > currentIdx && columnId !== 'done') {
      return [];
    }
    if (!isCompleted && phaseIdx !== currentIdx) return [];
    var n = phaseIdx === currentIdx ? 3 : 2;
    var list = [];
    for (var i = 0; i < n; i++) {
      var past = i < n - 1 || isCompleted;
      var isCurrent = phaseIdx === currentIdx && i === n - 1 && !isCompleted;
      var hrs = isCurrent ? (getBookingEffortHours(task, weekISO) || 4) : 2;
      list.push({
        week: shiftISODays(weekISO, isCurrent ? 0 : -7 * (n - 1 - i)),
        plannedHours: hrs,
        effortLogged: past && !isCurrent ? hrs : (isCurrent ? Math.min(1, hrs) : 0),
        completed: past && !isCurrent,
        assignedTo: staffPool[(phaseIdx + i) % staffPool.length]
      });
    }
    if (phaseIdx === currentIdx && columnId === 'in-progress' && list.length) {
      list[list.length - 1].completed = false;
      list[list.length - 1].assignedTo = { initials: CURRENT_USER.initials, name: CURRENT_USER.name };
      list[list.length - 1].week = weekISO;
    }
    return list;
  }

  function bookingRailSegment(fromTone, toTone) {
    /* Connector between two rail nodes — mirrors Figma Above/Below Solid vs dashed tones */
    if (!fromTone || !toTone) return null;
    var solidOk = { done: 1, inprogress: 1, current: 1, overdue: 1 };
    if (fromTone === toTone) {
      return { tone: fromTone, dash: !solidOk[fromTone] };
    }
    /* Transition: dashed in the lower (next) status colour */
    return { tone: toTone, dash: true };
  }

  function bookingRailLineHtml(seg, side, hidden) {
    if (hidden || !seg) {
      return '<span class="Drawer-msRailLine Drawer-msRailLine--' + side + ' is-hidden" aria-hidden="true"></span>';
    }
    return '<span class="Drawer-msRailLine Drawer-msRailLine--' + side +
      '" data-tone="' + seg.tone + '" data-dash="' + (seg.dash ? 'true' : 'false') + '"></span>';
  }

  function bookingRailRadioHtml(rail, statusLabel) {
    var icon = '';
    if (rail === 'done') icon = '<i class="fa-solid fa-check" aria-hidden="true"></i>';
    else if (rail === 'inprogress') icon = '<i class="fa-solid fa-user" aria-hidden="true"></i>';
    else if (rail === 'current') icon = '<i class="fa-solid fa-exclamation" aria-hidden="true"></i>';
    else if (rail === 'overdue') icon = '<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>';
    var tip = escapeHtml(statusLabel || 'To Do');
    return (
      '<span class="Drawer-msRadio MilestoneIconTip is-' + rail + '" tabindex="0" role="img" aria-label="' + tip + '">' +
        icon +
        '<span class="MilestoneIconTip-balloon" hidden>' + tip + '</span>' +
      '</span>'
    );
  }

  function bookingsTimelineHtml(list, task, columnId, weekISO, phaseIsCurrent) {
    if (!list.length) {
      return '<div class="Drawer-msBookings Drawer-msBookings--empty"><p class="Drawer-msEmpty">No bookings</p></div>';
    }
    var metas = list.map(function (b) {
      return resolveBookingMilestoneMeta(b, weekISO, task, columnId, !!phaseIsCurrent);
    });
    var rows = list.map(function (b, rowIdx) {
      var meta = metas[rowIdx];
      var rail = (meta && meta.rail) || 'upcoming';
      var assignee = b.assignedTo;
      var isThisWeek = b.week === weekISO && phaseIsCurrent;
      var isInProgress = meta && meta.state === 'inprogress';
      var isMine = !!(assignee && (
        assignee.initials === CURRENT_USER.initials ||
        assignee.name === CURRENT_USER.name ||
        assignee.name === 'You'
      ));
      /*
       * Figma Status=InProgress vs InProgressOther:
       * — Yours (is-mine): lavender cells wash + bold “This Week”
       * — Someone else’s (is-other): white cells, quiet “This Week”, same blue rail
       * Planned / spent shown for every booking (phase = sum of parts).
       */
      var isYourInProgress = isInProgress && isMine;
      var isOtherInProgress = isInProgress && !isMine;
      var nameLabel = (isInProgress || isThisWeek) ? 'This Week' : ('Week of ' + shortDateFromWeekISO(b.week));
      if (isYourInProgress && !(Number(b.plannedHours) > 0) && isThisWeek) {
        var fromTask = getBookingEffortHours(task, weekISO);
        if (fromTask != null) b = Object.assign({}, b, { plannedHours: fromTask });
      }
      /* InProgress (yours): bold This Week + “N hrs planned”. InProgressOther: quiet label, no hours. */
      var metaLine = '';
      if (isYourInProgress) {
        var plannedHrs = Number(b.plannedHours) || 0;
        if (plannedHrs > 0) {
          metaLine = '<p class="Drawer-msBookingMeta">' + escapeHtml(formatEffortHours(plannedHrs) + ' planned') + '</p>';
        }
      } else if (!isOtherInProgress) {
        metaLine = bookingEffortMetaHtml(b);
      }
      var prevTone = rowIdx > 0 ? (metas[rowIdx - 1].rail || 'upcoming') : null;
      var nextTone = rowIdx < list.length - 1 ? (metas[rowIdx + 1].rail || 'upcoming') : null;
      var topSeg = bookingRailSegment(prevTone, rail);
      var bottomSeg = bookingRailSegment(rail, nextTone);
      var rowCls = 'Drawer-msBooking is-' + rail
        + (isYourInProgress ? ' is-mine' : '')
        + (isOtherInProgress ? ' is-other' : '');
      return '<div class="' + rowCls + '"><div class="Drawer-msRail">' +
        bookingRailLineHtml(topSeg, 'top', rowIdx === 0) +
        bookingRailRadioHtml(rail, bookingStatusLabel(meta)) +
        bookingRailLineHtml(bottomSeg, 'bottom', rowIdx === list.length - 1) +
        '</div>' +
        '<div class="Drawer-msCells"><div class="Drawer-msCell Drawer-msCell--name"><p class="Drawer-msBookingName">' +
        (isYourInProgress ? '<strong>' + escapeHtml(nameLabel) + '</strong>' : escapeHtml(nameLabel)) + '</p>' + metaLine + '</div>' +
        '<div class="Drawer-msCells-end">' +
        '<div class="Drawer-msCell Drawer-msCell--avatar"><div class="Drawer-msBookingAvatar">' +
        staffAvatarHtml(assignee ? assignee.initials : '', assignee ? assignee.name : '') +
        '</div></div></div></div></div>';
    });
    return '<div class="Drawer-msBookings">' + rows.join('') + '</div>';
  }

  function phaseBookingsTimelineHtml(task, columnId, weekISO, phaseIdx, currentIdx, completedPhases) {
    var list = buildPhaseBookings(task, columnId, weekISO, phaseIdx, currentIdx, completedPhases);
    if (!list.length) {
      return '<div class="Drawer-msBookings Drawer-msBookings--empty"><p class="Drawer-msEmpty">No bookings in this phase</p></div>';
    }
    return bookingsTimelineHtml(list, task, columnId, weekISO, phaseIdx === currentIdx);
  }

  function engagementBookingsHtml(task, columnId, weekISO) {
    var list = (task.bookings || []).slice().sort(function (a, b) {
      return String(a.week || '').localeCompare(String(b.week || ''));
    });
    if (!list.length) {
      list = [
        {
          week: weekISO,
          plannedHours: task.estimatedHours || 4,
          effortLogged: 0,
          completed: false,
          assignedTo: columnId === 'to-do' ? null : { initials: CURRENT_USER.initials, name: CURRENT_USER.name }
        },
        {
          week: shiftISODays(weekISO, 7),
          plannedHours: 3,
          effortLogged: 0,
          completed: false,
          assignedTo: null
        },
        {
          week: shiftISODays(weekISO, 14),
          plannedHours: 2,
          effortLogged: 0,
          completed: false,
          assignedTo: null
        }
      ];
    }
    return bookingsTimelineHtml(list, task, columnId, weekISO, true);
  }

  function milestoneTrailHtml(tone) {
    var cls = 'Drawer-msTrail';
    if (tone === 'done') cls += ' is-done';
    else if (tone === 'inprogress') cls += ' is-inprogress';
    else cls += ' is-upcoming';
    return '<div class="' + cls + '" aria-hidden="true"></div>';
  }

  function milestoneTrailToneFromState(state) {
    if (state === 'done') return 'done';
    if (state === 'inprogress') return 'inprogress';
    return 'upcoming';
  }

  function milestoneCardsHtml(task, columnId, weekISO, opts) {
    opts = opts || {};
    var phases = ['Preparation', 'First Review', 'Second Review'];
    var timeline = getTimelineDates(task);
    var timelineLabels = [timeline.preparation, timeline.firstReview, timeline.secondReview];
    var currentIdx = getCurrentPhaseIndex(task.workPhase);
    var completedPhases = getCompletedPhaseCount(task.workPhase, columnId, task);
    var phaseStates = phases.map(function (_phase, phaseIdx) {
      return resolveMilestoneState(task, columnId, phaseIdx, completedPhases, currentIdx);
    });
    var parts = [];
    phases.forEach(function (phase, phaseIdx) {
      var state = phaseStates[phaseIdx];
      var isPhaseActive = phaseIdx === currentIdx && (columnId === 'in-progress' || columnId === 'blocked') && phaseIdx >= completedPhases;
      var startOpen = phaseStartsOpen(opts.phasesOpen, phaseIdx, state, currentIdx, isPhaseActive);
      var phaseList = buildPhaseBookings(task, columnId, weekISO, phaseIdx, currentIdx, completedPhases);
      var phaseHrs = sumBookingPlannedHours(phaseList);
      var panelBody = phaseList.length
        ? bookingsTimelineHtml(phaseList, task, columnId, weekISO, phaseIdx === currentIdx)
        : '<div class="Drawer-msBookings Drawer-msBookings--empty"><p class="Drawer-msEmpty">No bookings in this phase</p></div>';
      var panelId = 'ms-phase-' + phaseIdx + '-panel';
      if (phaseIdx > 0) {
        parts.push(milestoneTrailHtml(milestoneTrailToneFromState(phaseStates[phaseIdx - 1])));
      }
      parts.push(
        '<div class="Drawer-msGroup"><button type="button" class="Drawer-msHead' + (isPhaseActive || state === 'inprogress' ? ' is-active' : '') +
        '" data-drawer-collapse="ms-phase-' + phaseIdx + '" aria-expanded="' + (startOpen ? 'true' : 'false') + '" aria-controls="' + panelId + '">' +
        milestoneIconHtml(state || 'next') +
        phaseBadgeHtml(phase) +
        '<span class="Drawer-msHeadMeta">' +
          (phaseHrs > 0 ? '<span class="Drawer-msEffort">' + escapeHtml(formatEffortHours(phaseHrs)) + '</span>' : '') +
          '<span class="Drawer-msDate">' + escapeHtml(String(timelineLabels[phaseIdx])) + '</span>' +
        '</span>' +
        '<span class="Drawer-msChevron" aria-hidden="true"><i class="fa-solid fa-chevron-right"></i></span></button>' +
        '<div id="' + panelId + '" class="Drawer-animPanel Drawer-msBookingsPanel' + (startOpen ? ' is-open' : '') + '" data-drawer-panel="ms-phase-' + phaseIdx + '">' +
        '<div class="Drawer-animPanelInner">' + panelBody + '</div></div></div>'
      );
    });
    function deadlineRowHtml(title, dateVal) {
      return '<div class="Drawer-msDeadline">' +
        '<span class="Drawer-msMarker Drawer-msMarker--deadline" aria-hidden="true"><i class="fa-solid fa-flag"></i></span>' +
        '<p class="Drawer-msDeadlineTitle">' + escapeHtml(title) + '</p>' +
        '<span class="Drawer-msDate">' + escapeHtml(String(dateVal)) + '</span>' +
        '</div>';
    }
    /* Trail into key dates follows last phase state (done → solid green; else dashed) */
    parts.push(milestoneTrailHtml(milestoneTrailToneFromState(phaseStates[phaseStates.length - 1])));
    parts.push(
      '<div class="Drawer-msKeyDates">' +
        deadlineRowHtml('Client Delivery Deadline', timeline.secondReview || timeline.deadline) +
        milestoneTrailHtml('upcoming') +
        deadlineRowHtml('Statutory Deadline', timeline.deadline) +
      '</div>'
    );
    return '<div class="Drawer-milestones">' + parts.join('') + '</div>';
  }

  function renderSidebar(task, columnId, opts) {
    opts = opts || {};
    closeDtPick();
    var title = jobTitle(task);
    var jobSubtitle = jobSubtitleForTask(task);
    var phase = taskPhaseLabel(task);
    var showPhases = !isJobCard(task) && !!phase;
    var weekISO = WEEK_ISO;
    var alerts = drawerAlertsHtml(task, columnId);
    var milestones = showPhases ? milestoneCardsHtml(task, columnId, weekISO, opts) : '';
    var engagementBookings = (!showPhases && !isNonWorkTask(task))
      ? engagementBookingsHtml(task, columnId, weekISO)
      : '';
    var details = drawerDetailsHtml(task, columnId, phase, showPhases, weekISO, opts);
    var signal = drawerSignalBadgeHtml(task, columnId, !!task.blockingReason && !task.returnedReason);
    var lowerSection = '';
    if (showPhases) {
      lowerSection =
        '<div class="Drawer-section Drawer-section--milestones">' +
          '<button type="button" class="Drawer-sectionHeader" data-drawer-collapse="milestones" aria-expanded="true" aria-controls="drawer-milestones-panel">' +
            '<span class="Drawer-sectionHeader-label">' +
              '<span class="Drawer-sectionHeader-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>' +
              '<span class="Drawer-sectionHeader-title">Milestones</span>' +
            '</span>' +
          '</button>' +
          '<div id="drawer-milestones-panel" class="Drawer-animPanel is-open" data-drawer-panel="milestones">' +
            '<div class="Drawer-animPanelInner">' + milestones + '</div></div></div>';
    } else if (engagementBookings) {
      lowerSection =
        '<div class="Drawer-section Drawer-section--bookings">' +
          '<button type="button" class="Drawer-sectionHeader" data-drawer-collapse="bookings" aria-expanded="true" aria-controls="drawer-bookings-panel">' +
            '<span class="Drawer-sectionHeader-label">' +
              '<span class="Drawer-sectionHeader-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>' +
              '<span class="Drawer-sectionHeader-title">Bookings</span>' +
            '</span>' +
          '</button>' +
          '<div id="drawer-bookings-panel" class="Drawer-animPanel is-open" data-drawer-panel="bookings">' +
            '<div class="Drawer-animPanelInner">' + engagementBookings + '</div></div></div>';
    }
    document.getElementById('drawerHeader').innerHTML =
      '<div class="Drawer-headerTop">' +
        '<div class="Drawer-headerMain">' +
          '<div class="Drawer-titleBlock">' +
            '<h2 class="Drawer-title">' + escapeHtml(title) + '</h2>' +
            '<div class="Drawer-subtitleRow">' +
              (task.isPriority ? priorityIndicatorHtml() : '') +
              '<p class="Drawer-company">' + escapeHtml(jobSubtitle || task.company || '') + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="Drawer-close" tabindex="-1" aria-hidden="true" title="Preview only"><i class="fa-solid fa-xmark"></i></button>' +
      '</div>' +
      '<div class="Drawer-headerStatusRow">' +
        statusMenuHtml(columnId, task, !!opts.menuOpen) +
        (signal || '') +
      '</div>';
    var bookingTypes = bookingTypesLayoutHtml(task);
    document.getElementById('drawerBody').innerHTML =
      (alerts ? '<div class="Drawer-section Drawer-section--alerts">' + alerts + '</div>' : '') +
      '<div class="Drawer-section Drawer-section--details">' +
        '<div class="Drawer-sectionHeader Drawer-sectionHeader--static" role="heading" aria-level="3">' +
          '<span class="Drawer-sectionHeader-title">Schedule</span>' +
        '</div>' +
        '<div id="drawer-details-panel" class="Drawer-animPanel is-open" data-drawer-panel="details">' +
          '<div class="Drawer-animPanelInner">' + details + '</div></div></div>' +
      '<div class="Drawer-section Drawer-section--bookingTypes">' +
        '<button type="button" class="Drawer-sectionHeader" data-drawer-collapse="bookingTypes" aria-expanded="true" aria-controls="drawer-bookingTypes-panel">' +
          '<span class="Drawer-sectionHeader-label">' +
            '<span class="Drawer-sectionHeader-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>' +
            '<span class="Drawer-sectionHeader-title">Booking types</span>' +
          '</span>' +
        '</button>' +
        '<div id="drawer-bookingTypes-panel" class="Drawer-animPanel is-open" data-drawer-panel="bookingTypes">' +
          '<div class="Drawer-animPanelInner">' + bookingTypes + '</div></div></div>' +
      lowerSection;
    var drawerEl = document.getElementById('taskDrawer');
    var scrollEl = document.getElementById('drawerBody');
    var headerEl = document.getElementById('drawerHeader');
    bindDrawerOverlayScrollbar();
    if (scrollEl && !opts.skipEnter) {
      scrollEl.scrollTop = 0;
      if (drawerEl) drawerEl.classList.remove('is-entering');
      scrollEl.classList.remove('is-entering');
      void scrollEl.offsetWidth;
      if (drawerEl) drawerEl.classList.add('is-entering');
      scrollEl.classList.add('is-entering');
      clearTimeout(scrollEl._enterTimer);
      scrollEl._enterTimer = setTimeout(function () {
        if (drawerEl) drawerEl.classList.remove('is-entering');
        scrollEl.classList.remove('is-entering');
      }, 420);
    }
    if (scrollEl && headerEl) {
      function syncHeaderScroll() {
        headerEl.classList.toggle('is-scrolled', scrollEl.scrollTop > 2);
      }
      scrollEl.removeEventListener('scroll', scrollEl._drawerScrollSync);
      scrollEl._drawerScrollSync = syncHeaderScroll;
      scrollEl.addEventListener('scroll', syncHeaderScroll, { passive: true });
      syncHeaderScroll();
    }
    bindInteractions(opts);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        syncDrawerOverlayScrollbar();
        var traitRow = document.querySelector('#drawerHeader [data-drawer-traits]');
        if (traitRow) layoutCardTraits(traitRow);
        if (opts.showOverflowTip) {
          var overflow = document.querySelector('#drawerHeader .card-overflow');
          if (overflow && !overflow.hidden) {
            showCardOverflowTip(overflow);
            clearTimeout(window._traitTipTimer);
            window._traitTipTimer = setTimeout(hideCardOverflowTip, 2000);
          }
        }
      });
    });
  }

  function layoutCardTraits(traitsEl) {
    if (!traitsEl) return;
    var badges = Array.prototype.slice.call(traitsEl.querySelectorAll('.tax:not(.card-overflow)'));
    var overflow = traitsEl.querySelector('.card-overflow');
    if (!badges.length || !overflow) return;
    var countEl = overflow.querySelector('.card-overflow-count');
    var tipEl = overflow.querySelector('.card-overflow-tip');
    badges.forEach(function (b) { b.classList.remove('is-overflow-hidden'); });
    overflow.hidden = true;
    var available = traitsEl.clientWidth;
    var gap = 8;
    if (available <= 0) return;
    var widths = badges.map(function (b) { return b.offsetWidth; });
    function rowWidth(count, overflowW) {
      var used = 0;
      for (var i = 0; i < count; i++) used += widths[i] + (i ? gap : 0);
      if (overflowW != null) used += (count ? gap : 0) + overflowW;
      return used;
    }
    if (rowWidth(badges.length, null) <= available + 0.5) {
      overflow.hidden = true;
      overflow.dataset.overflowTip = '';
      if (countEl) countEl.textContent = '+0';
      if (tipEl) tipEl.textContent = '';
      return;
    }
    overflow.hidden = false;
    var fit = 0;
    for (var n = badges.length - 1; n >= 0; n--) {
      if (countEl) countEl.textContent = '+' + (badges.length - n);
      var ow = overflow.offsetWidth;
      if (rowWidth(n, ow) <= available + 0.5) {
        fit = n;
        break;
      }
    }
    badges.forEach(function (b, i) { b.classList.toggle('is-overflow-hidden', i >= fit); });
    var labels = badges.slice(fit).map(function (b) { return (b.textContent || '').trim(); }).filter(Boolean);
    if (countEl) countEl.textContent = '+' + labels.length;
    if (tipEl) tipEl.textContent = labels.join(', ');
    overflow.dataset.overflowTip = JSON.stringify(labels);
    overflow.setAttribute('aria-label', labels.length ? (labels.length + ' more tags: ' + labels.join(', ')) : 'More tags');
    overflow.removeAttribute('title');
    overflow.hidden = labels.length === 0;
  }

  var _tipEl = null;
  function hideTip() {
    if (_tipEl && _tipEl.parentNode) _tipEl.parentNode.removeChild(_tipEl);
    _tipEl = null;
  }
  function showTip(anchor, text) {
    if (!anchor || !text) return;
    hideTip();
    var tip = document.createElement('div');
    tip.className = 'MilestoneStatusTip';
    tip.setAttribute('role', 'tooltip');
    tip.textContent = text;
    document.body.appendChild(tip);
    _tipEl = tip;
    var rect = anchor.getBoundingClientRect();
    var tipW = tip.offsetWidth;
    var tipH = tip.offsetHeight;
    var left = Math.max(8, Math.min(rect.left + rect.width / 2 - tipW / 2, window.innerWidth - tipW - 8));
    var top = rect.top - tipH - 8;
    if (top < 8) top = rect.bottom + 8;
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  var _cardOverflowTipEl = null;
  var _cardOverflowTipAnchor = null;
  var _cardOverflowTipTimers = [];

  function hideCardOverflowTip() {
    _cardOverflowTipTimers.forEach(clearTimeout);
    _cardOverflowTipTimers = [];
    if (_cardOverflowTipEl) {
      _cardOverflowTipEl.remove();
      _cardOverflowTipEl = null;
    }
    _cardOverflowTipAnchor = null;
  }

  function parseOverflowTipLabels(anchor) {
    var raw = (anchor && anchor.dataset.overflowTip) || '';
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(function (s) { return String(s || '').trim(); }).filter(Boolean);
      }
    } catch (err) { /* legacy */ }
    return raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function positionCardOverflowTip(anchor) {
    var tip = _cardOverflowTipEl;
    if (!tip || !anchor) return;
    tip.classList.remove('is-above');
    tip.style.visibility = 'hidden';
    tip.style.left = '0px';
    tip.style.top = '0px';
    var tipW = tip.offsetWidth;
    var tipH = tip.offsetHeight;
    var rect = anchor.getBoundingClientRect();
    var left = rect.left + rect.width / 2 - tipW / 2;
    var top = rect.bottom + 10;
    if (top + tipH > window.innerHeight - 8) {
      top = rect.top - tipH - 10;
      tip.classList.add('is-above');
    }
    left = Math.max(8, Math.min(left, window.innerWidth - tipW - 8));
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
    tip.style.visibility = 'visible';
  }

  function showCardOverflowTip(anchor) {
    if (!anchor || anchor.hidden) return;
    var labels = parseOverflowTipLabels(anchor);
    if (!labels.length) return;
    hideCardOverflowTip();
    var tip = document.createElement('div');
    tip.className = 'CardOverflowTip';
    tip.setAttribute('role', 'tooltip');
    labels.forEach(function (label) {
      var line = document.createElement('span');
      line.className = 'CardOverflowTip-line';
      line.textContent = label;
      tip.appendChild(line);
    });
    document.body.appendChild(tip);
    _cardOverflowTipEl = tip;
    _cardOverflowTipAnchor = anchor;
    positionCardOverflowTip(anchor);
    tip.querySelectorAll('.CardOverflowTip-line').forEach(function (line, i) {
      var t = setTimeout(function () {
        if (_cardOverflowTipEl !== tip) return;
        line.classList.add('is-in');
      }, 40 + i * 90);
      _cardOverflowTipTimers.push(t);
    });
  }

  function bindScheduleEditors() {
    var range = document.querySelector('#drawerBody [data-schedule-range]');
    if (!range || !activeTask) return;
    var startEl = range.querySelector('[data-schedule-bound="start"]');
    var endEl = range.querySelector('[data-schedule-bound="end"]');
    var lockBtn = range.querySelector('[data-schedule-lock]');
    var readonly = range.hasAttribute('data-schedule-readonly');

    function syncSchedule() {
      var startLocal = startEl && startEl.getAttribute('data-local');
      var endLocal = endEl && endEl.getAttribute('data-local');
      if (startLocal && endLocal && endLocal < startLocal && endEl) {
        endEl.setAttribute('data-local', startLocal);
        endEl.textContent = formatDatetimeLocalLabel(startLocal);
        endLocal = startLocal;
      }
      applyScheduleToTask(activeTask, WEEK_ISO, startLocal, endLocal);
    }

    function setScheduleLocked(locked) {
      if (!lockBtn) return;
      lockBtn.setAttribute('aria-pressed', locked ? 'true' : 'false');
      lockBtn.classList.toggle('is-locked', locked);
      lockBtn.title = locked ? 'Unlock dates' : 'Lock dates';
      lockBtn.innerHTML = scheduleLockIconHtml(locked);
      [startEl, endEl].forEach(function (el) {
        if (!el) return;
        el.disabled = locked || readonly;
      });
    }

    if (lockBtn && !readonly) {
      lockBtn.onclick = function (e) {
        e.stopPropagation();
        var locked = lockBtn.getAttribute('aria-pressed') === 'true';
        setScheduleLocked(!locked);
        showGalleryToast(locked ? 'Dates unlocked' : 'Dates locked');
      };
    }

    if (readonly) return;

    function bindField(el) {
      if (!el) return;
      el.setAttribute('aria-expanded', 'false');
      el.onclick = function (e) {
        e.stopPropagation();
        if (el.disabled) return;
        if (el.classList.contains('is-open')) {
          closeDtPick();
          return;
        }
        openDtPick(el, syncSchedule);
      };
      el.onkeydown = function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          el.click();
        } else if (e.key === 'Escape') {
          closeDtPick();
        }
      };
    }

    bindField(startEl);
    bindField(endEl);

    if (!document._dtPickOutsideBound) {
      document._dtPickOutsideBound = true;
      document.addEventListener('mousedown', function (e) {
        var pop = document.getElementById('drawerDtPick');
        if (!pop) return;
        if (pop.contains(e.target)) return;
        if (e.target.closest && (
          e.target.closest('.Drawer-scheduleInput') ||
          e.target.closest('[data-gantt-bound]')
        )) return;
        closeDtPick();
      });
      window.addEventListener('resize', closeDtPick);
      var scrollEl = document.getElementById('drawerBody');
      if (scrollEl) scrollEl.addEventListener('scroll', closeDtPick, { passive: true });
      var ganttScroll = document.getElementById('ganttBody');
      if (ganttScroll) ganttScroll.addEventListener('scroll', closeDtPick, { passive: true });
    }
  }

  function bindEffortEditor() {
    var fields = document.querySelector('#drawerBody [data-effort-fields]');
    var hEl = fields && fields.querySelector('[data-effort-h]');
    var mEl = fields && fields.querySelector('[data-effort-m]');
    if (!fields || !hEl || hEl.disabled || hEl.readOnly) return;

    function commitEffort() {
      if (!activeTask) return;
      var hours = effortPartsToHours(hEl.value, mEl && mEl.value);
      applyEffortHoursToTask(activeTask, WEEK_ISO, hours);
    }

    hEl.onchange = commitEffort;
    hEl.onblur = commitEffort;
    if (mEl) {
      mEl.onchange = commitEffort;
      mEl.onblur = commitEffort;
    }
  }

  function bindInteractions(opts) {
    opts = opts || {};
    hideCardOverflowTip();
    hideTip();
    document.querySelectorAll('#drawerBody [data-drawer-collapse]').forEach(function (btn) {
      btn.onclick = function () {
        var key = btn.getAttribute('data-drawer-collapse');
        var panel = document.querySelector('#drawerBody [data-drawer-panel="' + key + '"]');
        if (!panel) return;
        var open = !panel.classList.contains('is-open');
        panel.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
    });
    var trigger = document.getElementById('drawerStatusTrigger');
    var panel = document.getElementById('drawerStatusPanel');
    if (trigger && panel) {
      trigger.onclick = function (e) {
        e.stopPropagation();
        var open = trigger.getAttribute('aria-expanded') !== 'true';
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.classList.toggle('is-open', open);
        panel.hidden = !open;
      };
    }
    bindScheduleEditors();
    bindEffortEditor();
    document.querySelectorAll('#drawerBody .Drawer-detailLabel[data-detail-tip]').forEach(function (el) {
      el.onmouseenter = function () { showTip(el, el.getAttribute('data-detail-tip')); };
      el.onmouseleave = hideTip;
      el.onfocus = function () { showTip(el, el.getAttribute('data-detail-tip')); };
      el.onblur = hideTip;
    });
    document.querySelectorAll('#drawerBody .MilestoneIconTip').forEach(function (el) {
      el.onmouseenter = function () { showTip(el, el.getAttribute('aria-label')); };
      el.onmouseleave = hideTip;
      el.onfocus = function () { showTip(el, el.getAttribute('aria-label')); };
      el.onblur = hideTip;
    });
    document.querySelectorAll('#drawerBody .Drawer-msBookingAvatar .StaffAvatar').forEach(function (el) {
      el.onmouseenter = function () { showTip(el, el.getAttribute('aria-label')); };
      el.onmouseleave = hideTip;
      el.onfocus = function () { showTip(el, el.getAttribute('aria-label')); };
      el.onblur = hideTip;
    });
    document.querySelectorAll('#drawerHeader .card-overflow').forEach(function (el) {
      el.onmouseenter = function () {
        clearTimeout(window._traitTipTimer);
        showCardOverflowTip(el);
      };
      el.onmouseleave = hideCardOverflowTip;
      el.onfocus = function () { showCardOverflowTip(el); };
      el.onblur = hideCardOverflowTip;
    });
    var scrollEl = document.getElementById('drawerBody');
    if (scrollEl && !scrollEl._overflowTipScrollBound) {
      scrollEl.addEventListener('scroll', function () {
        hideCardOverflowTip();
        hideTip();
      }, { passive: true });
      scrollEl._overflowTipScrollBound = true;
    }
  }

  function booking(weekOffset, hours, completed, assignee, extras) {
    return Object.assign({
      week: shiftISODays(WEEK_ISO, weekOffset * 7),
      plannedHours: hours,
      effortLogged: completed ? hours : 0,
      completed: !!completed,
      assignedTo: assignee || null
    }, extras || {});
  }

  var YOU = { initials: 'AL', name: 'You' };
  var SB = { initials: 'SB', name: 'Sarah Bennett' };
  var DL = { initials: 'DL', name: 'Dana Lee' };
  var SC = { initials: 'SC', name: 'Sam Chen' };
  var JL = { initials: 'JL', name: 'James Liu' };

  function showGalleryToast(message) {
    var el = document.getElementById('galleryToast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2200);
  }

  function closePanelMenus() {
    document.querySelectorAll('.Panel-menu').forEach(function (m) { m.remove(); });
    document.querySelectorAll('[data-gantt-phase][aria-expanded="true"]').forEach(function (el) {
      el.setAttribute('aria-expanded', 'false');
    });
  }

  function openPanelMenu(anchor, items) {
    closePanelMenus();
    var menu = document.createElement('div');
    menu.className = 'Panel-menu';
    menu.setAttribute('role', 'menu');
    items.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'menuitem');
      btn.textContent = item.label;
      btn.onclick = function (e) {
        e.stopPropagation();
        closePanelMenus();
        if (item.onClick) item.onClick();
        else showGalleryToast(item.label);
      };
      menu.appendChild(btn);
    });
    document.body.appendChild(menu);
    var r = anchor.getBoundingClientRect();
    menu.style.left = Math.min(window.innerWidth - menu.offsetWidth - 8, r.left) + 'px';
    menu.style.top = (r.bottom + 4) + 'px';
  }

  function panelBtnHtml(icon, opts) {
    opts = opts || {};
    var cls = 'PanelBtn' + (opts.cls ? ' ' + opts.cls : '') + (opts.active ? ' is-active' : '');
    var caret = opts.caret ? ' <i class="fa-solid fa-caret-down" aria-hidden="true"></i>' : '';
    return '<button type="button" class="' + cls + '" data-panel-action="' + escapeHtml(opts.action || opts.label || '') + '"' +
      (opts.label ? ' aria-label="' + escapeHtml(opts.label) + '" title="' + escapeHtml(opts.label) + '"' : '') +
      (opts.menu ? ' data-panel-menu="' + escapeHtml(opts.menu) + '"' : '') +
      '>' +
      '<i class="' + icon + '" aria-hidden="true"></i>' + caret +
      '</button>';
  }

  function effortInputHtml(value, unit, name) {
    return '<div class="Panel-effort">' +
      '<input class="val" type="text" inputmode="numeric" name="' + escapeHtml(name) + '" value="' + escapeHtml(String(value)) + '" aria-label="' + escapeHtml(unit === 'h' ? 'Hours' : unit === 'm' ? 'Minutes' : 'Utilisation') + '">' +
      '<span class="unit">' + escapeHtml(unit) + '</span></div>';
  }

  /** Gantt Schedule person field — avatar + (grade) name */
  function ganttPersonFieldHtml(person) {
    person = person || {};
    var name = person.name || 'Unassigned';
    var grade = person.grade || '';
    var initials = person.initials || '';
    var label =
      (grade ? '<span class="Panel-personInput-grade">(' + escapeHtml(grade) + ')</span> ' : '') +
      escapeHtml(name);
    return (
      '<button type="button" class="Panel-personInput" data-panel-action="Open person" aria-label="' + escapeHtml(name) + '">' +
        staffAvatarHtml(initials, name) +
        '<span class="Panel-personInput-label">' + label + '</span>' +
      '</button>'
    );
  }

  function ganttModelFromStory(task, columnId) {
    var title = jobTitle(task);
    var code = jobCodeForTask(task) || 'SMI-1120-01';
    var assignee = resolveAssignee(task, columnId);
    var range = getBookingScheduleRange(task, WEEK_ISO);
    var hours = getBookingEffortHours(task, WEEK_ISO);
    if (hours == null) hours = Number(task.estimatedHours) || 8;
    var parts = hoursToEffortParts(hours);
    var util = Math.max(30, Math.min(200, Math.round((hours / 37.5) * 100))) || 112;
    var personName = assignee
      ? (assignee.name === 'You' ? 'Arron Leishman' : assignee.name)
      : 'Adams Absolon';
    var personInitials = assignee ? (assignee.initials || 'AL') : 'AA';
    var personGrade = assignee ? (assignee.initials || 'AL') : 'A1';
    var personLabel = '(' + personGrade + ') ' + personName;
    var person = { name: personName, grade: personGrade, initials: personInitials };
    var startStamp = range && range.startLocal
      ? formatDatetimeLocalLabel(range.startLocal)
      : '08/16/21 09:00AM';
    var endStamp = range && range.endLocal
      ? formatDatetimeLocalLabel(range.endLocal)
      : '08/20/21 04:30PM';
    var phase = taskPhaseLabel(task) || task.workPhase || 'Preparation';
    var traits = allTaxLabels(task);
    /* Exact product screenshot chrome for the dedicated Gantt reference story */
    var useReference = !!(task && task.ganttReference);
    if (useReference) {
      return {
        title: 'Review of Antelope Corps 2018',
        code: 'Ant-1979',
        priority: true,
        phase: 'Preparation',
        start: '08/16/21 09:00AM',
        end: '08/20/21 04:30PM',
        startLocal: '2021-08-16T09:00',
        endLocal: '2021-08-20T16:30',
        locked: false,
        person: { name: 'Adams Absolon', grade: 'A1', initials: 'AA' },
        hours: 42,
        minutes: 0,
        util: 112,
        requirements: [
          { icon: 'fa-solid fa-graduation-cap', label: 'A2' },
          { icon: 'fa-solid fa-building', label: 'Forensic' },
          { icon: 'fa-solid fa-map-location-dot', label: 'Berlin' }
        ],
        traits: ['Completion', 'Forensic', 'Berlin office'],
        trait: { name: 'Completion', primary: true },
        bookingState: 'Definite',
        engagement: {
          code: 'Ant-1979',
          title: 'Review of Antelope Corps 2018',
          people: ['(DIR) Christophorus Absolon', '(SM) Lynnea Ackenhead'],
          priorityNote: '3. Fees greater than £100k'
        },
        economics: {
          summary: 'Recovery Rate 193%, Margin 83%',
          rows: [
            { label: 'Recovery Rate', value: '193%' },
            { label: 'Total Fee', value: '105,377 EUR' },
            { label: 'Gross Margin', value: '83%' },
            { label: 'Core Team Net Revenue Per Hour', value: '95 EUR' },
            { label: 'Total Hours', value: '576', info: 'Includes all scheduled hours on the engagement' }
          ]
        }
      };
    }
    return {
      title: title,
      code: code,
      priority: !!task.isPriority,
      phase: phase,
      start: startStamp,
      end: endStamp,
      startLocal: (range && range.startLocal) || '2026-06-01T08:00',
      endLocal: (range && range.endLocal) || '2026-06-05T17:00',
      locked: columnId === 'done',
      person: person,
      hours: parts.h,
      minutes: parts.m,
      util: util,
      requirements: [
        { icon: 'fa-solid fa-graduation-cap', label: 'A2' },
        { icon: 'fa-solid fa-building', label: phase },
        { icon: 'fa-solid fa-map-location-dot', label: 'Berlin' }
      ],
      traits: traits.length
        ? traits
        : ['Completion', 'Fieldwork', 'Client facing'],
      trait: { name: (traits[0] || 'Completion'), primary: true },
      bookingState: columnId === 'blocked' ? 'On Hold' : columnId === 'done' ? 'Complete' : 'Definite',
      engagement: {
        code: code,
        title: title,
        people: [personLabel, '(SM) Lynnea Ackenhead'],
        priorityNote: task.isPriority ? 'High priority engagement' : '3. Fees greater than £100k'
      },
      economics: {
        summary: 'Recovery Rate 193%, Margin 83%',
        rows: [
          { label: 'Recovery Rate', value: '193%' },
          { label: 'Total Fee', value: '105,377 EUR' },
          { label: 'Gross Margin', value: '83%' },
          { label: 'Core Team Net Revenue Per Hour', value: '95 EUR' },
          { label: 'Total Hours', value: String(Math.max(40, Math.round(hours * 12))), info: 'Includes all scheduled hours on the engagement' }
        ]
      }
    };
  }

  function ganttTraitBadgeHtml(name, toneIndex) {
    return '<span class="Drawer-phaseBadge Drawer-phaseBadge--trait-' + (toneIndex % 4) + '">' +
      '<span class="Drawer-phaseBadge-swatch" aria-hidden="true"></span>' +
      escapeHtml(name) +
    '</span>';
  }

  /** Primary + wrap chips — shared by Kanban + Gantt Booking types sections */
  function bookingTypesLayoutHtml(taskOrNames) {
    var traitNames = Array.isArray(taskOrNames)
      ? taskOrNames.slice()
      : allTaxLabels(taskOrNames);
    if (!traitNames.length) traitNames = ['General'];
    var primaryName = traitNames[0];
    var otherTraits = traitNames.slice(1);
    return (
      '<div class="Panel-traitLayout">' +
        '<div class="Panel-card">' +
          '<div class="Panel-traitPrimary">' +
            '<span class="Panel-traitFieldLabel">Primary</span>' +
            ganttTraitBadgeHtml(primaryName, 0) +
          '</div>' +
        '</div>' +
        (otherTraits.length
          ? '<div class="Panel-card"><div class="Panel-traitWrap">' +
              otherTraits.map(function (t, i) { return ganttTraitBadgeHtml(t, i + 1); }).join('') +
            '</div></div>'
          : '') +
      '</div>'
    );
  }

  /** Gantt Booking State — Figma Pill (leading lock, no chevron / clear) */
  function ganttBookingStateHtml(model) {
    var state = (model && model.bookingState) || 'Definite';
    return (
      '<span class="Panel-bookingStatePill" role="status" aria-label="Booking state: ' + escapeHtml(state) + '">' +
        '<span class="Panel-bookingStatePill-icon" aria-hidden="true"></span>' +
        '<span class="Panel-bookingStatePill-label">' + escapeHtml(state) + '</span>' +
      '</span>'
    );
  }

  function ganttSectionHtml(key, titleHtml, bodyHtml, buttonsHtml) {
    var open = !!ganttSectionOpen[key];
    /* Traits body already contains cards; other sections use Panel-card */
    var bodyWrap = key === 'traits'
      ? bodyHtml
      : '<div class="Panel-card">' + bodyHtml + '</div>';
    return '<section class="Panel-section' + (open ? ' is-open' : '') + '" data-gantt-section="' + key + '">' +
      '<div class="Panel-sectionHeadWrap">' +
        '<button type="button" class="Panel-sectionHead" data-gantt-toggle="' + key + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
          '<span class="Panel-sectionLabel">' +
            '<span class="Panel-chev" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>' +
            '<span class="Panel-sectionText">' + titleHtml + '</span>' +
          '</span>' +
        '</button>' +
        (buttonsHtml ? '<div class="Panel-sectionBtns">' + buttonsHtml + '</div>' : '') +
      '</div>' +
      '<div class="Panel-sectionBody"' + (open ? '' : ' hidden') + '>' +
        bodyWrap +
      '</div>' +
      '</section>';
  }

  /** Booking Details — always open, not collapsible (match Kanban + Callum schedule card) */
  function ganttDetailsSectionHtml(bodyHtml) {
    return '<section class="Panel-section is-open Panel-section--static" data-gantt-section="details">' +
      '<div class="Panel-sectionHeadWrap">' +
        '<div class="Panel-sectionHead Panel-sectionHead--static" role="heading" aria-level="3">' +
          '<span class="Panel-sectionLabel">' +
            '<span class="Panel-sectionTextStatic"><b>Schedule</b></span>' +
          '</span>' +
        '</div>' +
      '</div>' +
      '<div class="Panel-sectionBody">' +
        '<div class="Panel-scheduleCard">' + bodyHtml + '</div>' +
      '</div>' +
    '</section>';
  }

  function renderGanttSidebar(task, columnId) {
    var model = ganttModelFromStory(task, columnId);
    var header = document.getElementById('ganttHeader');
    var body = document.getElementById('ganttBody');
    if (!header || !body) return;

    var reqRows = model.requirements.map(function (r) {
      return '<div class="Panel-listRow"><i class="' + r.icon + '" aria-hidden="true"></i><span>' + escapeHtml(r.label) + '</span></div>';
    }).join('');

    var peopleRows = model.engagement.people.map(function (p) {
      return '<div class="Panel-listRow"><i class="fa-solid fa-user" aria-hidden="true"></i>' +
        '<button type="button" class="Panel-linkBtn" data-panel-action="Open person">' + escapeHtml(p) + '</button></div>';
    }).join('');

    var econRows = model.economics.rows.map(function (r) {
      return '<div class="Panel-econRow"><span class="' + (r.info ? 'info' : '') + '">' + escapeHtml(r.label) +
        (r.info ? ' <i class="fa-solid fa-circle-info" title="' + escapeHtml(r.info) + '" aria-label="' + escapeHtml(r.info) + '"></i>' : '') +
        '</span><strong>' + escapeHtml(r.value) + '</strong></div>';
    }).join('');

    var traitLayout = bookingTypesLayoutHtml(model.traits || [model.trait.name]);

    var detailsBody =
      '<div class="Panel-fields">' +
        '<div class="Panel-field">' +
          phaseLeadIconHtml('lead') +
          '<div class="Panel-fieldBody">' + ganttPhaseFieldHtml(model.phase) + '</div></div>' +
        '<div class="Panel-field Panel-field--schedule">' +
          scheduleLeadIconHtml('lead') +
          '<div class="Panel-fieldBody">' +
            '<button type="button" class="Panel-input" data-gantt-bound="start" data-local="' + escapeHtml(model.startLocal || '') +
              '" aria-label="Start" aria-haspopup="dialog" aria-expanded="false"' + (model.locked ? ' disabled' : '') + '>' +
              escapeHtml(model.start) + '</button>' +
            '<button type="button" class="Panel-lock' + (model.locked ? ' is-locked' : '') + '" data-gantt-lock aria-pressed="' + (model.locked ? 'true' : 'false') + '" title="' + (model.locked ? 'Unlock dates' : 'Lock dates') + '">' +
              scheduleLockIconHtml(!!model.locked) + '</button>' +
            '<button type="button" class="Panel-input" data-gantt-bound="end" data-local="' + escapeHtml(model.endLocal || '') +
              '" aria-label="End" aria-haspopup="dialog" aria-expanded="false"' + (model.locked ? ' disabled' : '') + '>' +
              escapeHtml(model.end) + '</button>' +
          '</div></div>' +
        '<div class="Panel-field">' +
          effortLeadIconHtml('lead') +
          '<div class="Panel-fieldBody Panel-fieldBody--effort">' +
            effortInputHtml(model.hours, 'h', 'gantt-h') +
            effortInputHtml(model.minutes, 'm', 'gantt-m') +
          '</div></div>' +
        '<div class="Panel-field Panel-effortRow">' +
          resourceLeadIconHtml('lead') +
          '<div class="Panel-fieldBody">' +
            ganttPersonFieldHtml(model.person) +
          '</div></div>' +
      '</div>' +
      '<div class="Panel-actionsBlock">' +
        '<div class="Panel-actions">' +
          panelBtnHtml('fa-solid fa-up-down-left-right', { cls: 'PanelBtn--caret', label: 'Move', action: 'Move', caret: true, menu: 'move' }) +
          panelBtnHtml('fa-solid fa-down-left-and-up-right-to-center', { label: 'Compress / expand', action: 'Compress / expand' }) +
          '<div class="Panel-split">' +
            panelBtnHtml('fa-regular fa-calendar-plus', { label: 'Reschedule', action: 'Reschedule' }) +
            panelBtnHtml('fa-solid fa-caret-down', { label: 'Reschedule options', action: 'Reschedule options', menu: 'reschedule' }) +
          '</div>' +
        '</div>' +
      '</div>';

    header.innerHTML =
      '<div class="Panel-headTop">' +
        '<div class="Panel-headMain">' +
          '<div class="Panel-titleBlock">' +
            '<p class="Panel-title">' + escapeHtml(model.title) + '</p>' +
            '<div class="Panel-meta">' +
              (model.priority
                ? '<span class="Panel-priority" role="img" aria-label="High priority" title="High priority">' +
                    '<img src="' + PRIORITY_CHEVRONS_URI + '" width="12" height="12" alt="" aria-hidden="true">' +
                  '</span>'
                : '') +
              '<button type="button" class="Panel-code" data-panel-action="Open engagement">' + escapeHtml(model.code) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        panelBtnHtml('fa-solid fa-xmark', { cls: 'PanelBtn--close', label: 'Close', action: 'Close' }) +
      '</div>' +
      '<div class="Panel-toolbar">' +
        '<div class="Panel-tools">' +
          ganttStatusBadgeHtml(columnId) +
          panelBtnHtml('fa-regular fa-clone', { label: 'Clone booking', action: 'Clone booking' }) +
          panelBtnHtml('fa-regular fa-trash-can', { label: 'Delete booking', action: 'Delete booking' }) +
          panelBtnHtml('fa-solid fa-crosshairs', { label: 'Jump to booking', action: 'Jump to booking' }) +
          panelBtnHtml('fa-solid fa-scissors', { cls: 'PanelBtn--caret', label: 'Split booking', action: 'Split booking', caret: true, menu: 'split' }) +
          panelBtnHtml('fa-solid fa-clock-rotate-left', { label: 'Audit history', action: 'Audit history' }) +
          panelBtnHtml('fa-solid fa-retweet', { label: 'Swap / reassign', action: 'Swap / reassign' }) +
        '</div>' +
      '</div>';

    body.innerHTML =
      ganttDetailsSectionHtml(detailsBody) +
      ganttSectionHtml(
        'requirements',
        '<b>Resource Requirements</b>',
        '<div class="Panel-list">' + reqRows + '</div>',
        panelBtnHtml('fa-solid fa-filter', { label: 'Filter requirements', action: 'Filter requirements' })
      ) +
      ganttSectionHtml(
        'traits',
        '<b>Booking types</b>',
        traitLayout,
        panelBtnHtml('fa-solid fa-pencil', { label: 'Edit traits', action: 'Edit traits' })
      ) +
      ganttSectionHtml(
        'bookingState',
        '<b>Booking State</b>',
        ganttBookingStateHtml(model),
        ''
      ) +
      ganttSectionHtml(
        'engagement',
        '<b>Engagement</b> <span class="link">' + escapeHtml(model.engagement.code) + '</span>',
        '<div class="Panel-list">' +
          '<div class="Panel-listRow"><span>' + escapeHtml(model.engagement.title) + '</span></div>' +
          peopleRows +
          '<div class="Panel-listRow"><span class="Panel-priority" aria-hidden="true"><img src="' + PRIORITY_CHEVRONS_URI + '" width="12" height="12" alt=""></span><span>' + escapeHtml(model.engagement.priorityNote) + '</span></div>' +
        '</div>',
        panelBtnHtml('fa-regular fa-calendar-plus', { label: 'Add booking', action: 'Add booking' }) +
        panelBtnHtml('fa-solid fa-right-left', { label: 'Swap engagement', action: 'Swap engagement' }) +
        panelBtnHtml('fa-solid fa-filter', { label: 'Filter engagement', action: 'Filter engagement' })
      ) +
      ganttSectionHtml(
        'economics',
        '<b>Economics</b> <span class="muted">(' + escapeHtml(model.economics.summary) + ')</span>',
        '<div class="Panel-econ">' + econRows + '</div>',
        ''
      );

    bindGanttSidebar();
    bindDrawerOverlayScrollbar();
    if (body && header) {
      function syncGanttHeaderScroll() {
        header.classList.toggle('is-scrolled', body.scrollTop > 2);
      }
      body.removeEventListener('scroll', body._ganttScrollSync);
      body._ganttScrollSync = syncGanttHeaderScroll;
      body.addEventListener('scroll', syncGanttHeaderScroll, { passive: true });
      syncGanttHeaderScroll();
    }
    requestAnimationFrame(function () {
      syncDrawerOverlayScrollbar();
      var traitRow = header.querySelector('[data-drawer-traits]');
      if (traitRow) layoutCardTraits(traitRow);
    });
  }

  function bindGanttSidebar() {
    var panel = document.getElementById('ganttPanel');
    if (!panel) return;
    closePanelMenus();

    panel.querySelectorAll('[data-gantt-toggle]').forEach(function (btn) {
      btn.onclick = function () {
        var key = btn.getAttribute('data-gantt-toggle');
        ganttSectionOpen[key] = !ganttSectionOpen[key];
        renderGanttSidebar(activeTask, activeColumnId);
      };
    });

    panel.querySelectorAll('[data-panel-action]').forEach(function (btn) {
      if (btn.getAttribute('data-panel-menu')) return;
      btn.onclick = function () {
        var action = btn.getAttribute('data-panel-action');
        if (action === 'Close') {
          showGalleryToast('Close — preview only in Stories');
          return;
        }
        showGalleryToast(action);
      };
    });

    panel.querySelectorAll('[data-panel-menu]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var kind = btn.getAttribute('data-panel-menu');
        var menus = {
          split: [
            { label: 'Split at cursor' },
            { label: 'Split by day' },
            { label: 'Split by week' }
          ],
          move: [
            { label: 'Move by day' },
            { label: 'Move by week' },
            { label: 'Move to person…' }
          ],
          reschedule: [
            { label: 'Push to next week' },
            { label: 'Pull earlier' },
            { label: 'Fit to availability' }
          ]
        };
        openPanelMenu(btn, menus[kind] || [{ label: btn.getAttribute('data-panel-action') || 'Action' }]);
      };
    });

    var lockBtn = panel.querySelector('[data-gantt-lock]');
    var startEl = panel.querySelector('[data-gantt-bound="start"]');
    var endEl = panel.querySelector('[data-gantt-bound="end"]');

    function syncGanttSchedule() {
      var startLocal = startEl && startEl.getAttribute('data-local');
      var endLocal = endEl && endEl.getAttribute('data-local');
      if (startLocal && endLocal && endLocal < startLocal && endEl) {
        endEl.setAttribute('data-local', startLocal);
        endEl.textContent = formatDatetimeLocalLabel(startLocal);
        endLocal = startLocal;
      }
      if (activeTask && startLocal && endLocal) {
        applyScheduleToTask(activeTask, WEEK_ISO, startLocal, endLocal);
      }
    }

    function bindGanttDateField(el) {
      if (!el) return;
      el.setAttribute('aria-expanded', 'false');
      el.onclick = function (e) {
        e.stopPropagation();
        if (el.disabled) return;
        if (el.classList.contains('is-open')) {
          closeDtPick();
          return;
        }
        openDtPick(el, syncGanttSchedule);
      };
      el.onkeydown = function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          el.click();
        } else if (e.key === 'Escape') {
          closeDtPick();
        }
      };
    }

    if (lockBtn) {
      lockBtn.onclick = function () {
        var locked = lockBtn.getAttribute('aria-pressed') === 'true';
        locked = !locked;
        lockBtn.setAttribute('aria-pressed', locked ? 'true' : 'false');
        lockBtn.classList.toggle('is-locked', locked);
        lockBtn.title = locked ? 'Unlock dates' : 'Lock dates';
        lockBtn.innerHTML = scheduleLockIconHtml(locked);
        [startEl, endEl].forEach(function (inp) {
          if (!inp) return;
          inp.disabled = locked;
        });
        if (locked) closeDtPick();
        showGalleryToast(locked ? 'Dates locked' : 'Dates unlocked');
      };
    }

    bindGanttDateField(startEl);
    bindGanttDateField(endEl);

    var phaseBtn = panel.querySelector('[data-gantt-phase]');
    var phaseClear = panel.querySelector('[data-gantt-phase-clear]');
    if (phaseBtn) {
      phaseBtn.onclick = function (e) {
        e.stopPropagation();
        phaseBtn.setAttribute('aria-expanded', 'true');
        openPanelMenu(phaseBtn, ['Preparation', 'First Review', 'Second Review'].map(function (p) {
          return {
            label: p,
            onClick: function () {
              if (activeTask) activeTask.workPhase = p;
              var value = phaseBtn.querySelector('.Panel-phaseInput-value');
              if (value) value.innerHTML = phaseBadgeHtml(p);
              phaseBtn.setAttribute('aria-expanded', 'false');
              showGalleryToast('Phase: ' + p);
            }
          };
        }));
      };
    }
    if (phaseClear && phaseBtn) {
      phaseClear.onclick = function (e) {
        e.stopPropagation();
        closePanelMenus();
        if (activeTask) activeTask.workPhase = '';
        var value = phaseBtn.querySelector('.Panel-phaseInput-value');
        if (value) value.innerHTML = '<span class="Panel-phaseInput-placeholder">No phase</span>';
        phaseBtn.setAttribute('aria-expanded', 'false');
        showGalleryToast('Phase cleared');
      };
    }

    panel.querySelectorAll('.Panel-effort > .val').forEach(function (inp) {
      inp.onchange = function () {
        showGalleryToast('Updated ' + (inp.getAttribute('aria-label') || 'effort'));
      };
    });
  }

  function applySidebarModeChrome() {
    document.querySelectorAll('[data-sidebar-mode]').forEach(function (btn) {
      var on = btn.getAttribute('data-sidebar-mode') === sidebarMode;
      btn.classList.toggle('is-active', on);
    });
    var kanban = document.getElementById('taskDrawer');
    var gantt = document.getElementById('ganttPanel');
    var hint = document.getElementById('modeHint');
    if (kanban) kanban.hidden = sidebarMode !== 'kanban';
    if (gantt) gantt.hidden = sidebarMode !== 'gantt';
    if (hint) {
      hint.textContent = sidebarMode === 'gantt'
        ? 'Same story, Gantt booking sidebar. Compare chrome, actions, and section density with Kanban.'
        : 'Same story, Kanban practitioner sidebar. Switch to compare with Gantt booking chrome.';
    }
  }

  function setSidebarMode(mode) {
    sidebarMode = mode === 'gantt' ? 'gantt' : 'kanban';
    applySidebarModeChrome();
    if (typeof flat !== 'undefined' && flat && flat.length) showActive();
  }

  /** Done Preparation rail — three quiet completed weeks */
  function bookingsPrepDone() {
    return [
      booking(-3, 2, true, SB),
      booking(-2, 2, true, DL),
      booking(-1, 2, true, SC)
    ];
  }
  function bookingsFrDone() {
    return [
      booking(-2, 3, true, JL),
      booking(-1, 3, true, YOU)
    ];
  }
  function phaseBookingsMap(prep, fr, sr) {
    return { 0: prep || [], 1: fr || [], 2: sr || [] };
  }

  function baseTask(overrides) {
    return Object.assign({
      id: 'sc',
      company: 'Smith Manufacturing Inc.',
      engagementType: '1120 - Corporate Return',
      jobCode: 'SMI-1120-01',
      workPhase: 'Preparation',
      deadline: 'Jul 15',
      estimatedHours: 8.5,
      isReady: true,
      taxTypes: ['1120 Corporate', 'Planning', 'Single Audit'],
      bookings: [booking(-2, 2, true, SB), booking(0, 4, false, YOU)]
    }, overrides || {});
  }

  var GROUPS = [
    {
      name: 'Gantt reference',
      items: [
        {
          id: 'GANT', title: 'Gantt booking sidebar', blurb: 'Exact Gantt chrome from product (Antelope Corps). Switch to Kanban on the same story to compare.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 'gantt-ref',
            ganttReference: true,
            company: 'Antelope Corps',
            engagementType: 'Review - Antelope Corps 2018',
            jobCode: 'Ant-1979',
            isPriority: true,
            estimatedHours: 42,
            workPhase: 'Preparation',
            phaseBookings: phaseBookingsMap(
              [
                booking(-4, 6, true, SB),
                booking(-3, 8, true, DL),
                booking(-2, 8, true, SC),
                booking(-1, 6, true, JL),
                booking(0, 42, false, YOU, { inProgress: true }),
                booking(1, 8, false, YOU),
                booking(2, 4, false, null)
              ],
              [
                booking(3, 4, false, null),
                booking(4, 4, false, null)
              ],
              [
                booking(5, 4, false, null),
                booking(6, 3, false, null)
              ]
            )
          })
        }
      ]
    },
    {
      name: 'Status',
      items: [
        {
          id: 'S01', title: 'Ready to start', blurb: 'Prep open: done weeks + this week To Do. Later phases collapsed empty.',
          columnId: 'to-do', phasesOpen: [0], menuOpen: false,
          task: baseTask({
            id: 's01', isReady: true,
            phaseBookings: phaseBookingsMap(
              [booking(-2, 2, true, SB), booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'S01b', title: 'Working this week', blurb: 'Prep open: Done weeks, bold This Week (yours), then upcoming To Do.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 's01b',
            phaseBookings: phaseBookingsMap(
              [
                booking(-3, 2, true, SB),
                booking(-2, 2, true, DL),
                booking(-1, 2, true, SC),
                booking(0, 4, false, YOU, { inProgress: true }),
                booking(1, 3, false, YOU),
                booking(2, 2, false, null)
              ],
              [],
              []
            )
          })
        },
        {
          id: 'S01c', title: 'Two bookings at once', blurb: 'Prep open: your In Progress + someone else’s quiet This Week.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 's01c',
            phaseBookings: phaseBookingsMap(
              [
                booking(-2, 2, true, SB),
                booking(0, 3, false, SB, { inProgress: true }),
                booking(0, 4, false, YOU, { inProgress: true }),
                booking(1, 2, false, null)
              ],
              [],
              []
            )
          })
        },
        {
          id: 'S01d', title: 'Booking rail — all statuses', blurb: 'Prep open: Done, Reverted, Due Soon, In Progress, Overdue, To Do.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 's01d',
            phaseBookings: phaseBookingsMap(
              [
                booking(-5, 2, true, SB),
                booking(-4, 2, false, DL, { forceRail: 'current', forceLabel: 'Reverted' }),
                booking(-3, 2, false, SC, { forceRail: 'current', forceLabel: 'Due Soon' }),
                booking(-2, 3, false, YOU, { inProgress: true }),
                booking(-1, 4, false, YOU, { forceRail: 'overdue', forceLabel: 'Overdue' }),
                booking(1, 2, false, null)
              ],
              [],
              []
            )
          })
        },
        {
          id: 'S04', title: 'Waiting in the pool', blurb: 'Prep open empty — no owner, no bookings yet.',
          columnId: 'to-do', phasesOpen: [0],
          task: baseTask({
            id: 's04', deadline: null, assignedTo: null, estimatedHours: 6, taxTypes: ['1120 Corporate'],
            bookings: [],
            phaseBookings: phaseBookingsMap([], [], [])
          })
        },
        {
          id: 'S03', title: 'Finished', blurb: 'All phases done; Second Review open with completed booking.',
          columnId: 'done', phasesOpen: [2],
          task: baseTask({
            id: 's03', workPhase: 'Second Review', timeSpent: 8.5, estimatedHours: 8.5,
            phaseHistory: { preparation: 'done', firstReview: 'done', secondReview: 'done' },
            phaseBookings: phaseBookingsMap(
              bookingsPrepDone(),
              bookingsFrDone(),
              [booking(0, 2.5, true, YOU)]
            )
          })
        },
        {
          id: 'S11', title: 'Finished — can reopen', blurb: 'Done engagement; Second Review open. Status menu can reopen.',
          columnId: 'done', phasesOpen: [2], menuOpen: true,
          task: baseTask({
            id: 's11', workPhase: 'Second Review', timeSpent: 4, estimatedHours: 8.5,
            phaseHistory: { preparation: 'done', firstReview: 'done', secondReview: 'done' },
            phaseBookings: phaseBookingsMap(
              bookingsPrepDone(),
              bookingsFrDone(),
              [booking(0, 2.5, true, YOU, { effortLogged: 4 })]
            )
          })
        }
      ]
    },
    {
      name: 'On hold and send-back',
      items: [
        {
          id: 'S07', title: 'Stuck — waiting on client', blurb: 'Prep open: this week shows On Hold on the rail.',
          columnId: 'blocked', phasesOpen: [0],
          task: baseTask({
            id: 's07',
            blockingReason: { category: 'Waiting on client', details: 'K-1 package outstanding' },
            expectedEndDate: '2026-06-22',
            phaseBookings: phaseBookingsMap(
              [booking(-2, 2, true, SB), booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'S10b', title: 'Stuck — ready to resume', blurb: 'Prep open On Hold; status menu can Resume.',
          columnId: 'blocked', phasesOpen: [0], menuOpen: true,
          task: baseTask({
            id: 's10b',
            blockingReason: { category: 'Internal capacity', details: 'Unblock week of Jun 15' },
            expectedEndDate: '2026-06-15',
            phaseBookings: phaseBookingsMap(
              [booking(-1, 2, true, DL), booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'S12', title: 'Sent back — waiting', blurb: 'Prep collapsed (done). FR open with Pending this week.',
          columnId: 'blocked', phasesOpen: [1],
          task: baseTask({
            id: 's12', workPhase: 'First Review', previousPhaseName: 'Preparation',
            returnedReason: 'Missing support for Schedule M-2',
            phaseHistory: { preparation: 'done' },
            phaseBookings: phaseBookingsMap(
              bookingsPrepDone(),
              [booking(0, 3, false, YOU)],
              []
            )
          })
        },
        {
          id: 'S12b', title: 'Sent back — you’re fixing it', blurb: 'Prep open again: Reverted tip + In Progress this week.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 's12b', workPhase: 'Preparation',
            returnedReason: 'Sent back from First Review — missing docs',
            previousPhaseName: null,
            phaseBookings: phaseBookingsMap(
              [
                booking(-2, 2, true, SB),
                booking(-1, 2, false, DL, { forceRail: 'current', forceLabel: 'Reverted' }),
                booking(0, 4, false, YOU, { inProgress: true })
              ],
              [],
              []
            )
          })
        },
        {
          id: 'S12c', title: 'Can send back to prep', blurb: 'Prep collapsed done; FR open In Progress. Menu can revert.',
          columnId: 'in-progress', phasesOpen: [1], menuOpen: true,
          task: baseTask({
            id: 's12c', workPhase: 'First Review', previousPhaseName: 'Preparation',
            phaseHistory: { preparation: 'done' },
            phaseBookings: phaseBookingsMap(
              bookingsPrepDone(),
              [booking(0, 3, false, YOU, { inProgress: true })],
              []
            )
          })
        }
      ]
    },
    {
      name: 'Ready or not',
      items: [
        {
          id: 'RDY', title: 'Ready to pick up', blurb: 'Prep open: booked this week, Ready badge in header status row.',
          columnId: 'to-do', phasesOpen: [0],
          task: baseTask({
            id: 'rdy', isReady: true,
            phaseBookings: phaseBookingsMap(
              [booking(-1, 2, true, SB), booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'NRDY', title: 'Not ready yet', blurb: 'Prep open with this week To Do; Not Ready header badge + warn banner.',
          columnId: 'to-do', phasesOpen: [0],
          task: baseTask({
            id: 'nrdy', isReady: false, clientInfoReceived: false, workPhase: 'Preparation',
            phaseBookings: phaseBookingsMap(
              [booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'PREV', title: 'Review before prep is done', blurb: 'Prep + FR both open: prep still To Do, FR In Progress.',
          columnId: 'in-progress', phasesOpen: [0, 1],
          task: baseTask({
            id: 'prev', workPhase: 'First Review', isReady: false, phaseHistory: {},
            phaseBookings: phaseBookingsMap(
              [booking(-1, 2, false, SB), booking(0, 2, false, null)],
              [booking(0, 3.5, false, YOU, { inProgress: true })],
              []
            )
          })
        },
        {
          id: 'OVRD', title: 'Past the due date', blurb: 'Prep open: this week Overdue on the rail + banner.',
          columnId: 'to-do', phasesOpen: [0],
          task: baseTask({
            id: 'ovrd', status: 'overdue', deadline: 'May 30', isReady: true,
            phaseBookings: phaseBookingsMap(
              [booking(-2, 2, true, SB), booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'SOON', title: 'Due soon (not shipping)', blurb: 'Prep open with Due Soon rail (exploratory only).',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 'soon', status: 'due-soon', deadline: 'Jun 8',
            phaseBookings: phaseBookingsMap(
              [
                booking(-1, 2, true, SB),
                booking(0, 4, false, YOU, { forceRail: 'current', forceLabel: 'Due Soon' })
              ],
              [],
              []
            )
          })
        },
        {
          id: 'PRI', title: 'High priority', blurb: 'Prep open In Progress + Priority Indicator in header.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 'pri', isPriority: true,
            phaseBookings: phaseBookingsMap(
              [booking(-1, 2, true, SB), booking(0, 4, false, YOU, { inProgress: true })],
              [],
              []
            )
          })
        }
      ]
    },
    {
      name: 'Phases and milestones',
      items: [
        {
          id: 'PH-PREP', title: 'On Preparation', blurb: 'Only Prep expanded (In Progress). FR/SR collapsed empty.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 'ph-prep', workPhase: 'Preparation',
            phaseBookings: phaseBookingsMap(
              [booking(-2, 2, true, SB), booking(-1, 2, true, DL), booking(0, 4, false, YOU, { inProgress: true })],
              [],
              []
            )
          })
        },
        {
          id: 'PH-FR', title: 'On First Review', blurb: 'Prep collapsed (done). FR open In Progress.',
          columnId: 'in-progress', phasesOpen: [1],
          task: baseTask({
            id: 'ph-fr', workPhase: 'First Review',
            phaseHistory: { preparation: 'done' },
            phaseBookings: phaseBookingsMap(
              bookingsPrepDone(),
              [booking(0, 3, false, YOU, { inProgress: true })],
              []
            )
          })
        },
        {
          id: 'PH-SR', title: 'On Second Review', blurb: 'Prep + FR collapsed done. SR open In Progress.',
          columnId: 'in-progress', phasesOpen: [2],
          task: baseTask({
            id: 'ph-sr', workPhase: 'Second Review',
            phaseHistory: { preparation: 'done', firstReview: 'done' },
            phaseBookings: phaseBookingsMap(
              bookingsPrepDone(),
              bookingsFrDone(),
              [booking(0, 2.5, false, YOU, { inProgress: true })]
            )
          })
        },
        {
          id: 'PH-EMPTY', title: 'No bookings in this step', blurb: 'FR open empty; Prep collapsed with done weeks.',
          columnId: 'in-progress', phasesOpen: [1],
          task: baseTask({
            id: 'ph-empty', workPhase: 'First Review',
            phaseHistory: { preparation: 'done' },
            forceEmptyPhase: 1,
            bookings: [],
            phaseBookings: phaseBookingsMap(bookingsPrepDone(), [], [])
          })
        },
        {
          id: 'JOB', title: 'Engagement only', blurb: 'No Milestones — Bookings list by week (no phase grouping).',
          columnId: 'to-do',
          task: baseTask({
            id: 'job', cardType: 'job', workPhase: null, deadline: 'Jul 15',
            taxTypes: ['Engagement'], estimatedHours: 6,
            bookings: [booking(0, 4, false, null), booking(1, 3, false, null), booking(2, 2, false, null)]
          })
        }
      ]
    },
    {
      name: 'Tags and hours',
      items: [
        {
          id: 'TRAIT', title: 'Too many tags', blurb: 'Prep open with simple To Do booking; +N traits in header.',
          columnId: 'to-do', phasesOpen: [0],
          task: baseTask({
            id: 'trait',
            taxTypes: ['Planning', 'Single Audit', 'Yellow Book', 'A&A Community - Not for Profit', 'Ecological', 'Agricultural'],
            phaseBookings: phaseBookingsMap(
              [booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'EFF', title: 'Hours from this week', blurb: 'Prep open In Progress; effort h/m fields editable in Details.',
          columnId: 'in-progress', phasesOpen: [0],
          task: baseTask({
            id: 'eff', estimatedHours: 8.5,
            phaseBookings: phaseBookingsMap(
              [booking(-1, 2, true, SB), booking(0, 2.5, false, YOU, { inProgress: true })],
              [],
              []
            )
          })
        },
        {
          id: 'SCH-RO', title: 'Can’t edit start/end', blurb: 'Done column: start/end + effort fields shown disabled.',
          columnId: 'done', phasesOpen: [2],
          task: baseTask({
            id: 'sch-ro', workPhase: 'Second Review', timeSpent: 6, estimatedHours: 6,
            phaseHistory: { preparation: 'done', firstReview: 'done', secondReview: 'done' },
            phaseBookings: phaseBookingsMap(
              bookingsPrepDone(),
              bookingsFrDone(),
              [booking(0, 6, true, YOU)]
            )
          })
        },
        {
          id: 'S05', title: 'Put off until next week', blurb: 'Prep open To Do; status menu can defer.',
          columnId: 'to-do', phasesOpen: [0], menuOpen: true,
          task: baseTask({
            id: 's05',
            phaseBookings: phaseBookingsMap(
              [booking(-1, 2, true, SB), booking(0, 4, false, YOU)],
              [],
              []
            )
          })
        },
        {
          id: 'S06', title: 'In progress — more moves', blurb: 'Prep open In Progress; status menu for Hold / Done / To Do.',
          columnId: 'in-progress', phasesOpen: [0], menuOpen: true,
          task: baseTask({
            id: 's06',
            phaseBookings: phaseBookingsMap(
              [booking(-1, 2, true, SB), booking(0, 4, false, YOU, { inProgress: true })],
              [],
              []
            )
          })
        }
      ]
    }
  ];

  var flat = [];
  GROUPS.forEach(function (g) {
    g.items.forEach(function (item) {
      flat.push(Object.assign({ group: g.name }, item));
    });
  });

  var qs = new URLSearchParams(location.search);
  var isEmbed = qs.get('embed') === '1' || document.documentElement.classList.contains('is-embed');
  if (isEmbed) document.documentElement.classList.add('is-embed');

  var activeId = qs.get('id') || (location.hash || '').replace(/^#/, '') || flat[0].id;
  if (activeId === 'dev-handoff' || activeId === 'handoff') activeId = flat[0].id;

  function renderNav() {
    var nav = document.getElementById('galleryNav');
    var html = '<h1>Sidebar stories</h1><p class="lede">Click a story on the left. Use <strong>Kanban sidebar</strong> / <strong>Gantt sidebar</strong> in the stage to compare surfaces. Preview only — menus don’t change a real board.</p>';
    GROUPS.forEach(function (g) {
      html += '<div class="Gallery-group"><h2>' + escapeHtml(g.name) + '</h2>';
      g.items.forEach(function (item) {
        html += '<button type="button" class="Gallery-item' + (item.id === activeId ? ' is-active' : '') + '" data-id="' + item.id + '">' +
          '<span class="id">' + escapeHtml(item.id) + '</span>' +
          '<span class="title">' + escapeHtml(item.title) + '</span>' +
          '<span class="blurb">' + escapeHtml(item.blurb) + '</span></button>';
      });
      html += '</div>';
    });
    nav.innerHTML = html;
    nav.querySelectorAll('.Gallery-item').forEach(function (btn) {
      btn.onclick = function () {
        activeId = btn.getAttribute('data-id');
        history.replaceState(null, '', '#' + activeId);
        if (activeId === 'GANT' && sidebarMode !== 'gantt') {
          sidebarMode = 'gantt';
          applySidebarModeChrome();
        }
        renderNav();
        showActive();
      };
    });
  }

  function showActive() {
    var item = flat.find(function (x) { return x.id === activeId; }) || flat[0];
    activeItem = item;
    activeTask = JSON.parse(JSON.stringify(item.task));
    activeColumnId = item.columnId;
    if (sidebarMode === 'gantt') {
      renderGanttSidebar(activeTask, activeColumnId);
    } else {
      renderSidebar(activeTask, activeColumnId, {
        menuOpen: !!item.menuOpen,
        showOverflowTip: item.id === 'TRAIT',
        phasesOpen: item.phasesOpen
      });
    }
  }

  function setGalleryTab(tab) {
    document.querySelectorAll('[data-gallery-tab]').forEach(function (btn) {
      var on = btn.getAttribute('data-gallery-tab') === tab;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-gallery-panel]').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-gallery-panel') !== tab;
    });
  }

  document.querySelectorAll('[data-gallery-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setGalleryTab(btn.getAttribute('data-gallery-tab'));
    });
  });

  document.querySelectorAll('[data-sidebar-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setSidebarMode(btn.getAttribute('data-sidebar-mode'));
    });
  });

  document.addEventListener('click', function () {
    closePanelMenus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closePanelMenus();
    }
  });

  if (!isEmbed && (location.hash === '#dev-handoff' || location.hash === '#handoff')) {
    setGalleryTab('handoff');
  }
  var modeParam = (qs.get('mode') || qs.get('sidebar') || '').toLowerCase();
  if (modeParam === 'gantt' || modeParam === 'kanban') {
    sidebarMode = modeParam;
  } else if (/[?&#]sidebar=gantt\b/i.test(location.href) || /^#gantt\b/i.test(location.hash) || activeId === 'GANT') {
    sidebarMode = 'gantt';
  }
  applySidebarModeChrome();

  document.addEventListener('click', function (event) {
    if (!isEmbed) return;
    if (!event.target.closest('.Drawer-close')) return;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'kanban-sidebar-close' }, '*');
    }
  });

  function portfolioColumn(status) {
    if (status === 'on-hold' || status === 'blocked') return 'blocked';
    if (status === 'done' || status === 'in-progress' || status === 'to-do') return status;
    return 'to-do';
  }

  function applyPortfolioCard(card) {
    if (!card) return;
    var phase = card.phase || 'Preparation';
    var phaseIndex = /second/i.test(phase) ? 2 : /first/i.test(phase) ? 1 : 0;
    var columnId = portfolioColumn(card.status || (card.flag === 'hold' ? 'on-hold' : 'in-progress'));
    var assignee = card.assignee
      ? { initials: card.initials || 'EM', name: card.assignee }
      : null;
    var onHold = columnId === 'blocked';
    var bookingExtras = card.flag === 'overdue'
      ? { forceRail: 'overdue', forceLabel: 'Overdue' }
      : { inProgress: !onHold && columnId !== 'to-do' && columnId !== 'done' };
    var rows = [[], [], []];
    rows[phaseIndex] = [booking(0, Number(card.hours) || 0, columnId === 'done', assignee, bookingExtras)];
    sidebarMode = 'kanban';
    applySidebarModeChrome();
    activeColumnId = columnId;
    activeTask = baseTask({
      id: card.id || 'portfolio-card',
      company: card.client || '',
      engagementType: (card.type || 'Engagement') + ' - ' + (card.job || 'Engagement'),
      jobCode: card.code || '',
      workPhase: phase,
      deadline: card.deadline || card.due || '',
      estimatedHours: Number(card.hours) || 0,
      taxTypes: [card.type || 'Engagement'],
      isReady: card.flag !== 'awaiting',
      clientInfoReceived: card.flag === 'awaiting' ? false : true,
      status: card.flag === 'overdue' ? 'overdue' : '',
      assignedTo: assignee,
      blockingReason: onHold
        ? { category: 'Needs support', details: 'This phase is on hold' }
        : null,
      bookings: rows[phaseIndex],
      phaseBookings: { 0: rows[0], 1: rows[1], 2: rows[2] },
      phaseHistory: /second/i.test(phase)
        ? { preparation: 'complete', firstReview: 'complete' }
        : (/first/i.test(phase) && card.flag !== 'awaiting' ? { preparation: 'complete' } : {})
    });
    renderSidebar(activeTask, activeColumnId, { phasesOpen: [phaseIndex] });
  }

  window.addEventListener('message', function (event) {
    var data = event.data || {};
    if (data.type !== 'portfolios-board-card' || !data.card) return;
    applyPortfolioCard(data.card);
  });

  window.renderKanbanDrawer = applyPortfolioCard;
  if (!document.getElementById("pfSidebar")) {
    if (!isEmbed) renderNav();
    if (isEmbed && qs.get('job')) {
      applyPortfolioCard({
        id: qs.get('id') || 'portfolio-card',
        job: qs.get('job') || '',
        client: qs.get('client') || '',
        phase: qs.get('phase') || '',
        hours: Number(qs.get('hours') || 0),
        due: qs.get('due') || '',
        assignee: qs.get('assignee') || '',
        initials: qs.get('initials') || '',
        code: qs.get('code') || '',
        type: qs.get('type') || '',
        status: qs.get('status') || 'to-do'
      });
    } else {
      showActive();
    }
  }
  window.addEventListener('resize', function () {
    syncDrawerOverlayScrollbar();
  });
})();
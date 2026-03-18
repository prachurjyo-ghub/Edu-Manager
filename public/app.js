/**
 * EduManage - Application JavaScript
 * Handles interactive functionality across all pages
 */
var EduManage = EduManage || {};

(function() {
  'use strict';

  /**
   * Attendance Page — handled by firebase.js (handleAttendancePage)
   */
  EduManage.attendance = { init: function() {} };

  /**
   * Fee Collection Page — handled by firebase.js (handleFeeForm)
   */
  EduManage.fee = { init: function() {} };

  /**
   * Batch list - tabs filter toggle on mobile
   */
  EduManage.batchListTabs = {
    init: function() {
      var toggle = document.getElementById('batchListTabsFilterToggle');
      var tabs = document.getElementById('batchListTabs');
      if (toggle && tabs) {
        toggle.addEventListener('click', function() {
          tabs.classList.toggle('batch-list-tabs-open');
        });
      }
    }
  };

  /**
   * Exam list - filter toggle on mobile
   */
  EduManage.examFilters = {
    init: function() {
      var toggle = document.getElementById('examFiltersToggle');
      var filters = document.getElementById('examFilters');
      if (toggle && filters) {
        toggle.addEventListener('click', function() {
          filters.classList.toggle('exam-filters-open');
        });
      }
    }
  };

  /**
   * Exam list - expand/collapse full table on mobile
   */
  EduManage.examTableExpand = {
    init: function() {
      var wrapper = document.getElementById('examTableWrapper');
      var expandBtns = document.querySelectorAll('.exam-action-expand');
      if (!wrapper || !expandBtns.length) return;

      expandBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          wrapper.classList.toggle('exam-table-expanded');
          var isExpanded = wrapper.classList.contains('exam-table-expanded');
          var icon = btn.querySelector('.material-symbols-outlined');
          if (icon) icon.textContent = isExpanded ? 'unfold_less' : 'unfold_more';
          btn.title = isExpanded ? 'Collapse' : 'Expand full table';
          btn.setAttribute('aria-label', isExpanded ? 'Collapse' : 'Expand');
        });
      });
    }
  };

  /**
   * Teacher list - expand/collapse full table on mobile
   */
  EduManage.teacherTableExpand = {
    init: function() {
      var wrapper = document.getElementById('teacherTableWrapper');
      var expandBtns = document.querySelectorAll('.teacher-action-expand');
      if (!wrapper || !expandBtns.length) return;

      expandBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          wrapper.classList.toggle('teacher-table-expanded');
          var isExpanded = wrapper.classList.contains('teacher-table-expanded');
          var icon = btn.querySelector('.material-symbols-outlined');
          if (icon) icon.textContent = isExpanded ? 'unfold_less' : 'unfold_more';
          btn.title = isExpanded ? 'Collapse' : 'Expand full table';
          btn.setAttribute('aria-label', isExpanded ? 'Collapse' : 'Expand');
        });
      });
    }
  };

  /**
   * Student list - expand/collapse full table on mobile
   */
  EduManage.studentTableExpand = {
    init: function() {
      var wrapper = document.getElementById('studentTableWrapper');
      var expandBtns = document.querySelectorAll('.student-action-expand');
      if (!wrapper || !expandBtns.length) return;

      expandBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          wrapper.classList.toggle('student-table-expanded');
          var isExpanded = wrapper.classList.contains('student-table-expanded');
          var icon = btn.querySelector('.material-symbols-outlined');
          if (icon) icon.textContent = isExpanded ? 'unfold_less' : 'unfold_more';
          btn.title = isExpanded ? 'Collapse' : 'Expand full table';
          btn.setAttribute('aria-label', isExpanded ? 'Collapse' : 'Expand');
        });
      });
    }
  };

  /**
   * Batch list - expand/collapse full table on mobile
   */
  EduManage.batchTableExpand = {
    init: function() {
      var wrapper = document.getElementById('batchTableWrapper');
      var expandBtns = document.querySelectorAll('.batch-action-expand');
      if (!wrapper || !expandBtns.length) return;

      expandBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          wrapper.classList.toggle('batch-table-expanded');
          var isExpanded = wrapper.classList.contains('batch-table-expanded');
          var icon = btn.querySelector('.material-symbols-outlined');
          if (icon) icon.textContent = isExpanded ? 'unfold_less' : 'unfold_more';
          btn.title = isExpanded ? 'Collapse' : 'Expand full table';
          btn.setAttribute('aria-label', isExpanded ? 'Collapse' : 'Expand');
        });
      });
    }
  };

  /**
   * Due fees list - expand/collapse full table on mobile
   */
  EduManage.duefeesTableExpand = {
    init: function() {
      var wrapper = document.getElementById('duefeesTableWrapper');
      var expandBtns = document.querySelectorAll('.duefees-action-expand');
      if (!wrapper || !expandBtns.length) return;

      expandBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          wrapper.classList.toggle('duefees-table-expanded');
          var isExpanded = wrapper.classList.contains('duefees-table-expanded');
          var icon = btn.querySelector('.material-symbols-outlined');
          if (icon) icon.textContent = isExpanded ? 'unfold_less' : 'unfold_more';
          btn.title = isExpanded ? 'Collapse' : 'Expand full table';
          btn.setAttribute('aria-label', isExpanded ? 'Collapse' : 'Expand');
        });
      });
    }
  };

  /**
   * Notice list - filter toggle on mobile
   */
  EduManage.noticeFilters = {
    init: function() {
      var toggle = document.getElementById('noticeFiltersToggle');
      var filters = document.getElementById('noticeFilters');
      if (toggle && filters) {
        toggle.addEventListener('click', function() {
          filters.classList.toggle('notice-filters-open');
        });
      }
    }
  };

  /**
   * Due fees list - tabs filter toggle on mobile
   */
  EduManage.duefeesTabs = {
    init: function() {
      var toggle = document.getElementById('duefeesTabsFilterToggle');
      var tabs = document.getElementById('duefeesTabs');
      if (toggle && tabs) {
        toggle.addEventListener('click', function() {
          tabs.classList.toggle('duefees-tabs-open');
        });
      }
    }
  };

  /**
   * Student list - filter toggle on mobile
   */
  EduManage.studentListFilters = {
    init: function() {
      var toggle = document.getElementById('studentListFilterToggle');
      var filters = document.querySelector('.student-list-filters');
      if (toggle && filters) {
        toggle.addEventListener('click', function() {
          filters.classList.toggle('student-list-filters-open');
        });
      }
    }
  };

  /**
   * Mobile menu - hamburger toggle
   */
  EduManage.mobileMenu = {
    init: function() {
      var menuBtn = document.querySelector('.admin-mobile-menu-btn');
      var overlay = document.getElementById('adminMobileOverlay');
      var sidebar = document.querySelector('.admin-sidebar');

      if (menuBtn) {
        menuBtn.addEventListener('click', function() {
          document.body.classList.toggle('admin-mobile-menu-open');
        });
      }

      if (overlay) {
        overlay.addEventListener('click', function() {
          document.body.classList.remove('admin-mobile-menu-open');
        });
      }

      if (sidebar) {
        sidebar.addEventListener('click', function(e) {
          if (e.target.closest('a')) {
            document.body.classList.remove('admin-mobile-menu-open');
          }
        });
      }
    }
  };

  /**
   * Common utilities - Password visibility toggle
   */
  EduManage.common = {
    init: function() {
      var toggles = document.querySelectorAll('.login-password-toggle, .visibility-btn');
      if (toggles && toggles.length) {
        toggles.forEach(function(btn) {
        btn.addEventListener('click', function() {
          var wrapper = btn.closest('.login-input-wrapper, .add-student-password-wrapper');
          if (!wrapper) return;

          var input = wrapper.querySelector('input[type="password"], input[type="text"]');
          var icon = btn.querySelector('.material-symbols-outlined');

          if (input.type === 'password') {
            input.type = 'text';
            if (icon) icon.textContent = 'visibility_off';
          } else {
            input.type = 'password';
            if (icon) icon.textContent = 'visibility';
          }
        });
        });
      }

      // Admin helper: generate a new student portal password (shown once in the field)
      var genBtn = document.getElementById('studentGeneratePassword');
      var pwdEl = document.getElementById('studentPassword');
      if (genBtn && pwdEl) {
        genBtn.addEventListener('click', function() {
          function randChar(n) {
            var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
            return chars[n % chars.length];
          }
          var bytes = new Uint8Array(10);
          if (window.crypto && window.crypto.getRandomValues) {
            window.crypto.getRandomValues(bytes);
          } else {
            for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
          }
          var out = '';
          for (var j = 0; j < bytes.length; j++) out += randChar(bytes[j]);
          pwdEl.value = out;
          // If field was hidden, keep it readable for the admin to copy
          pwdEl.type = 'text';
          var icon = document.querySelector('.add-student-password-wrapper .visibility-btn .material-symbols-outlined');
          if (icon) icon.textContent = 'visibility_off';
          pwdEl.focus();
          pwdEl.select();
        });
      }
    }
  };

  // Initialize on DOM ready
  function init() {
    EduManage.common.init();
    EduManage.mobileMenu.init();
    EduManage.studentListFilters.init();
    EduManage.batchListTabs.init();
    EduManage.examFilters.init();
    EduManage.examTableExpand.init();
    EduManage.teacherTableExpand.init();
    EduManage.studentTableExpand.init();
    EduManage.batchTableExpand.init();
    EduManage.duefeesTableExpand.init();
    EduManage.noticeFilters.init();
    EduManage.duefeesTabs.init();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

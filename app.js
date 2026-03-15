/**
 * EduManage - Application JavaScript
 * Handles interactive functionality across all pages
 */
var EduManage = EduManage || {};

(function() {
  'use strict';

  /**
   * Attendance Page - Mark Present (checked) or Absent (unchecked)
   */
  EduManage.attendance = {
    init: function() {
      var self = this;
      var tableBody = document.getElementById('attendanceTableBody');
      var markAllBtn = document.getElementById('markAllPresent');
      var saveBtn = document.getElementById('saveAttendance');

      if (tableBody) {
        tableBody.addEventListener('change', function(e) {
          var checkbox = e.target.closest('.attendance-present-checkbox');
          if (checkbox) {
            self.updateSummary();
          }
        });
      }

      if (markAllBtn) {
        markAllBtn.addEventListener('click', function() {
          self.markAllPresent();
        });
      }

      if (saveBtn) {
        saveBtn.addEventListener('click', function() {
          self.saveAttendance();
        });
      }

      this.updateSummary();
    },

    markAllPresent: function() {
      var tableBody = document.getElementById('attendanceTableBody');
      if (!tableBody) return;

      var checkboxes = tableBody.querySelectorAll('.attendance-present-checkbox');
      checkboxes.forEach(function(cb) {
        cb.checked = true;
      });

      this.updateSummary();
    },

    updateSummary: function() {
      var tableBody = document.getElementById('attendanceTableBody');
      if (!tableBody) return;

      var present = 0, absent = 0;
      var checkboxes = tableBody.querySelectorAll('.attendance-present-checkbox');

      checkboxes.forEach(function(cb) {
        if (cb.checked) present++;
        else absent++;
      });

      var presentEl = document.getElementById('presentCount');
      var absentEl = document.getElementById('absentCount');

      if (presentEl) presentEl.textContent = present;
      if (absentEl) absentEl.textContent = absent;
    },

    saveAttendance: function() {
      alert('Attendance saved successfully! (Demo - no backend)');
    }
  };

  /**
   * Fee Collection Page
   */
  EduManage.fee = {
    init: function() {
      var form = document.getElementById('feeForm');
      var receiptBtn = document.getElementById('generateReceipt');

      if (form) {
        form.addEventListener('submit', function(e) {
          e.preventDefault();
          EduManage.fee.savePayment();
        });
      }

      if (receiptBtn) {
        receiptBtn.addEventListener('click', function() {
          this.generateReceipt();
        }.bind(this));
      }
    },

    savePayment: function() {
      alert('Payment saved successfully! (Demo - no backend)');
    },

    generateReceipt: function() {
      alert('Receipt generated! (Demo - no backend)');
    }
  };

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

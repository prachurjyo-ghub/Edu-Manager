/**
 * EduManage - Firebase Integration
 * Requires firebase-config.js to be loaded first.
 * Uses Firebase v10 Compat SDK (CDN, v8-style API).
 */

var EduFirebase = EduFirebase || {};

(function () {
  'use strict';

  var db, auth;
  var CURRENCY = '৳';

  /* ===================== CACHE ===================== */
  // Stores Firestore QueryDocumentSnapshot arrays keyed by string.
  // Returns a lightweight "fake snapshot" that mirrors the Firestore API
  // (forEach / empty / size / docs) so all existing callers work unchanged.
  var EduCache = {
    _data: {},
    _ts:   {},
    TTL:   300000, // 5 minutes – tune up/down freely

    isValid: function (key) {
      return this._data[key] !== undefined &&
             (Date.now() - (this._ts[key] || 0)) < this.TTL;
    },
    get: function (key) {
      return this.isValid(key) ? this._data[key] : null;
    },
    set: function (key, docs) {  // docs = QueryDocumentSnapshot[]
      this._data[key] = docs;
      this._ts[key]   = Date.now();
    },
    bust: function (key) {
      delete this._data[key];
      delete this._ts[key];
    },
    bustPrefix: function (prefix) {
      var self = this;
      Object.keys(this._data).forEach(function (k) {
        if (k.indexOf(prefix) === 0) self.bust(k);
      });
    }
  };

  // Wrap a cached docs[] into a Firestore-compatible snapshot object
  function fakesnap(docs) {
    return {
      docs:    docs,
      empty:   docs.length === 0,
      size:    docs.length,
      forEach: function (cb) { docs.forEach(cb); }
    };
  }

  // Student list no longer paginated

  /* ===================== INIT ===================== */

  function initFirebase() {
    if (!window.firebase) { console.error('Firebase SDK not loaded.'); return false; }
    if (!window.EduConfig || !window.EduConfig.firebase ||
        window.EduConfig.firebase.apiKey === 'YOUR_API_KEY') {
      showConfigWarning(); return false;
    }
    if (firebase.apps.length === 0) firebase.initializeApp(EduConfig.firebase);
    db   = firebase.firestore();
    auth = firebase.auth();
    EduFirebase.db   = db;
    EduFirebase.auth = auth;
    return true;
  }

  function showConfigWarning() {
    var b = document.createElement('div');
    b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#f59e0b;color:#1c1917;padding:0.75rem 1rem;font-size:0.875rem;font-weight:600;text-align:center;';
    b.innerHTML = '&#9888; Firebase not configured. Open <code>firebase-config.js</code> and fill in your credentials.';
    document.body.prepend(b);
  }

  /* ===================== TOAST HELPERS ===================== */

  function showToast(message, type) {
    if (type === void 0) type = 'info';
    try {
      var root = document.querySelector('.toast-container');
      if (!root) {
        root = document.createElement('div');
        root.className = 'toast-container';
        document.body.appendChild(root);
      }
      var el = document.createElement('div');
      el.className = 'toast ' + (type || 'info');
      var iconSpan = document.createElement('span');
      iconSpan.className = 'material-symbols-outlined toast-icon';
      iconSpan.textContent = type === 'success' ? 'check_circle' : (type === 'error' ? 'error' : 'info');
      var msgSpan = document.createElement('span');
      msgSpan.textContent = message;
      var closeBtn = document.createElement('button');
      closeBtn.className = 'toast-close';
      closeBtn.type = 'button';
      closeBtn.innerHTML = '<span class=\"material-symbols-outlined\" style=\"font-size:18px;\">close</span>';
      closeBtn.addEventListener('click', function () {
        el.remove();
      });
      el.appendChild(iconSpan);
      el.appendChild(msgSpan);
      el.appendChild(closeBtn);
      root.appendChild(el);
      setTimeout(function () {
        if (el.parentNode === root) el.remove();
      }, 3500);
    } catch (e) {
      // Fallback if DOM not ready
      console && console.log && console.log(message);
    }
  }

  function confirmCard(opts) {
    opts = opts || {};
    var title = opts.title || 'Confirm';
    var message = opts.message || 'Are you sure?';
    var confirmText = opts.confirmText || 'Confirm';
    var cancelText = opts.cancelText || 'Cancel';
    var danger = opts.danger !== false;
    return new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.className = 'confirm-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');

      var card = document.createElement('div');
      card.className = 'confirm-card';
      card.innerHTML =
        '<div class="confirm-card-header">' +
          '<div class="confirm-icon"><span class="material-symbols-outlined">warning</span></div>' +
          '<div style="min-width:0;">' +
            '<h3 class="confirm-title">' + esc(title) + '</h3>' +
            '<p class="confirm-message">' + esc(message) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="confirm-actions">' +
          '<button type="button" class="confirm-btn cancel-btn">' + esc(cancelText) + '</button>' +
          '<button type="button" class="confirm-btn confirm-ok ' + (danger ? 'danger' : '') + '">' + esc(confirmText) + '</button>' +
        '</div>';

      overlay.appendChild(card);
      document.body.appendChild(overlay);

      function cleanup(val) {
        document.removeEventListener('keydown', onKeyDown);
        overlay.remove();
        resolve(val);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') cleanup(false);
      }

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) cleanup(false);
      });
      document.addEventListener('keydown', onKeyDown);

      var cancelBtn = card.querySelector('.cancel-btn');
      var okBtn = card.querySelector('.confirm-ok');
      if (cancelBtn) cancelBtn.addEventListener('click', function () { cleanup(false); });
      if (okBtn) okBtn.addEventListener('click', function () { cleanup(true); });
      if (okBtn) okBtn.focus();
    });
  }

  function selectCard(opts) {
    opts = opts || {};
    var title = opts.title || 'Select';
    var options = opts.options || []; // [{value,label}]
    var value = opts.value;
    return new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.className = 'confirm-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');

      var card = document.createElement('div');
      card.className = 'confirm-card';

      var listHtml = '';
      options.forEach(function (o) {
        var checked = (o.value === value) ? 'checked' : '';
        listHtml +=
          '<label style="display:flex;align-items:center;gap:0.75rem;padding:0.65rem 1.1rem;cursor:pointer;border-top:1px solid var(--slate-100);">' +
            '<input type="radio" name="selectCardOpt" value="' + esc(o.value) + '" ' + checked + ' />' +
            '<span style="font-weight:600;color:var(--slate-800);">' + esc(o.label) + '</span>' +
          '</label>';
      });

      card.innerHTML =
        '<div class="confirm-card-header">' +
          '<div class="confirm-icon" style="background:#dbeafe;color:#1d4ed8;"><span class="material-symbols-outlined">tune</span></div>' +
          '<div style="min-width:0;">' +
            '<h3 class="confirm-title">' + esc(title) + '</h3>' +
            '<p class="confirm-message" style="margin-top:0.15rem;">Choose one option.</p>' +
          '</div>' +
        '</div>' +
        '<div style="max-height:40vh;overflow:auto;">' + listHtml + '</div>' +
        '<div class="confirm-actions">' +
          '<button type="button" class="confirm-btn cancel-btn">Cancel</button>' +
          '<button type="button" class="confirm-btn confirm-ok">Apply</button>' +
        '</div>';

      overlay.appendChild(card);
      document.body.appendChild(overlay);

      function cleanup(val) {
        document.removeEventListener('keydown', onKeyDown);
        overlay.remove();
        resolve(val);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') cleanup(null);
      }

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) cleanup(null);
      });
      document.addEventListener('keydown', onKeyDown);

      var cancelBtn = card.querySelector('.cancel-btn');
      var okBtn = card.querySelector('.confirm-ok');
      if (cancelBtn) cancelBtn.addEventListener('click', function () { cleanup(null); });
      if (okBtn) okBtn.addEventListener('click', function () {
        var sel = card.querySelector('input[name="selectCardOpt"]:checked');
        cleanup(sel ? sel.value : null);
      });
      if (okBtn) okBtn.focus();
    });
  }

  /* ===================== AUTH ===================== */

  EduFirebase.signIn = function (email, password) {
    return auth.signInWithEmailAndPassword(email, password);
  };
  EduFirebase.signInWithGoogle = function () {
    return auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  };
  EduFirebase.signOut = function () {
    return auth.signOut().then(function () { window.location.href = 'index.html'; });
  };
  EduFirebase.updateUserInfoUI = function (user) {
    document.querySelectorAll('.admin-user-name').forEach(function (el) { el.textContent = user.displayName || user.email; });
    document.querySelectorAll('.admin-user-role').forEach(function (el) { el.textContent = 'Administrator'; });
  };

  /* ===================== CRUD ===================== */

  EduFirebase.teachers = {
    getAll: function () {
      var cached = EduCache.get('teachers');
      if (cached) return Promise.resolve(fakesnap(cached));
      return db.collection('teachers').get().then(function (snap) {
        EduCache.set('teachers', snap.docs);
        return snap;
      });
    },
    add: function (data) {
      EduCache.bust('teachers');
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      data.teacherId = 'TCH-' + Date.now();
      return db.collection('teachers').add(data);
    },
    update: function (id, data) {
      EduCache.bust('teachers');
      return db.collection('teachers').doc(id).update(data);
    },
    delete: function (id) {
      EduCache.bust('teachers');
      return db.collection('teachers').doc(id).delete();
    }
  };

  EduFirebase.batches = {
    getAll: function () {
      var cached = EduCache.get('batches');
      if (cached) return Promise.resolve(fakesnap(cached));
      return db.collection('batches').get().then(function (snap) {
        EduCache.set('batches', snap.docs);
        return snap;
      });
    },
    getById: function (id) { return db.collection('batches').doc(id).get(); },
    add: function (data) {
      EduCache.bust('batches');
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      return db.collection('batches').add(data);
    },
    update: function (id, data) {
      EduCache.bust('batches');
      return db.collection('batches').doc(id).update(data);
    },
    delete: function (id) {
      EduCache.bust('batches');
      return db.collection('batches').doc(id).delete();
    }
  };

  EduFirebase.students = {
    // Full list — NOT cached; use Firestore cursor pagination in renderStudentList
    getAll: function () { return db.collection('students').get(); },

    // Per-batch list — cached so attendance + marks pages are instant on repeat loads
    getByBatch: function (batchId) {
      var key = 'students_batch_' + batchId;
      var cached = EduCache.get(key);
      if (cached) return Promise.resolve(fakesnap(cached));
      return db.collection('students').where('batchId', '==', batchId).get()
        .then(function (snap) { EduCache.set(key, snap.docs); return snap; });
    },

    add: function (data) {
      if (data.batchId) EduCache.bust('students_batch_' + data.batchId);
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      data.studentId = 'STU-' + Date.now();
      return db.collection('students').add(data);
    },
    update: function (id, data) {
      if (data.batchId) EduCache.bust('students_batch_' + data.batchId);
      return db.collection('students').doc(id).update(data);
    },
    delete: function (id) {
      // Bust all batch student caches since we may not know the batchId here
      EduCache.bustPrefix('students_batch_');
      return db.collection('students').doc(id).delete();
    }
  };

  EduFirebase.exams = {
    getAll: function () { return db.collection('exams').get(); },
    getById: function (id) { return db.collection('exams').doc(id).get(); },
    add: function (data) {
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      return db.collection('exams').add(data);
    },
    delete: function (id) { return db.collection('exams').doc(id).delete(); }
  };

  EduFirebase.fees = {
    getAll: function () { return db.collection('fees').get(); },
    getDue: function () { return db.collection('fees').where('due', '>', 0).get(); },
    getByStudent: function (studentId) { return db.collection('fees').where('studentId', '==', studentId).get(); },
    getByMonthKey: function (monthKey) { return db.collection('fees').where('monthKey', '==', monthKey).get(); },
    getByStudentAndMonthKey: function (studentId, monthKey) {
      return db.collection('fees').where('studentId', '==', studentId).where('monthKey', '==', monthKey).get();
    },
    add: function (data) {
      data.paidAt = firebase.firestore.FieldValue.serverTimestamp();
      return db.collection('fees').add(data);
    }
  };

  EduFirebase.attendance = {
    save: function (batchId, date, records) {
      return db.collection('attendance').doc(date + '_' + batchId).set({
        batchId: batchId, date: date, records: records,
        savedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    },
    get: function (batchId, date) {
      return db.collection('attendance').doc(date + '_' + batchId).get();
    },
    getByBatch: function (batchId) {
      return db.collection('attendance').where('batchId', '==', batchId).get();
    }
  };

  EduFirebase.results = {
    save: function (data) {
      data.savedAt = firebase.firestore.FieldValue.serverTimestamp();
      return db.collection('results').doc(data.examId).set(data);
    },
    getByExam:  function (examId)  { return db.collection('results').doc(examId).get(); },
    getByBatch: function (batchId) { return db.collection('results').where('batchId', '==', batchId).get(); }
  };

  EduFirebase.notices = {
    getAll: function () { return db.collection('notices').get(); },
    add: function (data) {
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      return db.collection('notices').add(data);
    },
    delete: function (id) { return db.collection('notices').doc(id).delete(); }
  };

  // Student login: find by email (no Auth). Store passwordHash (SHA-256 hex) in student doc.
  EduFirebase.students.getByEmail = function (email) {
    return db.collection('students').where('email', '==', (email || '').trim().toLowerCase()).get();
  };

  /* ===================== HELPERS ===================== */

  function esc(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function loadingRow(cols) {
    return '<tr><td colspan="' + cols + '" style="text-align:center;padding:2rem;color:var(--slate-400)"><span class="material-symbols-outlined" style="font-size:2rem;display:block;margin-bottom:0.5rem">hourglass_empty</span>Loading...</td></tr>';
  }
  function emptyRow(cols, msg) {
    return '<tr><td colspan="' + cols + '" style="text-align:center;padding:2rem;color:var(--slate-400)">' + msg + '</td></tr>';
  }
  function errorRow(cols, err) {
    var msg = err && err.code === 'permission-denied'
      ? 'Permission denied. Check Firestore rules in Firebase Console.'
      : 'Error loading data. Check console.';
    return '<tr><td colspan="' + cols + '" style="text-align:center;padding:2rem;color:#ef4444">' + msg + '</td></tr>';
  }
  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function wireTableSearch(inputEl, tbodyEl) {
    if (!inputEl || !tbodyEl) return;
    var handler = function () {
      var q = (inputEl.value || '').trim().toLowerCase();
      var rows = tbodyEl.querySelectorAll('tr');
      rows.forEach(function (tr) {
        // keep loading / empty rows visible
        if (tr.querySelector('td[colspan]')) { tr.style.display = ''; return; }
        var txt = (tr.textContent || '').toLowerCase();
        tr.style.display = !q || txt.indexOf(q) !== -1 ? '' : 'none';
      });
    };
    inputEl.addEventListener('input', handler);
    inputEl.addEventListener('change', handler);
  }

  function paginateArray(items, pageIndex, pageSize) {
    var total = items.length;
    var pages = Math.max(1, Math.ceil(total / pageSize));
    var p = Math.min(Math.max(0, pageIndex), pages - 1);
    var start = p * pageSize;
    var end = Math.min(total, start + pageSize);
    return { page: p, pages: pages, total: total, start: start, end: end, slice: items.slice(start, end) };
  }
  function setVal(id, value) {
    var el = document.getElementById(id);
    if (!el || value === undefined || value === null) return;
    el.value = value;
  }
  function requireDb(btn, orig) {
    if (!db) {
      showToast('Firebase is not ready. Please refresh the page.', 'error');
      if (btn) { btn.disabled = false; if (orig) btn.textContent = orig; }
      return false;
    }
    if (!auth.currentUser) {
      showToast('You are not signed in. Redirecting to login…', 'error');
      if (btn) { btn.disabled = false; if (orig) btn.textContent = orig; }
      setTimeout(function () { window.location.href = 'index.html'; }, 800);
      return false;
    }
    return true;
  }
  function calculateGrade(marks, fullMarks) {
    var pct = fullMarks > 0 ? (marks / fullMarks) * 100 : 0;
    if (pct >= 80) return 'A+';
    if (pct >= 70) return 'A';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
  }

  function getCurrentMonthKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    return y + '-' + m; // YYYY-MM
  }

  function getCurrentMonthLabel() {
    var d = new Date();
    return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); // "March 2026"
  }

  // SHA-256 hash of password for student login (hex string). Requires secure context (HTTPS or localhost).
  function hashPassword(plain) {
    if (!window.crypto || !window.crypto.subtle) {
      return Promise.reject(new Error('Secure context required (use HTTPS or localhost)'));
    }
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(plain))
      .then(function (buf) {
        return Array.from(new Uint8Array(buf)).map(function (b) {
          return ('0' + b.toString(16)).slice(-2);
        }).join('');
      });
  }

  /* ===================== DYNAMIC DROPDOWNS ===================== */

  // selectedId — optional Firestore doc ID to pre-select (edit mode)
  function populateTeacherDropdown(selectId, selectedId) {
    var sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = '<option value="">Loading teachers…</option>';
    EduFirebase.teachers.getAll().then(function (snap) {
      if (snap.empty) {
        sel.innerHTML = '<option value="">No teachers yet — add teachers first</option>';
        return;
      }
      sel.innerHTML = '<option value="">Select Teacher</option>';
      snap.forEach(function (doc) {
        var t = doc.data();
        var opt = document.createElement('option');
        opt.value = doc.id + '|' + (t.name || '');
        opt.textContent = (t.name || '-') + (t.subject ? ' (' + t.subject + ')' : '');
        if (selectedId && doc.id === selectedId) opt.selected = true;
        sel.appendChild(opt);
      });
    }).catch(function (err) {
      sel.innerHTML = '<option value="">Error loading teachers</option>';
      console.error(err);
    });
  }

  // selectedId — optional Firestore doc ID to pre-select (edit mode)
  function populateBatchDropdown(selectId, selectedId) {
    var sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = '<option value="">Loading batches…</option>';
    EduFirebase.batches.getAll().then(function (snap) {
      if (snap.empty) {
        sel.innerHTML = '<option value="">No batches yet — create batches first</option>';
        return;
      }
      sel.innerHTML = '<option value="">Select Batch</option>';
      snap.forEach(function (doc) {
        var b = doc.data();
        var opt = document.createElement('option');
        opt.value = doc.id + '|' + (b.name || '') + '|' + (b.monthlyFee || '0');
        opt.textContent = (b.name || '-') + (b.subject ? ' – ' + b.subject : '');
        if (selectedId && doc.id === selectedId) opt.selected = true;
        sel.appendChild(opt);
      });
    }).catch(function (err) {
      sel.innerHTML = '<option value="">Error loading batches</option>';
      console.error(err);
    });
  }

  /* ===================== DASHBOARD ===================== */

  EduFirebase.dashboard = {
    loadStats: function () {
      var totalStudentsEl = document.getElementById('statTotalStudents');
      var activeBatchesEl = document.getElementById('statActiveBatches');
      var feesDueEl       = document.getElementById('statFeesDue');
      if (totalStudentsEl) {
        db.collection('students').get().then(function (s) { totalStudentsEl.textContent = s.size.toLocaleString(); });
      }
      if (activeBatchesEl) {
        db.collection('batches').where('status', '==', 'Active').get().then(function (s) { activeBatchesEl.textContent = s.size.toLocaleString(); });
      }
      if (feesDueEl) {
        var monthKey = getCurrentMonthKey();
        Promise.all([
          db.collection('students').get(),
          EduFirebase.fees.getByMonthKey(monthKey).catch(function () { return { empty: true, forEach: function () {} }; })
        ]).then(function (res) {
          var studentSnap = res[0];
          var feeSnap = res[1];

          var paidByStudent = {};
          if (feeSnap && !feeSnap.empty) {
            feeSnap.forEach(function (doc) {
              var f = doc.data();
              var sid = f.studentId;
              if (!sid) return;
              paidByStudent[sid] = (paidByStudent[sid] || 0) + (f.paid || 0);
            });
          }

          var totalDue = 0;
          studentSnap.forEach(function (doc) {
            var s = doc.data();
            var payable = parseFloat(s.monthlyFee || 0) || 0;
            var paidTotal = paidByStudent[doc.id] || 0;
            var due = Math.max(0, payable - paidTotal);
            totalDue += due;
          });

          feesDueEl.textContent = CURRENCY + totalDue.toLocaleString();
        }).catch(function (err) {
          console.error('dashboard fees due:', err);
          feesDueEl.textContent = CURRENCY + '0';
        });
      }
    },
    loadRecentStudents: function () {
      var tbody = document.getElementById('recentStudentsBody');
      if (!tbody) return;
      db.collection('students').limit(5).get().then(function (snap) {
        tbody.innerHTML = '';
        if (snap.empty) {
          tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--slate-400)">No students yet. <a href="addStudent.html">Add one</a></td></tr>';
          return;
        }
        var docs = [];
        snap.forEach(function (doc) { docs.push({ id: doc.id, data: doc.data() }); });
        docs.sort(function (a, b) {
          var ta = a.data.createdAt ? a.data.createdAt.toMillis() : 0;
          var tb = b.data.createdAt ? b.data.createdAt.toMillis() : 0;
          return tb - ta;
        });
        docs.forEach(function (item) {
          var s = item.data;
          var date = s.createdAt ? s.createdAt.toDate().toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'}) : '-';
          var status = s.status || 'Active';
          tbody.innerHTML += '<tr><td><span class="admin-student-name">' + esc((s.firstName || '') + ' ' + (s.lastName || '')) + '</span></td><td>' + esc(s.batchName || '-') + '</td><td>' + date + '</td><td><span class="admin-status-badge ' + status.toLowerCase() + '">' + status + '</span></td></tr>';
        });
      }).catch(function (err) { console.error('dashboard loadRecentStudents:', err); });
    },

    loadUpcomingExams: function () {
      var container = document.getElementById('upcomingExamsList');
      if (!container) return;
      container.innerHTML = '<p style="color:var(--slate-400);font-size:0.875rem;">Loading upcoming exams…</p>';
      EduFirebase.exams.getAll().then(function (snap) {
        if (snap.empty) {
          container.innerHTML = '<p style="color:var(--slate-400);font-size:0.875rem;">No exams scheduled yet.</p>';
          return;
        }
        var today = new Date();
        var items = [];
        snap.forEach(function (doc) {
          var e = doc.data();
          if (!e.date) return;
          var examDate = new Date(e.date + 'T00:00:00');
          if (examDate < today) return;
          items.push({ id: doc.id, data: e, examDate: examDate });
        });
        if (!items.length) {
          container.innerHTML = '<p style="color:var(--slate-400);font-size:0.875rem;">No upcoming exams.</p>';
          return;
        }
        items.sort(function (a, b) { return a.examDate - b.examDate; });
        items = items.slice(0, 3);
        var html = '';
        items.forEach(function (item, idx) {
          var e = item.data;
          var d = item.examDate;
          var month = d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase();
          var day = String(d.getDate()).padStart(2, '0');
          var timeLabel = (e.startTime || '').substring(0,5); // HH:MM
          var colorClass = idx === 0 ? 'primary' : (idx === 1 ? 'purple' : 'amber');
          html += '<div class="admin-exam-item">' +
            '<div class="admin-exam-date ' + colorClass + '">' +
              '<span class="month">' + esc(month) + '</span>' +
              '<span class="day">' + esc(day) + '</span>' +
            '</div>' +
            '<div class="admin-exam-info">' +
              '<h5>' + esc(e.name || 'Exam') + '</h5>' +
              '<p class="admin-exam-meta">' + esc(e.subject || '-') +
                (e.batch ? ' • ' + esc(e.batch) : '') +
                (timeLabel ? ' • ' + esc(timeLabel) : '') +
              '</p>' +
              '<div class="admin-exam-students">' +
                '<span class="material-symbols-outlined">group</span>' +
                '<span>' + esc(e.estimatedStudents || '—') + ' Students</span>' +
              '</div>' +
            '</div>' +
          '</div>';
        });
        container.innerHTML = html;
      }).catch(function (err) {
        console.error('dashboard loadUpcomingExams:', err);
        container.innerHTML = '<p style="color:#ef4444;font-size:0.875rem;">Failed to load exams.</p>';
      });
    }
  };

  /* ===================== LIST RENDERERS ===================== */

  function sortByCreatedAt(snap) {
    var docs = [];
    snap.forEach(function (doc) { docs.push({ id: doc.id, data: doc.data() }); });
    docs.sort(function (a, b) {
      var ta = a.data.createdAt ? a.data.createdAt.toMillis() : 0;
      var tb = b.data.createdAt ? b.data.createdAt.toMillis() : 0;
      return tb - ta;
    });
    return docs;
  }

  function attachDeleteHandlers(tbody, collection, refreshFn, noun) {
    tbody.querySelectorAll('.delete[data-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        confirmCard({
          title: 'Delete ' + noun + '?',
          message: 'This cannot be undone.',
          confirmText: 'Delete',
          cancelText: 'Cancel',
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          collection.delete(btn.dataset.id).then(function () {
            showToast(noun.charAt(0).toUpperCase() + noun.slice(1) + ' deleted.', 'success');
            refreshFn();
          }).catch(function (err) {
            showToast('Delete failed: ' + err.message, 'error');
          });
        });
      });
    });
  }

  function reinitExpand(type) {
    if (typeof EduManage === 'undefined') return;
    var map = { student:'studentTableExpand', batch:'batchTableExpand', teacher:'teacherTableExpand', exam:'examTableExpand', duefees:'duefeesTableExpand' };
    var key = map[type];
    if (key && EduManage[key]) EduManage[key].init();
  }

  // Student list no longer paginated; see renderStudentListFiltered()

  // Full-list render used when filters are applied (or when in collect fee mode with filters/search)
  function renderStudentListFiltered(filters, pageIndex) {
    filters = filters || {};
    var tbody = document.getElementById('studentTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(7);

    var params = new URLSearchParams(window.location.search);
    var mode = params.get('mode') || '';
    var pageSize = 5;
    if (pageIndex === undefined || pageIndex === null) pageIndex = 0;

    var pagInfo = document.getElementById('studentPagInfo');
    var btnPrev = document.getElementById('studentPagPrev');
    var btnNext = document.getElementById('studentPagNext');
    var pagWrap = document.getElementById('studentPagination');

    // Cache full students list per page load
    var getAll = window.__studentsAll
      ? Promise.resolve(window.__studentsAll)
      : db.collection('students').orderBy('createdAt', 'desc').get().then(function (snap) {
          var arr = [];
          snap.forEach(function (d) { arr.push({ id: d.id, data: d.data() }); });
          window.__studentsAll = arr;
          return arr;
        });

    getAll.then(function (all) {
      var q = (filters.q || '').toLowerCase();
      var batchId = filters.batchId || '';
      var status = filters.status || '';
      var grade = filters.grade || '';

      var filtered = all.filter(function (it) {
        var s = it.data;
        if (batchId && (s.batchId || '') !== batchId) return false;
        if (status && (String(s.status || 'Active').toLowerCase() !== String(status).toLowerCase())) return false;
        if (grade && String(s.grade || '') !== String(grade)) return false;
        var text = ((s.studentId || '') + ' ' + (s.firstName || '') + ' ' + (s.lastName || '') + ' ' + (s.phone || '') + ' ' + (s.batchName || '')).toLowerCase();
        if (q && text.indexOf(q) === -1) return false;
        return true;
      });

      var paged = paginateArray(filtered, pageIndex, pageSize);
      var rowsHtml = '';
      paged.slice.forEach(function (it) {
        var s = it.data; var id = it.id;
        var statusClass = (s.status || 'active').toLowerCase();
        if (mode === 'collectFee') {
          rowsHtml += '<tr>' +
            '<td class="student-col-id">'   + esc(s.studentId || '-') + '</td>' +
            '<td class="student-col-name"><button type="button" class="student-name-link" style="background:none;border:none;padding:0;color:var(--primary);font-weight:600;cursor:pointer;" data-fee-id="' + id + '">' + esc((s.firstName || '') + ' ' + (s.lastName || '')) + '</button></td>' +
            '<td class="student-col-phone">' + esc(s.phone || '-') + '</td>' +
            '<td class="student-col-batch">' + esc(s.batchName || '-') + '</td>' +
            '<td class="student-col-fee">'   + CURRENCY + esc(s.monthlyFee || '0') + '</td>' +
            '<td class="student-col-status"><span class="student-list-status-badge ' + statusClass + '">' + esc(s.status || 'Active') + '</span></td>' +
            '<td class="student-col-actions">' +
              '<a href="fee.html?studentId=' + id + '" class="student-list-action-btn" title="Collect Fee"><span class="material-symbols-outlined">payments</span>Collect Fee</a>' +
            '</td></tr>';
        } else {
          rowsHtml += '<tr>' +
            '<td class="student-col-id">'   + esc(s.studentId || '-') + '</td>' +
            '<td class="student-col-name"><a href="adminStudentProfile.html?id=' + id + '" class="student-list-student-cell student-name-link">' + esc((s.firstName || '') + ' ' + (s.lastName || '')) + '</a></td>' +
            '<td class="student-col-phone">' + esc(s.phone || '-') + '</td>' +
            '<td class="student-col-batch">' + esc(s.batchName || '-') + '</td>' +
            '<td class="student-col-fee">'   + CURRENCY + esc(s.monthlyFee || '0') + '</td>' +
            '<td class="student-col-status"><span class="student-list-status-badge ' + statusClass + '">' + esc(s.status || 'Active') + '</span></td>' +
            '<td class="student-col-actions">' +
              '<a href="addStudent.html?id=' + id + '" class="student-list-action-btn" title="Edit"><span class="material-symbols-outlined">edit</span>Edit</a>' +
              '<button class="student-list-action-btn student-action-expand" title="Expand"><span class="material-symbols-outlined">unfold_more</span>Expand</button>' +
              '<button class="student-list-action-btn delete" data-id="' + id + '" title="Delete"><span class="material-symbols-outlined">delete</span>Delete</button>' +
            '</td></tr>';
        }
      });

      tbody.innerHTML = rowsHtml || emptyRow(7, 'No students match your filters.');

      if (pagWrap) pagWrap.style.display = filtered.length > pageSize ? '' : 'none';
      if (pagInfo) {
        var sIdx = filtered.length ? (paged.start + 1) : 0;
        var eIdx = filtered.length ? paged.end : 0;
        pagInfo.textContent = 'Showing ' + sIdx + '–' + eIdx + ' of ' + filtered.length;
      }
      if (btnPrev) btnPrev.disabled = paged.page === 0;
      if (btnNext) btnNext.disabled = paged.page >= paged.pages - 1;

      if (btnPrev) btnPrev.onclick = function () { renderStudentListFiltered(filters, paged.page - 1); };
      if (btnNext) btnNext.onclick = function () { renderStudentListFiltered(filters, paged.page + 1); };

      if (mode !== 'collectFee') {
        reinitExpand('student');
        attachDeleteHandlers(tbody, EduFirebase.students, function () {
          // bust cache and re-render current page
          window.__studentsAll = null;
          renderStudentListFiltered(filters, paged.page);
        }, 'student');
      }
    }).catch(function (err) {
      tbody.innerHTML = errorRow(7, err);
      console.error(err);
    });
  }

  // Pagination removed

  function renderBatchList() {
    var tbody = document.getElementById('batchTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(8);
    EduFirebase.batches.getAll().then(function (snap) {
      tbody.innerHTML = '';
      if (snap.empty) { tbody.innerHTML = emptyRow(8, 'No batches yet. <a href="addBatch.html">Create the first batch</a>'); return; }
      var statusFilter = window.__batchStatusFilter || ''; // 'Active' | 'Pending' | ''
      sortByCreatedAt(snap).forEach(function (item) {
        var b = item.data; var id = item.id;
        if (statusFilter && String(b.status || '').toLowerCase() !== String(statusFilter).toLowerCase()) return;
        var statusClass = (b.status || 'active').toLowerCase();
        tbody.innerHTML += '<tr>' +
          '<td class="batch-col-name">' + esc(b.name || '-') + '</td>' +
          '<td class="batch-col-subject">' + esc(b.subject || '-') + '</td>' +
          '<td class="batch-col-teacher">' + esc(b.teacher || '-') + '</td>' +
          '<td class="batch-col-days">' + esc(b.days || '-') + '</td>' +
          '<td class="batch-col-time">' + esc((b.startTime || '') + (b.endTime ? ' – ' + b.endTime : '')) + '</td>' +
          '<td class="batch-col-count">' + esc(b.maxStudents || '-') + '</td>' +
          '<td class="batch-col-status"><span class="batch-list-status-badge ' + statusClass + '">' + esc(b.status || 'Active') + '</span></td>' +
          '<td class="batch-col-actions">' +
            '<a href="addBatch.html?id=' + id + '" class="batch-list-action-btn" title="Edit"><span class="material-symbols-outlined">edit</span>Edit</a>' +
            '<button class="batch-list-action-btn batch-action-expand" title="Expand"><span class="material-symbols-outlined">unfold_more</span>Expand</button>' +
            '<button class="batch-list-action-btn delete" data-id="' + id + '" title="Delete"><span class="material-symbols-outlined">delete</span>Delete</button>' +
          '</td></tr>';
      });
      reinitExpand('batch');
      attachDeleteHandlers(tbody, EduFirebase.batches, renderBatchList, 'batch');
    }).catch(function (err) { tbody.innerHTML = errorRow(8, err); console.error(err); });

    // Search filter (header search)
    var headerSearch = document.querySelector('.admin-header .admin-search input');
    if (headerSearch) wireTableSearch(headerSearch, tbody);

    // Status tabs (Active / Pending) + All
    var allBtn = document.querySelector('#batchListTabs > .batch-list-tab');
    var statusBtns = document.querySelectorAll('#batchListTabsExtra .batch-list-tab[data-status]');
    if (allBtn) {
      allBtn.addEventListener('click', function () {
        window.__batchStatusFilter = '';
        statusBtns.forEach(function (b) { b.classList.add('inactive'); });
        renderBatchList();
      });
    }
    statusBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var st = b.getAttribute('data-status') || '';
        window.__batchStatusFilter = st;
        statusBtns.forEach(function (x) { x.classList.add('inactive'); });
        b.classList.remove('inactive');
        renderBatchList();
      });
    });
  }

  function renderTeacherList() {
    var tbody = document.getElementById('teacherTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(7);
    EduFirebase.teachers.getAll().then(function (snap) {
      tbody.innerHTML = '';
      if (snap.empty) { tbody.innerHTML = emptyRow(7, 'No teachers yet. <a href="addnewTeacher.html">Add the first teacher</a>'); return; }
      var stFilter = (window.__teacherStatusFilter || '').toLowerCase();
      var subFilter = (window.__teacherSubjectFilter || '').toLowerCase();
      sortByCreatedAt(snap).forEach(function (item) {
        var t = item.data; var id = item.id;
        var statusClass = (t.status || 'active').toLowerCase();
        if (stFilter && statusClass !== stFilter) return;
        if (subFilter && String(t.subject || '').toLowerCase() !== subFilter) return;
        tbody.innerHTML += '<tr>' +
          '<td class="teacher-col-name"><div class="teacher-list-teacher-cell"><span class="teacher-list-teacher-name">' + esc(t.name || '-') + '</span><span class="teacher-list-id">' + esc(t.teacherId || '') + '</span></div></td>' +
          '<td class="teacher-col-subject">' + esc(t.subject || '-') + '</td>' +
          '<td class="teacher-col-phone">' + esc(t.phone || '-') + '</td>' +
          '<td class="teacher-col-batches">—</td>' +
          '<td class="teacher-col-date">' + esc(t.joinDate || '-') + '</td>' +
          '<td class="teacher-col-status"><span class="teacher-list-status-badge ' + statusClass + '">' + esc(t.status || 'Active') + '</span></td>' +
          '<td class="teacher-col-actions">' +
            '<a href="addnewTeacher.html?id=' + id + '" class="teacher-list-action-btn" title="Edit"><span class="material-symbols-outlined">edit</span>Edit</a>' +
            '<button class="teacher-list-action-btn teacher-action-expand" title="Expand"><span class="material-symbols-outlined">unfold_more</span>Expand</button>' +
            '<button class="teacher-list-action-btn delete" data-id="' + id + '" title="Delete"><span class="material-symbols-outlined">delete</span>Delete</button>' +
          '</td></tr>';
      });
      reinitExpand('teacher');
      attachDeleteHandlers(tbody, EduFirebase.teachers, renderTeacherList, 'teacher');
    }).catch(function (err) { tbody.innerHTML = errorRow(7, err); console.error(err); });

    // Search filter (header search)
    var headerSearch = document.querySelector('.admin-header .admin-search input');
    if (headerSearch) wireTableSearch(headerSearch, tbody);
  }

  function renderExamListFiltered(filters) {
    filters = filters || {};
    var tbody = document.getElementById('examTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(7);

    var q = (filters.q || '').toLowerCase();
    var batchId = filters.batchId || '';
    var subject = (filters.subject || '').toLowerCase();
    var status = (filters.status || '').toLowerCase();

    var getAll = window.__examsAll
      ? Promise.resolve(window.__examsAll)
      : EduFirebase.exams.getAll().then(function (snap) {
          var arr = [];
          snap.forEach(function (d) { arr.push({ id: d.id, data: d.data() }); });
          window.__examsAll = arr;
          return arr;
        });

    getAll.then(function (all) {
      var filtered = all.filter(function (it) {
        var e = it.data || {};
        if (batchId && String(e.batchId || '') !== String(batchId)) return false;
        if (subject && String(e.subject || '').toLowerCase() !== subject) return false;
        if (status && String(e.status || '').toLowerCase() !== status) return false;
        var text = ((e.name || '') + ' ' + (e.batch || '') + ' ' + (e.subject || '') + ' ' + (e.date || '') + ' ' + (e.status || '')).toLowerCase();
        if (q && text.indexOf(q) === -1) return false;
        return true;
      });

      tbody.innerHTML = '';
      if (!filtered.length) { tbody.innerHTML = emptyRow(7, 'No exams match your filters.'); return; }

      filtered.sort(function (a, b) {
        var ta = a.data.createdAt ? a.data.createdAt.toMillis() : 0;
        var tb = b.data.createdAt ? b.data.createdAt.toMillis() : 0;
        return tb - ta;
      });

      filtered.forEach(function (item) {
        var e = item.data; var id = item.id;
        var statusClass = (e.status || 'upcoming').toLowerCase();
        tbody.innerHTML += '<tr>' +
          '<td class="exam-col-name">' + esc(e.name || '-') + '</td>' +
          '<td class="exam-col-batch">' + esc(e.batch || '-') + '</td>' +
          '<td class="exam-col-subject">' + esc(e.subject || '-') + '</td>' +
          '<td class="exam-col-date">' + esc(e.date || '-') + '</td>' +
          '<td class="exam-col-marks">' + esc(e.fullMarks || '-') + '</td>' +
          '<td class="exam-col-status"><span class="exam-status-badge ' + statusClass + '">' + esc(e.status || 'Upcoming') + '</span></td>' +
          '<td class="exam-col-actions">' +
            '<a href="marksInput.html?id=' + id + '" class="exam-action-btn" title="Enter Marks"><span class="material-symbols-outlined">edit</span>Edit</a>' +
            '<button class="exam-action-btn exam-action-expand" title="Expand"><span class="material-symbols-outlined">unfold_more</span>Expand</button>' +
            '<button class="exam-action-btn delete" data-id="' + id + '" title="Delete"><span class="material-symbols-outlined">delete</span>Delete</button>' +
          '</td></tr>';
      });
      reinitExpand('exam');
      attachDeleteHandlers(tbody, EduFirebase.exams, function () { renderExamListFiltered(filters); }, 'exam');

      // Search filter (header search)
      var headerSearch = document.querySelector('.admin-header .admin-search input');
      if (headerSearch) wireTableSearch(headerSearch, tbody);
    }).catch(function (err) { tbody.innerHTML = errorRow(7, err); console.error(err); });
  }

  function renderExamList() {
    var tbody = document.getElementById('examTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(7);
    EduFirebase.exams.getAll().then(function (snap) {
      tbody.innerHTML = '';
      if (snap.empty) { tbody.innerHTML = emptyRow(7, 'No exams yet. <a href="createExam.html">Schedule the first exam</a>'); return; }
      sortByCreatedAt(snap).forEach(function (item) {
        var e = item.data; var id = item.id;
        var statusClass = (e.status || 'upcoming').toLowerCase();
        tbody.innerHTML += '<tr>' +
          '<td class="exam-col-name">' + esc(e.name || '-') + '</td>' +
          '<td class="exam-col-batch">' + esc(e.batch || '-') + '</td>' +
          '<td class="exam-col-subject">' + esc(e.subject || '-') + '</td>' +
          '<td class="exam-col-date">' + esc(e.date || '-') + '</td>' +
          '<td class="exam-col-marks">' + esc(e.fullMarks || '-') + '</td>' +
          '<td class="exam-col-status"><span class="exam-status-badge ' + statusClass + '">' + esc(e.status || 'Upcoming') + '</span></td>' +
          '<td class="exam-col-actions">' +
            '<a href="marksInput.html?id=' + id + '" class="exam-action-btn" title="Enter Marks"><span class="material-symbols-outlined">edit</span>Edit</a>' +
            '<button class="exam-action-btn exam-action-expand" title="Expand"><span class="material-symbols-outlined">unfold_more</span>Expand</button>' +
            '<button class="exam-action-btn delete" data-id="' + id + '" title="Delete"><span class="material-symbols-outlined">delete</span>Delete</button>' +
          '</td></tr>';
      });
      reinitExpand('exam');
      attachDeleteHandlers(tbody, EduFirebase.exams, renderExamList, 'exam');
    }).catch(function (err) { tbody.innerHTML = errorRow(7, err); console.error(err); });
  }

  function renderDueFeesList() {
    var tbody = document.getElementById('duefeesTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(8);
    var monthKey = getCurrentMonthKey();
    var monthLabel = getCurrentMonthLabel();
    var mode = new URLSearchParams(window.location.search).get('mode') || '';
    var pagInfo = document.getElementById('duefeesPagInfo');
    var btnPrev = document.getElementById('duefeesPagPrev');
    var btnNext = document.getElementById('duefeesPagNext');
    var pageSize = 5;
    window.__duefeesPageDue = window.__duefeesPageDue || 0;
    window.__duefeesPagePaid = window.__duefeesPagePaid || 0;

    Promise.all([
      db.collection('students').orderBy('createdAt', 'desc').get(),
      EduFirebase.fees.getByMonthKey(monthKey).catch(function () { return { empty: true, forEach: function () {} }; })
    ]).then(function (res) {
      var studSnap = res[0];
      var feeSnap  = res[1];

      // paymentsByStudent[studentDocId] = { paidTotal, lastPaidAt, lastMethod, lastPaidBy }
      var paymentsByStudent = {};
      if (feeSnap && !feeSnap.empty) {
        feeSnap.forEach(function (doc) {
          var f = doc.data();
          var sid = f.studentId;
          if (!sid) return;
          if (!paymentsByStudent[sid]) paymentsByStudent[sid] = { paidTotal: 0, lastPaidAt: null, lastMethod: '', lastPaidBy: '' };
          paymentsByStudent[sid].paidTotal += (f.paid || 0);
          var t = f.paidAt && f.paidAt.toMillis ? f.paidAt.toMillis() : 0;
          var existing = paymentsByStudent[sid].lastPaidAt && paymentsByStudent[sid].lastPaidAt.toMillis ? paymentsByStudent[sid].lastPaidAt.toMillis() : 0;
          if (t >= existing) {
            paymentsByStudent[sid].lastPaidAt = f.paidAt || null;
            paymentsByStudent[sid].lastMethod = f.method || '';
            paymentsByStudent[sid].lastPaidBy = f.paidBy || '';
          }
        });
      }

      tbody.innerHTML = '';
      if (!studSnap || studSnap.empty) {
        tbody.innerHTML = emptyRow(8, 'No students yet. <a href="addStudent.html">Add the first student</a>');
        return;
      }

      var dueRows = '';
      var paidRows = '';
      var dueCount = 0;
      var paidCount = 0;
      var dueArr = [];
      var paidArr = [];

      studSnap.forEach(function (doc) {
        var s = doc.data();
        var sid = doc.id;
        var status = (s.status || 'Active').toLowerCase();
        if (status === 'inactive') return;

        var payable = parseFloat(s.monthlyFee || 0) || 0;
        var paidTotal = paymentsByStudent[sid] ? paymentsByStudent[sid].paidTotal : 0;
        var due = Math.max(0, payable - paidTotal);
        var batchDisplay = s.batchName || ((s.batches && s.batches.length && s.batches[0].batchName) ? s.batches[0].batchName : '-');
        var studentName = ((s.firstName || '') + ' ' + (s.lastName || '')).trim() || '-';

        if (due > 0) {
          dueCount++;
          var sc = paidTotal > 0 ? 'partial' : 'pending';
          var st = paidTotal > 0 ? 'Partial' : 'Pending';
          var rowHtml = '<tr>' +
            '<td class="duefees-col-name"><span class="duefees-student-cell">' + esc(studentName) + '</span></td>' +
            '<td class="duefees-col-batch">' + esc(batchDisplay) + '</td>' +
            '<td class="duefees-col-month">' + esc(monthLabel) + '</td>' +
            '<td class="duefees-col-payable">' + CURRENCY + esc(payable || '0') + '</td>' +
            '<td class="duefees-col-paid">' + CURRENCY + esc(paidTotal || '0') + '</td>' +
            '<td class="duefees-col-due">' + CURRENCY + esc(due || '0') + '</td>' +
            '<td class="duefees-col-status"><span class="duefees-status-badge ' + sc + '">' + esc(st) + '</span></td>' +
            '<td class="duefees-col-actions">' +
              '<button class="duefees-action-btn duefees-action-expand" title="Expand"><span class="material-symbols-outlined">unfold_more</span>Expand</button>' +
              '<a href="fee.html?studentId=' + esc(sid) + '" class="duefees-action-btn" title="Collect Fee"><span class="material-symbols-outlined">payments</span>Collect</a>' +
            '</td></tr>';
          dueArr.push(rowHtml);
        } else if (paidTotal > 0) {
          paidCount++;
          var info = paymentsByStudent[sid] || {};
          var dateStr = info.lastPaidAt && info.lastPaidAt.toDate ? info.lastPaidAt.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
          var prow = '<tr>' +
            '<td class="duefees-col-name"><span class="duefees-student-cell">' + esc(studentName) + '</span></td>' +
            '<td class="duefees-col-batch">' + esc(batchDisplay) + '</td>' +
            '<td class="duefees-col-month">' + esc(monthLabel) + '</td>' +
            '<td class="duefees-col-payable">' + CURRENCY + esc(payable || '0') + '</td>' +
            '<td class="duefees-col-paid">' + CURRENCY + esc(paidTotal || '0') + '</td>' +
            '<td class="duefees-col-due">' + CURRENCY + '0</td>' +
            '<td class="duefees-col-status"><span class="duefees-status-badge paid">Paid</span></td>' +
            '<td class="duefees-col-actions" style="text-align:right;">' +
              '<span style="color:var(--slate-500);font-size:.8rem;">' + esc((info.lastPaidBy || '')) + '</span>' +
              '<span style="color:var(--slate-400);font-size:.75rem;display:block;">' + esc(dateStr) + '</span>' +
            '</td></tr>';
          paidArr.push(prow);
        }
      });

      function renderTab(which) {
        var arr = which === 'paid' ? paidArr : dueArr;
        var page = which === 'paid' ? window.__duefeesPagePaid : window.__duefeesPageDue;
        var paged = paginateArray(arr, page, pageSize);
        if (which === 'paid') window.__duefeesPagePaid = paged.page;
        else window.__duefeesPageDue = paged.page;
        var html = paged.slice.join('') || emptyRow(8, (which === 'paid' ? 'No paid fees for ' : 'No dues for ') + esc(monthLabel) + '.');
        if (which === 'paid') window.__paidFeeRows = html;
        else window.__dueFeeRowsHtml = html;
        tbody.innerHTML = html;
        if (pagInfo) {
          var sIdx = arr.length ? (paged.start + 1) : 0;
          var eIdx = arr.length ? paged.end : 0;
          pagInfo.textContent = 'Showing ' + sIdx + '–' + eIdx + ' of ' + arr.length;
        }
        if (btnPrev) btnPrev.classList.toggle('disabled', paged.page === 0);
        if (btnNext) btnNext.classList.toggle('disabled', paged.page >= paged.pages - 1);
      }

      // Render default due tab
      renderTab('due');
      window.__renderDueFeesTab = renderTab;
      window.__duefeesExportDue = dueArr;
      window.__duefeesExportPaid = paidArr;

      if (btnPrev) btnPrev.onclick = function (e) {
        e.preventDefault();
        var isPaid = document.getElementById('duefeesTable') && document.getElementById('duefeesTable').classList.contains('paid-mode');
        if (isPaid) window.__duefeesPagePaid = Math.max(0, window.__duefeesPagePaid - 1);
        else window.__duefeesPageDue = Math.max(0, window.__duefeesPageDue - 1);
        renderTab(isPaid ? 'paid' : 'due');
        reinitExpand('duefees');
      };
      if (btnNext) btnNext.onclick = function (e) {
        e.preventDefault();
        var isPaid = document.getElementById('duefeesTable') && document.getElementById('duefeesTable').classList.contains('paid-mode');
        if (isPaid) window.__duefeesPagePaid = window.__duefeesPagePaid + 1;
        else window.__duefeesPageDue = window.__duefeesPageDue + 1;
        renderTab(isPaid ? 'paid' : 'due');
        reinitExpand('duefees');
      };

      reinitExpand('duefees');
    }).catch(function (err) {
      tbody.innerHTML = errorRow(8, err);
      console.error(err);
    });

    // Search filter (header search)
    var headerSearch = document.querySelector('.admin-header .admin-search input');
    if (headerSearch) wireTableSearch(headerSearch, tbody);
  }

  function exportDueFeesPdf() {
    try {
      if (!window.jspdf || !window.jspdf.jsPDF) {
        showToast('PDF library not loaded. Please refresh and try again.', 'error');
        return;
      }
      var isPaid = document.getElementById('duefeesTable') && document.getElementById('duefeesTable').classList.contains('paid-mode');
      var monthLabel = getCurrentMonthLabel();
      var title = isPaid ? ('Paid Fees - ' + monthLabel) : ('Due Fees - ' + monthLabel);

      var rows = [];
      var tbody = document.getElementById('duefeesTableBody');
      if (tbody) {
        tbody.querySelectorAll('tr').forEach(function (tr) {
          var cells = tr.querySelectorAll('td');
          if (!cells || !cells.length) return;
          // Skip empty/loading rows
          var first = (cells[0].textContent || '').trim().toLowerCase();
          if (first === 'loading…' || first.indexOf('no ') === 0) return;
          var row = [];
          cells.forEach(function (td, idx) {
            // Only keep the main data columns (skip action text)
            if (idx > 6) return;
            var txt = (td.textContent || '').replace(/\s+/g, ' ').trim();
            // Replace currency symbol with ASCII so PDF font renders correctly
            txt = txt.replace(/৳/g, 'Tk ');
            row.push(txt);
          });
          rows.push(row);
        });
      }

      if (!rows.length) {
        showToast('No rows to export.', 'error');
        return;
      }

      var doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      var pageW = doc.internal.pageSize.getWidth();
      var margin = 40;
      var y = 40;
      doc.setFontSize(16);
      doc.text('EduManage - Coaching Center System', margin, y);
      y += 16;
      doc.setFontSize(11);
      doc.text('Developed by Golam Azizul Hakim Prachurjyo', margin, y);
      y += 18;
      doc.setFontSize(13);
      doc.text(title, margin, y);
      y += 16;
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text('Generated: ' + new Date().toLocaleString(), margin, y);
      doc.setTextColor(0);
      y += 18;

      // Determine headers from table
      var headers = [];
      var thead = document.querySelector('#duefeesTable thead tr');
      if (thead) {
        thead.querySelectorAll('th').forEach(function (th) { headers.push((th.textContent || '').replace(/\s+/g, ' ').trim()); });
      }
      // Column widths (simple equal widths)
      var colCount = Math.max(headers.length, rows[0].length);
      var usableW = pageW - margin * 2;
      var colW = usableW / colCount;

      function drawRow(cols, isHeader) {
        var x = margin;
        var rowH = isHeader ? 18 : 16;
        if (y + rowH > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          y = margin;
        }
        doc.setFontSize(isHeader ? 10 : 9);
        doc.setFont(undefined, isHeader ? 'bold' : 'normal');
        cols.slice(0, colCount).forEach(function (c) {
          var txt = String(c || '');
          doc.text(txt.substring(0, 40), x, y);
          x += colW;
        });
        y += rowH;
        doc.setFont(undefined, 'normal');
      }

      if (headers.length) drawRow(headers, true);
      rows.forEach(function (r) { drawRow(r, false); });

      doc.save((isPaid ? 'paid-fees-' : 'due-fees-') + getCurrentMonthKey() + '.pdf');
    } catch (e) {
      console.error(e);
      showToast('Export failed. Check console.', 'error');
    }
  }

  /* ===================== FORM HANDLERS ===================== */

  // ── helpers shared by all edit-aware form handlers ─────────────────────────
  function setEditHeadings(titleSel, subtitleSel, headerH2, noun) {
    var t = document.querySelector(titleSel);       if (t) t.textContent = 'Edit ' + noun;
    var s = document.querySelector(subtitleSel);    if (s) s.textContent = 'Update the ' + noun.toLowerCase() + '\'s information.';
    var h = document.querySelector('.admin-header h2'); if (h) h.textContent = 'Edit ' + noun;
  }

  function handleAddStudentForm() {
    var form   = document.getElementById('addStudentForm');
    if (!form) return;
    var editId = new URLSearchParams(window.location.search).get('id');

    if (editId) {
      setEditHeadings('.add-student-title', '.add-student-subtitle', null, 'Student');
      var submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.innerHTML = '<span class="material-symbols-outlined">save</span> Update Student';

      // Fetch existing data, then populate batch dropdown pre-selecting the saved batch
      db.collection('students').doc(editId).get().then(function (doc) {
        if (!doc.exists) { showToast('Student not found.', 'error'); return; }
        var s = doc.data();
        setVal('studentFirstName',    s.firstName);
        setVal('studentLastName',     s.lastName);
        setVal('studentGuardianName', s.guardianName);
        setVal('studentPhone',        s.phone);
        setVal('studentAddress',      s.address);
        setVal('studentGrade',        s.grade);
        setVal('studentAdmissionDate',s.admissionDate);
        setVal('studentMonthlyFee',   s.monthlyFee);
        setVal('studentEmail',        s.email);
        var loginCb = document.getElementById('studentLoginEnabled');
        if (loginCb) loginCb.checked = !!s.loginEnabled;
        populateBatchDropdown('studentBatch', s.batchId);
      });
    } else {
      populateBatchDropdown('studentBatch');
    }

    // Auto-fill monthly fee when batch selection changes
    document.getElementById('studentBatch') && document.getElementById('studentBatch')
      .addEventListener('change', function () {
        var parts = this.value.split('|');
        if (parts[2]) setVal('studentMonthlyFee', parts[2]);
      });
    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'studentBatch') {
        var parts = e.target.value.split('|');
        if (parts[2]) setVal('studentMonthlyFee', parts[2]);
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn  = form.querySelector('[type="submit"]');
      var orig = btn ? btn.textContent : '';
      var loginEnabled = document.getElementById('studentLoginEnabled') && document.getElementById('studentLoginEnabled').checked;
      var emailVal = val('studentEmail');
      var pwdVal   = val('studentPassword');

      if (loginEnabled && !emailVal) {
        showToast('Please enter an email when enabling student login.', 'error');
        return;
      }
      if (loginEnabled && !editId && !pwdVal) {
        showToast('Please set a password (min 6 characters) for student login.', 'error');
        return;
      }
      if (loginEnabled && editId && pwdVal && pwdVal.length < 6) {
        showToast('Password must be at least 6 characters.', 'error');
        return;
      }

      if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
      if (!requireDb(btn, orig)) return;

      var batchParts = val('studentBatch').split('|');
      var data = {
        firstName:     val('studentFirstName'),
        lastName:      val('studentLastName'),
        guardianName:  val('studentGuardianName'),
        phone:         val('studentPhone'),
        address:       val('studentAddress'),
        grade:         val('studentGrade'),
        admissionDate: val('studentAdmissionDate'),
        batchId:       batchParts[0] || '',
        batchName:     batchParts[1] || '',
        monthlyFee:    parseFloat(val('studentMonthlyFee')) || 0,
        email:         loginEnabled ? emailVal.trim().toLowerCase() : '',
        loginEnabled:  !!loginEnabled
      };

      var save = function (dataToSave) {
        var op = editId
          ? EduFirebase.students.update(editId, dataToSave)
          : EduFirebase.students.add(Object.assign(dataToSave, { status: 'Active' }));
        op.then(function () {
            showToast('Student saved successfully.', 'success');
            window.location.href = 'studentlist.html';
          })
          .catch(function (err) {
            showToast('Error: ' + err.message, 'error');
            if (btn) { btn.disabled = false; btn.textContent = orig; }
          });
      };

      if (loginEnabled && pwdVal) {
        hashPassword(pwdVal).then(function (passwordHash) {
          data.passwordHash = passwordHash;
          save(data);
        });
      } else if (loginEnabled && editId) {
        db.collection('students').doc(editId).get().then(function (doc) {
          if (doc.exists && doc.data().passwordHash) data.passwordHash = doc.data().passwordHash;
          save(data);
        });
      } else {
        data.passwordHash = '';
        save(data);
      }
    });
  }

  function handleAddBatchForm() {
    var form   = document.getElementById('addBatchForm');
    if (!form) return;
    var editId = new URLSearchParams(window.location.search).get('id');

    if (editId) {
      setEditHeadings('.add-batch-form-header h3', '.add-batch-form-header p', null, 'Batch');
      var submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.textContent = 'Update Batch';

      db.collection('batches').doc(editId).get().then(function (doc) {
        if (!doc.exists) { showToast('Batch not found.', 'error'); return; }
        var b = doc.data();
        setVal('batchName',        b.name);
        setVal('batchSubject',     b.subject);
        setVal('batchRoom',        b.room);
        setVal('batchStartTime',   b.startTime);
        setVal('batchEndTime',     b.endTime);
        setVal('batchMaxStudents', b.maxStudents);
        setVal('batchMonthlyFee',  b.monthlyFee);
        setVal('batchStatus',      b.status);
        // Pre-tick days checkboxes
        var savedDays = (b.days || '').split(',').map(function (d) { return d.trim(); });
        form.querySelectorAll('input[name="days"]').forEach(function (cb) {
          cb.checked = savedDays.indexOf(cb.value) !== -1;
        });
        // Populate teacher dropdown with pre-selection
        populateTeacherDropdown('batchTeacher', b.teacherId);
      });
    } else {
      populateTeacherDropdown('batchTeacher');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn  = form.querySelector('[type="submit"]');
      var orig = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
      if (!requireDb(btn, orig)) return;

      var teacherParts = val('batchTeacher').split('|');
      var checkedDays  = [];
      form.querySelectorAll('input[name="days"]:checked').forEach(function (cb) { checkedDays.push(cb.value); });

      var data = {
        name:        val('batchName'),
        subject:     val('batchSubject'),
        teacherId:   teacherParts[0] || '',
        teacher:     teacherParts[1] || val('batchTeacher'),
        room:        val('batchRoom'),
        days:        checkedDays.join(', '),
        startTime:   val('batchStartTime'),
        endTime:     val('batchEndTime'),
        maxStudents: parseInt(val('batchMaxStudents')) || 0,
        monthlyFee:  parseFloat(val('batchMonthlyFee')) || 0,
        status:      val('batchStatus') || 'Active'
      };

      var op = editId
        ? EduFirebase.batches.update(editId, data)
        : EduFirebase.batches.add(data);

      op.then(function () {
          showToast('Batch saved successfully.', 'success');
          window.location.href = 'batchlist.html';
        })
        .catch(function (err) {
          showToast('Error: ' + err.message, 'error');
          if (btn) { btn.disabled = false; btn.textContent = orig; }
        });
    });
  }

  function handleAddTeacherForm() {
    var form   = document.getElementById('addTeacherForm');
    if (!form) return;
    var editId = new URLSearchParams(window.location.search).get('id');

    if (editId) {
      setEditHeadings('.add-teacher-title', '.add-teacher-subtitle', null, 'Teacher');
      var submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.textContent = 'Update Teacher Profile';
      // Also update the top-right save button
      var topBtn = document.querySelector('.add-teacher-btn-save');
      if (topBtn) topBtn.textContent = 'Update Teacher Profile';

      db.collection('teachers').doc(editId).get().then(function (doc) {
        if (!doc.exists) { showToast('Teacher not found.', 'error'); return; }
        var t = doc.data();
        setVal('teacherName',          t.name);
        setVal('teacherDob',           t.dob);
        setVal('teacherGender',        t.gender);
        setVal('teacherPhone',         t.phone);
        setVal('teacherEmail',         t.email);
        setVal('teacherAddress',       t.address);
        setVal('teacherSubject',       t.subject);
        setVal('teacherQualification', t.qualification);
        setVal('teacherExperience',    t.experience);
        setVal('teacherJoinDate',      t.joinDate);
        setVal('teacherSalary',        t.salary);
        setVal('teacherUsername',      t.username);
      });
    }

    // Wire top "Save" button to trigger form submit
    var topSaveBtn = document.querySelector('.add-teacher-btn-save');
    if (topSaveBtn) topSaveBtn.addEventListener('click', function () { form.requestSubmit(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn  = form.querySelector('[type="submit"]');
      var orig = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
      if (!requireDb(btn, orig)) return;

      var data = {
        name:          val('teacherName'),
        dob:           val('teacherDob'),
        gender:        val('teacherGender'),
        phone:         val('teacherPhone'),
        email:         val('teacherEmail'),
        address:       val('teacherAddress'),
        subject:       val('teacherSubject'),
        qualification: val('teacherQualification'),
        experience:    parseInt(val('teacherExperience')) || 0,
        joinDate:      val('teacherJoinDate'),
        salary:        val('teacherSalary'),
        username:      val('teacherUsername')
      };

      var op = editId
        ? EduFirebase.teachers.update(editId, data)
        : EduFirebase.teachers.add(Object.assign(data, { status: 'Active' }));

      op.then(function () {
          showToast('Teacher saved successfully.', 'success');
          window.location.href = 'teacherlist.html';
        })
        .catch(function (err) {
          showToast('Error: ' + err.message, 'error');
          if (btn) { btn.disabled = false; btn.textContent = orig; }
        });
    });
  }

  function handleCreateExamForm() {
    var form = document.getElementById('createExamForm');
    if (!form) return;

    // Populate batch dropdown in exam form
    populateBatchDropdown('examBatch');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      var orig = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
      if (!requireDb(btn, orig)) return;

      var batchVal   = val('examBatch');
      var batchParts = batchVal.split('|');
      var batchId    = batchParts[0] || '';
      var batchName  = batchParts[1] || batchVal;

      EduFirebase.exams.add({
        name:         val('examName'),
        batchId:      batchId,
        batch:        batchName,
        subject:      val('examSubject'),
        date:         val('examDate'),
        startTime:    val('examStartTime'),
        endTime:      val('examEndTime'),
        fullMarks:    parseInt(val('examFullMarks')) || 0,
        passMarks:    parseInt(val('examPassMarks')) || 0,
        instructions: val('examInstructions'),
        status:       'Upcoming'
      })
      .then(function () {
        showToast('Exam created successfully.', 'success');
        window.location.href = 'exam.html';
      })
      .catch(function (err) {
        showToast('Error saving exam: ' + err.message, 'error');
        if (btn) { btn.disabled = false; btn.textContent = orig; }
      });
    });
  }

  function handleFeeForm() {
    var form = document.getElementById('feeForm');
    if (!form) return;

    // Prefill from student + existing fees
    var params = new URLSearchParams(window.location.search);
    var studentId = params.get('studentId');
    // Default month = current calendar month (used by due/paid list computation)
    var currentMonthKey = getCurrentMonthKey();
    var currentMonthLabel = getCurrentMonthLabel();
    var monthSelect = document.getElementById('feeMonth');
    var monthKeyEl = document.getElementById('feeMonthKey');
    if (monthSelect) {
      // ensure current month exists as an option
      var hasOpt = false;
      Array.from(monthSelect.options || []).forEach(function (o) { if (o.value === currentMonthLabel) hasOpt = true; });
      if (!hasOpt) {
        var opt = document.createElement('option');
        opt.value = currentMonthLabel;
        opt.textContent = currentMonthLabel;
        monthSelect.insertBefore(opt, monthSelect.firstChild);
      }
      monthSelect.value = currentMonthLabel;
    }
    if (monthKeyEl) monthKeyEl.value = currentMonthKey;

    if (studentId && db) {
      // Load student basic info
      db.collection('students').doc(studentId).get().then(function (doc) {
        if (!doc.exists) return;
        var s = doc.data();
        var fullName = (s.firstName || '') + ' ' + (s.lastName || '');
        var titleEl = document.getElementById('feeStudentTitle');
        var metaEl  = document.getElementById('feeStudentMeta');
        var viewLink = document.getElementById('feeViewProfileLink');
        if (titleEl) titleEl.textContent = fullName || 'Student';
        var meta = [];
        if (s.studentId) meta.push('Student ID: ' + s.studentId);
        if (s.grade) meta.push('Class ' + s.grade);
        if (s.batchName) meta.push(s.batchName);
        if (metaEl) metaEl.textContent = meta.join(' • ') || '';
        if (viewLink) viewLink.href = 'adminStudentProfile.html?id=' + studentId;
        var hiddenName = document.getElementById('feeStudentName');
        if (hiddenName) hiddenName.value = fullName || (s.studentId || 'Student');
        var hiddenPayable = document.getElementById('feePayable');
        if (hiddenPayable) hiddenPayable.value = s.monthlyFee || 0;
      }).catch(function () {});

      // Load fee stats + history
      EduFirebase.fees.getByStudent(studentId).then(function (snap) {
        var history = [];
        snap.forEach(function (doc) {
          var f = doc.data();
          history.push({ paidAt: f.paidAt, month: f.month, method: f.method, paid: f.paid });
        });
        history.sort(function (a, b) {
          var ta = a.paidAt && a.paidAt.toMillis ? a.paidAt.toMillis() : 0;
          var tb = b.paidAt && b.paidAt.toMillis ? b.paidAt.toMillis() : 0;
          return tb - ta;
        });
        history = history.slice(0, 3);
        var rows = '';
        history.forEach(function (h) {
          var dateStr = h.paidAt && h.paidAt.toDate ? h.paidAt.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
          rows += '<tr>' +
            '<td>' + esc(dateStr) + '</td>' +
            '<td>' + esc(h.month || '-') + '</td>' +
            '<td>' + esc((h.method || '').toUpperCase()) + '</td>' +
            '<td style="text-align:right;">' + CURRENCY + esc(h.paid || 0) + '</td>' +
            '</tr>';
        });
        var histBody = document.getElementById('feeHistoryBody');
        if (histBody) histBody.innerHTML = rows || '<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--slate-400)">No payment history yet.</td></tr>';
      }).catch(function () {});

      // Compute current month due = monthly fee - paid this month
      Promise.all([
        db.collection('students').doc(studentId).get(),
        EduFirebase.fees.getByStudentAndMonthKey(studentId, currentMonthKey).catch(function () { return { empty: true, forEach: function () {} }; })
      ]).then(function (res) {
        var sDoc = res[0];
        var feeSnap = res[1];
        if (!sDoc.exists) return;
        var s = sDoc.data();
        var payable = parseFloat(s.monthlyFee || 0) || 0;
        var paidTotal = 0;
        if (feeSnap && !feeSnap.empty) {
          feeSnap.forEach(function (d) { paidTotal += (d.data().paid || 0); });
        }
        var dueThisMonth = Math.max(0, payable - paidTotal);
        var dueEl = document.getElementById('feeTotalDue');
        var unpaidEl = document.getElementById('feeUnpaidMonths');
        if (dueEl) dueEl.textContent = CURRENCY + dueThisMonth.toLocaleString();
        if (unpaidEl) unpaidEl.textContent = dueThisMonth > 0 ? currentMonthLabel : '—';
        // Prefill amount with remaining due for convenience
        var amtEl = document.getElementById('feeAmount');
        if (amtEl && !amtEl.value) amtEl.value = dueThisMonth ? String(dueThisMonth) : '';
      }).catch(function () {});
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      var orig = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
      if (!requireDb(btn, orig)) return;
      var method  = form.querySelector('input[name="method"]:checked');
      var paid    = parseFloat(val('feeAmount')) || 0;
      var payable = parseFloat(val('feePayable')) || paid;
      var paidBy  = (val('feePaidBy') || '').trim();
      if (!paidBy) {
        showToast('Paid By is required.', 'error');
        if (btn) { btn.disabled = false; btn.textContent = orig; }
        return;
      }
      EduFirebase.fees.add({
        studentId:   new URLSearchParams(window.location.search).get('studentId') || 'unknown',
        studentName: val('feeStudentName') || 'Student',
        month:       val('feeMonth') || currentMonthLabel,
        monthKey:    val('feeMonthKey') || currentMonthKey,
        payable:     payable,
        paid:        paid,
        due:         Math.max(0, payable - paid),
        method:      method ? method.value : 'cash',
        paidBy:      paidBy,
        notes:       val('feeNotes'),
        status:      paid >= payable ? 'Paid' : 'Partial'
      })
      .then(function () {
        showToast('Payment saved successfully!', 'success');
        window.location.href = 'dewfeelist.html';
      })
      .catch(function (err) {
        showToast('Error saving payment: ' + err.message, 'error');
        if (btn) { btn.disabled = false; }
      });
    });
  }

  /* ===================== ATTENDANCE PAGE ===================== */

  function handleAttendancePage() {
    var batchSel  = document.getElementById('batchSelect');
    var dateSel   = document.getElementById('dateSelect');
    var loadBtn   = document.getElementById('loadStudentsBtn');
    var saveBtn   = document.getElementById('saveAttendance');
    var markAllBtn = document.getElementById('markAllPresent');

    if (!batchSel) return;

    // Default date = today
    if (dateSel && !dateSel.value) {
      dateSel.value = new Date().toISOString().split('T')[0];
    }

    // Populate batch dropdown
    EduFirebase.batches.getAll().then(function (snap) {
      batchSel.innerHTML = '<option value="">Select Batch</option>';
      snap.forEach(function (doc) {
        var b = doc.data();
        var opt = document.createElement('option');
        opt.value = doc.id + '|' + (b.name || '');
        opt.textContent = (b.name || '-') + (b.subject ? ' – ' + b.subject : '');
        batchSel.appendChild(opt);
      });
    });

    if (loadBtn) {
      loadBtn.addEventListener('click', function () { loadAttendanceStudents(); });
    }

    // Auto-load when batch + date are both filled
    function tryAutoLoad() {
      if (batchSel.value && dateSel && dateSel.value) loadAttendanceStudents();
    }
    batchSel.addEventListener('change', tryAutoLoad);
    if (dateSel) dateSel.addEventListener('change', tryAutoLoad);

    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        document.querySelectorAll('.att-radio[value="present"]').forEach(function (r) { r.checked = true; });
        updateAttendanceSummary();
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', function () { doSaveAttendance(); });
    }
  }

  function loadAttendanceStudents() {
    var batchSel = document.getElementById('batchSelect');
    var dateSel  = document.getElementById('dateSelect');
    if (!batchSel || !batchSel.value) { showToast('Please select a batch.', 'error'); return; }
    if (!dateSel  || !dateSel.value)  { showToast('Please select a date.', 'error'); return; }

    var parts     = batchSel.value.split('|');
    var batchId   = parts[0];
    var batchName = parts[1] || '';
    var dateVal   = dateSel.value;

    var tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(3);

    EduFirebase.students.getByBatch(batchId).then(function (snap) {
      EduFirebase.attendance.get(batchId, dateVal).then(function (attDoc) {
        var saved = {};
        if (attDoc.exists) {
          (attDoc.data().records || []).forEach(function (r) { saved[r.studentId] = r.status; });
        }

        tbody.innerHTML = '';
        if (snap.empty) {
          tbody.innerHTML = emptyRow(3, 'No students in this batch. <a href="addStudent.html">Add students first</a>');
          updateAttendanceSummary();
          return;
        }

        var i = 1;
        snap.forEach(function (sDoc) {
          var s   = sDoc.data();
          var sId = sDoc.id;
          var defaultStatus = saved[sId] || 'present';
          var initials = ((s.firstName || '')[0] || '') + ((s.lastName || '')[0] || '');
          var name = esc((s.firstName || '') + ' ' + (s.lastName || ''));

          var tr = document.createElement('tr');
          tr.dataset.studentId   = sId;
          tr.dataset.studentName = (s.firstName || '') + ' ' + (s.lastName || '');
          tr.innerHTML =
            '<td>' + i + '</td>' +
            '<td><div class="attendance-student-cell"><div class="attendance-avatar">' + esc(initials.toUpperCase()) + '</div><span>' + name + '</span></div></td>' +
            '<td>' +
              '<div class="att-status-group">' +
                '<label class="att-label present"><input type="radio" class="att-radio" name="att-' + sId + '" value="present"' + (defaultStatus === 'present' ? ' checked' : '') + '><span>Present</span></label>' +
                '<label class="att-label late"><input type="radio" class="att-radio" name="att-' + sId + '" value="late"' + (defaultStatus === 'late' ? ' checked' : '') + '><span>Late</span></label>' +
                '<label class="att-label absent"><input type="radio" class="att-radio" name="att-' + sId + '" value="absent"' + (defaultStatus === 'absent' ? ' checked' : '') + '><span>Absent</span></label>' +
              '</div>' +
            '</td>';
          tbody.appendChild(tr);
          i++;
        });

        tbody.addEventListener('change', updateAttendanceSummary);
        updateAttendanceSummary();
      });
    }).catch(function (err) {
      tbody.innerHTML = errorRow(3, err);
      console.error(err);
    });
  }

  function updateAttendanceSummary() {
    var present = 0, late = 0, absent = 0;
    document.querySelectorAll('#attendanceTableBody tr[data-student-id]').forEach(function (row) {
      var checked = row.querySelector('.att-radio:checked');
      if (!checked) return;
      if (checked.value === 'present') present++;
      else if (checked.value === 'late') late++;
      else absent++;
    });
    var pEl = document.getElementById('presentCount');
    var lEl = document.getElementById('lateCount');
    var aEl = document.getElementById('absentCount');
    if (pEl) pEl.textContent = present;
    if (lEl) lEl.textContent = late;
    if (aEl) aEl.textContent = absent;
  }

  function doSaveAttendance() {
    var batchSel = document.getElementById('batchSelect');
    var dateSel  = document.getElementById('dateSelect');
    if (!batchSel || !batchSel.value) { showToast('Please select a batch.', 'error'); return; }
    if (!dateSel  || !dateSel.value)  { showToast('Please select a date.', 'error'); return; }

    var rows = document.querySelectorAll('#attendanceTableBody tr[data-student-id]');
    if (!rows.length) { showToast('No students loaded. Select batch and date first.', 'error'); return; }

    var parts     = batchSel.value.split('|');
    var batchId   = parts[0];
    var records   = [];
    rows.forEach(function (row) {
      var checked = row.querySelector('.att-radio:checked');
      records.push({ studentId: row.dataset.studentId, studentName: row.dataset.studentName, status: checked ? checked.value : 'absent' });
    });

    var btn = document.getElementById('saveAttendance');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }

    EduFirebase.attendance.save(batchId, dateSel.value, records)
      .then(function () {
        showToast('Attendance saved successfully!', 'success');
        if (btn) { btn.disabled = false; btn.innerHTML = '<span class="material-symbols-outlined">save</span> Save Attendance'; }
      })
      .catch(function (err) {
        showToast('Error saving attendance: ' + err.message, 'error');
        if (btn) { btn.disabled = false; btn.innerHTML = '<span class="material-symbols-outlined">save</span> Save Attendance'; }
      });
  }

  /* ===================== MARKS INPUT PAGE ===================== */

  function handleMarksPage() {
    var examId = new URLSearchParams(window.location.search).get('id');
    var main   = document.querySelector('.marks-input-main');
    if (!examId) {
      if (main) main.innerHTML = '<div style="padding:3rem;text-align:center;color:var(--slate-400)">No exam selected. <a href="exam.html">Go to Exams</a></div>';
      return;
    }

    EduFirebase.exams.getById(examId).then(function (doc) {
      if (!doc.exists) { showToast('Exam not found.', 'error'); window.location.href = 'exam.html'; return; }
      var exam = doc.data();

      // Update header
      var titleEl = document.getElementById('examTitle');
      var metaEl  = document.getElementById('examMeta');
      if (titleEl) titleEl.textContent = exam.name || 'Exam';
      if (metaEl) {
        metaEl.innerHTML =
          '<span class="marks-input-header-meta-item"><span class="material-symbols-outlined">groups</span><strong>Batch:</strong> ' + esc(exam.batch || '-') + '</span>' +
          '<span class="marks-input-header-meta-item"><span class="material-symbols-outlined">menu_book</span><strong>Subject:</strong> ' + esc(exam.subject || '-') + '</span>' +
          '<span class="marks-input-header-meta-item"><span class="material-symbols-outlined">calendar_today</span><strong>Date:</strong> ' + esc(exam.date || '-') + '</span>' +
          '<span class="marks-input-header-meta-item"><span class="material-symbols-outlined">edit_note</span><strong>Full Marks:</strong> ' + esc(exam.fullMarks || 0) + ' &nbsp;|&nbsp; Pass: ' + esc(exam.passMarks || 0) + '</span>';
      }

      // Load students from exam's batch
      if (exam.batchId) {
        loadMarksStudents(examId, exam);
      } else {
        var tbody = document.getElementById('marksTableBody');
        if (tbody) tbody.innerHTML = emptyRow(4, 'Batch not linked to this exam. <a href="exam.html">Go back</a>');
      }
    }).catch(function (err) {
      console.error(err);
      if (main) main.innerHTML = '<div style="padding:3rem;text-align:center;color:#ef4444">Error loading exam. Check console.</div>';
    });

    // Save button
    var saveBtn = document.querySelector('.marks-input-btn-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () { doSaveMarks(examId); });
    }
    var discardBtn = document.querySelector('.marks-input-btn-discard');
    if (discardBtn) {
      discardBtn.addEventListener('click', function () { window.location.href = 'exam.html'; });
    }
  }

  function loadMarksStudents(examId, exam) {
    var tbody = document.getElementById('marksTableBody');
    if (!tbody) return;
    tbody.innerHTML = loadingRow(4);

    EduFirebase.students.getByBatch(exam.batchId).then(function (snap) {
      EduFirebase.results.getByExam(examId).then(function (resDoc) {
        var savedMarks   = {};
        var savedRemarks = {};
        if (resDoc.exists) {
          (resDoc.data().results || []).forEach(function (r) {
            savedMarks[r.studentId]   = r.marks;
            savedRemarks[r.studentId] = r.remarks || '';
          });
        }

        tbody.innerHTML = '';
        if (snap.empty) { tbody.innerHTML = emptyRow(4, 'No students in this batch.'); return; }

        var totalEl = document.getElementById('marksTotal');
        var count = 0;
        snap.forEach(function (sDoc) {
          var s   = sDoc.data();
          var sId = sDoc.id;
          var initials = ((s.firstName || '')[0] || '') + ((s.lastName || '')[0] || '');
          var existMark   = savedMarks[sId]   !== undefined ? savedMarks[sId] : '';
          var existRemark = savedRemarks[sId] || '';

          var tr = document.createElement('tr');
          tr.dataset.studentId   = sId;
          tr.dataset.studentName = (s.firstName || '') + ' ' + (s.lastName || '');
          tr.innerHTML =
            '<td style="color:var(--primary);font-weight:600;">' + esc(s.studentId || '-') + '</td>' +
            '<td><div class="marks-input-student-cell"><div class="marks-input-student-avatar">' + esc(initials.toUpperCase()) + '</div><span>' + esc((s.firstName || '') + ' ' + (s.lastName || '')) + '</span></div></td>' +
            '<td style="text-align:center"><input class="marks-score-input" type="number" min="0" max="' + (exam.fullMarks || 100) + '" placeholder="—" value="' + existMark + '" style="width:5rem;text-align:center;" data-student-id="' + sId + '"/></td>' +
            '<td><input class="marks-remark-input" type="text" placeholder="Remark…" value="' + esc(existRemark) + '" data-student-id="' + sId + '"/></td>';
          tbody.appendChild(tr);
          count++;
        });
        if (totalEl) totalEl.textContent = count;
      });
    }).catch(function (err) {
      tbody.innerHTML = errorRow(4, err);
      console.error(err);
    });
  }

  function doSaveMarks(examId) {
    var saveBtn = document.querySelector('.marks-input-btn-save');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving…'; }

    EduFirebase.exams.getById(examId).then(function (doc) {
      var exam = doc.exists ? doc.data() : {};
      var results = [];

      document.querySelectorAll('#marksTableBody tr[data-student-id]').forEach(function (row) {
        var marksInput  = row.querySelector('.marks-score-input');
        var remarkInput = row.querySelector('.marks-remark-input');
        var marks    = parseFloat(marksInput ? marksInput.value : '') || 0;
        var remark   = remarkInput ? remarkInput.value.trim() : '';
        var fullMarks = exam.fullMarks || 100;
        var passMarks = exam.passMarks || 33;
        results.push({
          studentId:   row.dataset.studentId,
          studentName: row.dataset.studentName,
          marks:       marks,
          remarks:     remark,
          grade:       calculateGrade(marks, fullMarks),
          status:      marks >= passMarks ? 'Pass' : 'Fail'
        });
      });

      return EduFirebase.results.save({
        examId:    examId,
        examName:  exam.name || '',
        batchId:   exam.batchId || '',
        subject:   exam.subject || '',
        fullMarks: exam.fullMarks || 100,
        passMarks: exam.passMarks || 33,
        results:   results
      });
    })
    .then(function () {
      showToast('Results saved successfully!', 'success');
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '<span class="material-symbols-outlined">save</span> Save Results'; }
    })
    .catch(function (err) {
      showToast('Error saving results: ' + err.message, 'error');
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '<span class="material-symbols-outlined">save</span> Save Results'; }
    });
  }

  /* ===================== STUDENT PORTAL ===================== */

  function handleStudentPortal() {
    var studentDocId = getStudentIdForPortal();
    var main = document.querySelector('.student-portal-content');
    if (!studentDocId) {
      window.location.href = 'studentLogin.html';
      return;
    }
    if (window.location.search.indexOf('id=') === -1) {
      try { window.history.replaceState(null, '', 'studentPortal.html?id=' + studentDocId); } catch (e) {}
    }
    var isStudentView = !auth.currentUser;
    if (isStudentView) {
      var backLink = document.getElementById('spBackToStudents');
      var editLink = document.getElementById('spEditLink');
      var logoutLink = document.getElementById('spLogoutLink');
      if (backLink) backLink.style.display = 'none';
      if (editLink) editLink.style.display = 'none';
      if (logoutLink) {
        logoutLink.style.display = 'inline-flex';
        logoutLink.addEventListener('click', function (e) {
          e.preventDefault();
          try { localStorage.removeItem('studentId'); } catch (err) {}
          window.location.href = 'studentLogin.html';
        });
      }
      // Student sidebar: show only My Portal + Notices + Log out
      var portalUrl = 'studentPortal.html?id=' + studentDocId;
      var navAdmin = document.getElementById('spNavAdmin');
      var navStudent = document.getElementById('spNavStudent');
      if (navAdmin) navAdmin.style.display = 'none';
      if (navStudent) navStudent.style.display = 'block';
      var logoAdmin = document.getElementById('spLogoLinkAdmin');
      var logoStudent = document.getElementById('spLogoLinkStudent');
      var titleAdmin = document.getElementById('spTitleLinkAdmin');
      var titleStudent = document.getElementById('spTitleLinkStudent');
      if (logoAdmin) logoAdmin.style.display = 'none';
      if (logoStudent) { logoStudent.style.display = 'block'; logoStudent.href = portalUrl; }
      if (titleAdmin) titleAdmin.style.display = 'none';
      if (titleStudent) { titleStudent.style.display = 'block'; titleStudent.href = portalUrl; }
      var myPortalLink = document.getElementById('spNavMyPortal');
      if (myPortalLink) myPortalLink.href = portalUrl;
      // Notices nav: switch to Notices tab
      var noticesNavLink = document.getElementById('spNavNoticesLink');
      if (noticesNavLink) {
        noticesNavLink.addEventListener('click', function (e) {
          e.preventDefault();
          var tab = document.querySelector('.sp-tab[data-panel="spNotices"]');
          if (tab) tab.click();
        });
      }
      var navLogout = document.getElementById('spNavLogout');
      if (navLogout) {
        navLogout.addEventListener('click', function (e) {
          e.preventDefault();
          try { localStorage.removeItem('studentId'); } catch (err) {}
          window.location.href = 'studentLogin.html';
        });
      }
      // Hide admin-only header elements for student
      var userBlock = document.querySelector('.admin-header-right .admin-user');
      if (userBlock) userBlock.style.display = 'none';
      var notifBtn = document.querySelector('.admin-notification-btn');
      if (notifBtn) notifBtn.style.display = 'none';
    }

    // Load student core data
    db.collection('students').doc(studentDocId).get().then(function (doc) {
      if (!doc.exists) {
        if (main) main.innerHTML = '<div style="padding:3rem;text-align:center;color:#ef4444">Student not found. <a href="studentlist.html">Back to list</a></div>';
        return;
      }
      var s = doc.data();
      var fullName = (s.firstName || '') + ' ' + (s.lastName || '');
      var initials = ((s.firstName || '')[0] || '') + ((s.lastName || '')[0] || '');

      // Profile
      var nameEl    = document.getElementById('spName');
      var badgeEl   = document.getElementById('spBadge');
      var metaEl    = document.getElementById('spMeta');
      var avatarEl  = document.getElementById('spAvatar');
      var initEl    = document.getElementById('spInitials');
      if (nameEl)   nameEl.textContent  = fullName;
      if (badgeEl)  { badgeEl.textContent = s.status || 'Active'; badgeEl.className = 'student-portal-badge ' + (s.status || 'active').toLowerCase(); }
      if (metaEl)   metaEl.textContent  = (s.grade ? 'Class ' + s.grade : '') + (s.batchName ? ' • ' + s.batchName : '');
      if (initEl)   initEl.textContent  = initials.toUpperCase();

      // Quick stats
      setText('spStudentId',    s.studentId || '—');
      setText('spGrade',        s.grade ? 'Class ' + s.grade : '—');
      setText('spAdmission',    s.admissionDate || '—');

      // Contact info
      setText('spPhone',     s.phone     || '—');
      setText('spEmail',     s.email     || '—');
      setText('spGuardian',  s.guardianName || '—');
      setText('spAddress',   s.address   || '—');

      // Edit link
      var editLink = document.getElementById('spEditLink');
      if (editLink) editLink.href = 'addStudent.html?id=' + studentDocId;

      var allBatchIds = s.batchIds && s.batchIds.length ? s.batchIds : (s.batchId ? [s.batchId] : []);
      var batchDisplay = s.batches && s.batches.length ? s.batches.map(function (b) { return b.batchName; }).join(' • ') : (s.batchName || '—');
      setText('spBatch', batchDisplay);

      loadPortalFees(studentDocId, s);
      if (allBatchIds.length > 0) {
        loadPortalAttendance(studentDocId, allBatchIds);
        loadPortalResults(studentDocId, allBatchIds);
      }
      loadPortalNotices(allBatchIds);
    }).catch(function (err) {
      console.error(err);
    });
  }

  function handleAdminStudentProfile() {
    var params = new URLSearchParams(window.location.search);
    var studentDocId = params.get('id') || '';
    var main = document.querySelector('.student-portal-content');
    if (!studentDocId) {
      if (main) main.innerHTML = '<div style="padding:3rem;text-align:center;color:var(--slate-400)">No student selected. <a href="studentlist.html">Back to Students</a></div>';
      return;
    }

    // Load student core data
    db.collection('students').doc(studentDocId).get().then(function (doc) {
      if (!doc.exists) {
        if (main) main.innerHTML = '<div style="padding:3rem;text-align:center;color:#ef4444">Student not found. <a href="studentlist.html">Back to Students</a></div>';
        return;
      }
      var s = doc.data();
      var fullName = (s.firstName || '') + ' ' + (s.lastName || '');
      var initials = ((s.firstName || '')[0] || '') + ((s.lastName || '')[0] || '');

      // Profile
      var nameEl    = document.getElementById('spName');
      var badgeEl   = document.getElementById('spBadge');
      var metaEl    = document.getElementById('spMeta');
      var initEl    = document.getElementById('spInitials');
      if (nameEl)   nameEl.textContent  = fullName;
      if (badgeEl)  { badgeEl.textContent = s.status || 'Active'; badgeEl.className = 'sp-badge ' + ((s.status || 'active').toLowerCase() === 'inactive' ? 'inactive' : 'active'); }
      if (metaEl)   metaEl.textContent  = (s.grade ? 'Class ' + s.grade : '') + (s.batchName ? ' • ' + s.batchName : '');
      if (initEl)   initEl.textContent  = initials.toUpperCase();

      // Quick stats
      setText('spStudentId',    s.studentId || '—');
      setText('spGrade',        s.grade ? 'Class ' + s.grade : '—');
      setText('spAdmission',    s.admissionDate || '—');

      // Contact info
      setText('spPhone',     s.phone     || '—');
      setText('spEmail',     s.email     || '—');
      setText('spGuardian',  s.guardianName || '—');
      setText('spAddress',   s.address   || '—');

      // Edit link + Collect fee link
      var editLink = document.getElementById('spEditLink');
      if (editLink) editLink.href = 'addStudent.html?id=' + studentDocId;
      var collectLink = document.getElementById('spCollectFeeLink');
      if (collectLink) collectLink.href = 'fee.html?studentId=' + studentDocId;

      var allBatchIds = s.batchIds && s.batchIds.length ? s.batchIds : (s.batchId ? [s.batchId] : []);
      var batchDisplay = s.batches && s.batches.length ? s.batches.map(function (b) { return b.batchName; }).join(' • ') : (s.batchName || '—');
      setText('spBatch', batchDisplay);

      loadPortalFees(studentDocId, s);
      if (allBatchIds.length > 0) {
        loadPortalAttendance(studentDocId, allBatchIds);
        loadPortalResults(studentDocId, allBatchIds);
      }
      loadPortalNotices(allBatchIds);
    }).catch(function (err) {
      console.error(err);
      showToast('Error loading student profile.', 'error');
    });

    // Tabs
    var tabs = document.getElementById('spTabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('.sp-tab') : null;
        if (!btn) return;
        var panelId = btn.getAttribute('data-panel');
        document.querySelectorAll('.sp-tab').forEach(function (t) { t.classList.remove('active'); });
        document.querySelectorAll('.sp-panel').forEach(function (p) { p.classList.remove('active'); });
        btn.classList.add('active');
        var panel = document.getElementById(panelId);
        if (panel) panel.classList.add('active');
      });
    }
  }

  function loadPortalNotices(studentBatchIds) {
    EduFirebase.notices.getAll().then(function (snap) {
      var list = [];
      snap.forEach(function (doc) {
        var n = doc.data();
        var id = doc.id;
        if (n.targetType === 'all') list.push({ id: id, title: n.title, body: n.body, date: n.createdAt });
        else if (n.targetType === 'batches' && n.targetBatchIds && studentBatchIds.length) {
          var show = n.targetBatchIds.some(function (bid) { return studentBatchIds.indexOf(bid) !== -1; });
          if (show) list.push({ id: id, title: n.title, body: n.body, date: n.createdAt });
        }
      });
      list.sort(function (a, b) {
        var ta = a.date && a.date.toMillis ? a.date.toMillis() : 0;
        var tb = b.date && b.date.toMillis ? b.date.toMillis() : 0;
        return tb - ta;
      });
      var html = '';
      list.forEach(function (n) {
        var dateStr = n.date && n.date.toDate ? n.date.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
        html += '<div class="sp-notice-item"><h4>' + esc(n.title) + '</h4><p class="sp-notice-date">' + dateStr + '</p><p class="sp-notice-body">' + esc(n.body || '') + '</p></div>';
      });
      var el = document.getElementById('spNoticesBody');
      if (el) el.innerHTML = html || '<p style="color:var(--slate-400);margin:0">No notices for you.</p>';
    }).catch(function (err) { console.error(err); });
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function loadPortalFees(studentDocId, student) {
    var monthKey = getCurrentMonthKey();
    var payable = parseFloat(student && student.monthlyFee || 0) || 0;

    Promise.all([
      EduFirebase.fees.getByStudentAndMonthKey(studentDocId, monthKey).catch(function () { return { empty: true, forEach: function () {} }; }),
      EduFirebase.fees.getByStudent(studentDocId).catch(function () { return { empty: true, forEach: function () {} }; })
    ]).then(function (res) {
      var monthSnap = res[0];
      var allSnap = res[1];

      var paidThisMonth = 0;
      if (monthSnap && !monthSnap.empty) {
        monthSnap.forEach(function (d) { paidThisMonth += (d.data().paid || 0); });
      }
      var dueThisMonth = Math.max(0, payable - paidThisMonth);

      setText('spFeeTotalDue',  CURRENCY + dueThisMonth.toLocaleString());
      setText('spFeeTotalPaid', CURRENCY + paidThisMonth.toLocaleString());
      setText('spFeeOutstanding', CURRENCY + dueThisMonth.toLocaleString());

      // History table: show most recent payments (all time)
      var items = [];
      if (allSnap && !allSnap.empty) {
        allSnap.forEach(function (doc) {
          var f = doc.data();
          items.push(f);
        });
      }
      items.sort(function (a, b) {
        var ta = a.paidAt && a.paidAt.toMillis ? a.paidAt.toMillis() : 0;
        var tb = b.paidAt && b.paidAt.toMillis ? b.paidAt.toMillis() : 0;
        return tb - ta;
      });
      items = items.slice(0, 10);

      var rows = '';
      items.forEach(function (f) {
        var sc = (f.status || 'pending').toLowerCase();
        rows += '<tr>' +
          '<td>' + esc(f.month || '-') + '</td>' +
          '<td>' + CURRENCY + esc(f.payable || payable || '0') + '</td>' +
          '<td>' + CURRENCY + esc(f.paid    || '0') + '</td>' +
          '<td>' + CURRENCY + esc(f.due     || Math.max(0, (f.payable || payable || 0) - (f.paid || 0)) || '0') + '</td>' +
          '<td><span class="student-portal-fee-status ' + sc + '">' + esc(f.status || 'Pending') + '</span></td>' +
          '</tr>';
      });

      var tbody = document.getElementById('spFeeHistory');
      if (tbody) tbody.innerHTML = rows || '<tr><td colspan="5" style="text-align:center;color:var(--slate-400)">No payment records yet.</td></tr>';
    }).catch(function () {});
  }

  function loadPortalAttendance(studentDocId, batchIds) {
    var ids = Array.isArray(batchIds) ? batchIds : (batchIds ? [batchIds] : []);
    if (!ids.length) return;
    var promises = ids.map(function (bid) { return EduFirebase.attendance.getByBatch(bid); });
    Promise.all(promises).then(function (snaps) {
      var present = 0, late = 0, absent = 0;
      snaps.forEach(function (snap) {
        snap.forEach(function (doc) {
          var d = doc.data();
          (d.records || []).forEach(function (r) {
            if (r.studentId !== studentDocId) return;
            if (r.status === 'present') present++;
            else if (r.status === 'late') late++;
            else absent++;
          });
        });
      });
      var total = present + late + absent;
      var pct   = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
      setText('spAttPct',     pct + '%');
      setText('spAttPresent', present);
      setText('spAttLate',    late);
      setText('spAttAbsent',  absent);
      setText('spAttTotal',   total);
      var bar = document.getElementById('spAttBar');
      if (bar) bar.style.width = pct + '%';
    }).catch(function (err) { console.error('attendance:', err); });
  }

  function loadPortalResults(studentDocId, batchIds) {
    var ids = Array.isArray(batchIds) ? batchIds : (batchIds ? [batchIds] : []);
    if (!ids.length) { var tbody = document.getElementById('spResultsBody'); if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--slate-400)">No results recorded yet.</td></tr>'; return; }
    var promises = ids.map(function (bid) { return EduFirebase.results.getByBatch(bid); });
    Promise.all(promises).then(function (snaps) {
      var rows = '';
      snaps.forEach(function (snap) {
        snap.forEach(function (doc) {
          var r = doc.data();
          (r.results || []).forEach(function (entry) {
            if (entry.studentId !== studentDocId) return;
            var grade  = entry.grade  || calculateGrade(entry.marks, r.fullMarks);
            var status = entry.status || (entry.marks >= r.passMarks ? 'Pass' : 'Fail');
            rows += '<tr>' +
              '<td>' + esc(r.examName || '-') + '</td>' +
              '<td style="text-align:center">' + esc(entry.marks) + ' / ' + esc(r.fullMarks) + '</td>' +
              '<td style="text-align:center"><span class="exam-grade-badge ' + grade.toLowerCase().replace('+','p') + '">' + esc(grade) + '</span></td>' +
              '<td style="text-align:center"><span class="student-portal-result-status ' + status.toLowerCase() + '">' + esc(status) + '</span></td>' +
              '<td>' + esc(entry.remarks || '—') + '</td>' +
              '</tr>';
          });
        });
      });
      var tbody = document.getElementById('spResultsBody');
      if (tbody) tbody.innerHTML = rows || '<tr><td colspan="5" style="text-align:center;color:var(--slate-400)">No results recorded yet.</td></tr>';
    }).catch(function (err) { console.error('results:', err); });
  }

  /* ===================== STUDENT LOGIN (no Firebase Auth) ===================== */
  function getStudentIdForPortal() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    if (id) return id;
    try { return localStorage.getItem('studentId') || ''; } catch (e) { return ''; }
  }

  function handleStudentLoginPage() {
    var form = document.getElementById('studentLoginForm');
    var errorEl = document.getElementById('studentLoginError');
    if (!form) return;
    if (!db) {
      if (errorEl) { errorEl.textContent = 'Database not ready. Check Firebase config and refresh.'; errorEl.style.display = 'block'; }
      return;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (document.getElementById('studentLoginEmail') && document.getElementById('studentLoginEmail').value || '').trim().toLowerCase();
      var password = document.getElementById('studentLoginPassword') ? document.getElementById('studentLoginPassword').value : '';
      if (!email || !password) {
        if (errorEl) { errorEl.textContent = 'Please enter email and password.'; errorEl.style.display = 'block'; }
        return;
      }
      if (!window.crypto || !window.crypto.subtle) {
        if (errorEl) { errorEl.textContent = 'Student login needs a secure connection. Open this site via HTTPS or localhost (not file://).'; errorEl.style.display = 'block'; }
        return;
      }
      if (errorEl) errorEl.style.display = 'none';
      var btn = form.querySelector('[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }

      EduFirebase.students.getByEmail(email).then(function (snap) {
        if (snap.empty) {
          if (errorEl) { errorEl.textContent = 'Invalid email or password.'; errorEl.style.display = 'block'; }
          if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
          return;
        }
        var doc = snap.docs[0];
        var s = doc.data();
        if (!s.loginEnabled || !s.passwordHash) {
          if (errorEl) { errorEl.textContent = 'Login is not enabled for this account. Contact admin.'; errorEl.style.display = 'block'; }
          if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
          return;
        }
        hashPassword(password).then(function (hash) {
          if (hash !== s.passwordHash) {
            if (errorEl) { errorEl.textContent = 'Invalid email or password.'; errorEl.style.display = 'block'; }
            if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
            return;
          }
          try { localStorage.setItem('studentId', doc.id); } catch (err) {}
          window.location.href = 'studentPortal.html?id=' + doc.id;
        }).catch(function (hashErr) {
          if (errorEl) { errorEl.textContent = hashErr.message || 'Login failed. Try HTTPS or localhost.'; errorEl.style.display = 'block'; }
          if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
        });
      }).catch(function (err) {
        var msg = 'Error. Please try again.';
        if (err && err.code === 'permission-denied') {
          msg = 'Student login is blocked by database rules. Admin: In Firebase Console → Firestore → Rules, allow read on "students" for unauthenticated users (e.g. add: match /students/{id} { allow read: if true; allow write: if request.auth != null; })';
        } else if (err && err.message) {
          msg = err.message;
        }
        if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
        if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
      });
    });
  }

  /* ===================== NOTICE PAGE (ADMIN) ===================== */
  function handleNoticePage() {
    var form = document.getElementById('noticeForm');
    var listEl = document.getElementById('noticeListBody');
    var targetRadios = form && form.querySelectorAll('input[name="noticeTarget"]');
    var batchContainer = document.getElementById('noticeBatchCheckboxes');

    if (targetRadios && batchContainer) {
      targetRadios.forEach(function (r) {
        r.addEventListener('change', function () {
          batchContainer.style.display = r.value === 'batches' ? 'flex' : 'none';
          if (r.value === 'batches' && !batchContainer.querySelector('label')) populateNoticeBatchCheckboxes();
        });
      });
    }

    function populateNoticeBatchCheckboxes() {
      if (!batchContainer) return;
      batchContainer.innerHTML = '';
      EduFirebase.batches.getAll().then(function (snap) {
        snap.forEach(function (doc) {
          var b = doc.data();
          var lbl = document.createElement('label');
          lbl.style.cssText = 'display:inline-flex;align-items:center;gap:0.35rem;font-size:0.875rem;';
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'notice-batch-cb';
          cb.dataset.batchId = doc.id;
          lbl.appendChild(cb);
          lbl.appendChild(document.createTextNode(b.name || doc.id));
          batchContainer.appendChild(lbl);
        });
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var title = document.getElementById('noticeTitle') && document.getElementById('noticeTitle').value.trim();
        var body = document.getElementById('noticeBody') && document.getElementById('noticeBody').value.trim();
        if (!title) { showToast('Enter a title.', 'error'); return; }
        var targetAll = form.querySelector('input[name="noticeTarget"]:checked').value === 'all';
        var targetBatchIds = [];
        if (!targetAll && batchContainer) {
          batchContainer.querySelectorAll('.notice-batch-cb:checked').forEach(function (cb) {
            targetBatchIds.push(cb.dataset.batchId);
          });
        }
        var data = {
          title: title,
          body: body || '',
          targetType: targetAll ? 'all' : 'batches',
          targetBatchIds: targetBatchIds
        };
        EduFirebase.notices.add(data).then(function () {
          form.reset();
          if (batchContainer) { batchContainer.innerHTML = ''; batchContainer.style.display = 'none'; }
          showToast('Notice added.', 'success');
          renderNoticeList();
        }).catch(function (err) { showToast('Error: ' + err.message, 'error'); });
      });
    }

    function renderNoticeList() {
      if (!listEl) return;
      listEl.innerHTML = '<p style="color:var(--slate-400);margin:0">Loading…</p>';
      EduFirebase.notices.getAll().then(function (snap) {
        if (snap.empty) {
          listEl.innerHTML = '<p style="color:var(--slate-400);margin:0">No notices yet. Add one above.</p>';
          return;
        }
        var items = [];
        snap.forEach(function (doc) { items.push({ id: doc.id, data: doc.data() }); });
        items.sort(function (a, b) {
          var ta = a.data.createdAt ? a.data.createdAt.toMillis() : 0;
          var tb = b.data.createdAt ? b.data.createdAt.toMillis() : 0;
          return tb - ta;
        });
        listEl.innerHTML = '';
        items.forEach(function (item) {
          var n = item.data;
          var dateStr = n.createdAt && n.createdAt.toDate ? n.createdAt.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
          var targetLabel = n.targetType === 'all' ? 'All students' : 'Specific batches';
          var card = document.createElement('div');
          card.style.cssText = 'background:#fff;border-radius:0.75rem;box-shadow:var(--shadow);padding:1rem 1.25rem;display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;';
          card.innerHTML =
            '<div style="flex:1;min-width:0;">' +
              '<h4 style="margin:0 0 0.35rem;font-size:1rem;">' + esc(n.title) + '</h4>' +
              '<p style="font-size:0.75rem;color:var(--slate-400);margin:0 0 0.5rem;">' + dateStr + ' · ' + targetLabel + '</p>' +
              '<p style="font-size:0.875rem;color:var(--slate-600);margin:0;white-space:pre-wrap;">' + esc((n.body || '').slice(0, 200)) + (n.body && n.body.length > 200 ? '…' : '') + '</p>' +
            '</div>' +
            '<button type="button" class="notice-btn-icon delete-notice" data-id="' + item.id + '" title="Delete" style="flex-shrink:0;"><span class="material-symbols-outlined">delete</span></button>';
          listEl.appendChild(card);
          var btn = card.querySelector('.delete-notice');
          if (btn) {
            btn.addEventListener('click', function () {
              confirmCard({
                title: 'Delete notice?',
                message: 'This cannot be undone.',
                confirmText: 'Delete',
                cancelText: 'Cancel',
                danger: true
              }).then(function (ok) {
                if (!ok) return;
                EduFirebase.notices.delete(btn.dataset.id).then(function () {
                  showToast('Notice deleted.', 'success');
                  renderNoticeList();
                }).catch(function (err) { showToast(err.message, 'error'); });
              });
            });
          }
        });
      }).catch(function (err) { listEl.innerHTML = '<p style="color:#ef4444">Error loading notices.</p>'; });
    }

    renderNoticeList();
  }

  /* ===================== LOGIN PAGE ===================== */

  function handleLoginPage() {
    var form    = document.querySelector('.login-form');
    var errorEl = document.getElementById('loginError');
    if (!form) return;
    form.setAttribute('action', '#');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email    = document.getElementById('email').value.trim();
      var password = document.getElementById('password').value;
      var btn      = form.querySelector('.login-btn-submit');
      if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
      if (errorEl) errorEl.style.display = 'none';
      EduFirebase.signIn(email, password)
        .then(function () { prefetchCommon(); window.location.href = 'admindashboard.html'; })
        .catch(function (err) {
          var msg = (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found')
            ? 'Invalid email or password.' : err.message;
          if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; }
          else showToast(msg, 'error');
          if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
        });
    });
    var googleBtn = form.querySelector('.login-btn-google');
    if (googleBtn) {
      googleBtn.addEventListener('click', function () {
        EduFirebase.signInWithGoogle()
          .then(function () { prefetchCommon(); window.location.href = 'admindashboard.html'; })
          .catch(function (err) { showToast(err.message, 'error'); });
      });
    }
  }

  /* ===================== LOGOUT + AUTH GUARD ===================== */

  function wireLogoutLinks() {
    document.querySelectorAll('.admin-sidebar-footer a[href="index.html"], .admin-mobile-nav a[href="index.html"]')
      .forEach(function (link) {
        link.addEventListener('click', function (e) { e.preventDefault(); EduFirebase.signOut(); });
      });
  }

  // Warm the cache with teachers + batches in the background.
  // Safe to call multiple times — cache hit = zero network.
  function prefetchCommon() {
    EduFirebase.teachers.getAll().catch(function () {});
    EduFirebase.batches.getAll().catch(function () {});
  }

  function runAuthGuard(onAuthed) {
    var overlay = document.createElement('div');
    overlay.id  = 'authOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:8888;background:#f8fafc;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1rem;';
    overlay.innerHTML = '<span class="material-symbols-outlined" style="font-size:3rem;color:var(--primary,#6366f1)">lock</span><p style="color:#64748b;font-size:0.875rem">Checking session…</p>';
    document.body.appendChild(overlay);

    auth.onAuthStateChanged(function (user) {
      var ov = document.getElementById('authOverlay');
      if (ov) ov.remove();
      if (!user) { window.location.href = 'index.html'; return; }
      EduFirebase.updateUserInfoUI(user);
      wireLogoutLinks();
      initAdminNotifications();
      // Warm teacher + batch cache immediately after auth so dropdowns are instant
      prefetchCommon();
      if (onAuthed) onAuthed();
    });
  }

  function initAdminNotifications() {
    var notifBtn = document.querySelector('.admin-notification-btn');
    if (!notifBtn) return;

    var dot = notifBtn.querySelector('.admin-notification-dot');
    var dropdown = document.getElementById('adminNotifDropdown');
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.id = 'adminNotifDropdown';
      dropdown.className = 'admin-notif-dropdown';
      dropdown.style.display = 'none';
      dropdown.innerHTML =
        '<div class="admin-notif-header">' +
          '<h4 class="admin-notif-title">Notifications</h4>' +
          '<button type="button" class="admin-notif-close" aria-label="Close">' +
            '<span class="material-symbols-outlined">close</span>' +
          '</button>' +
        '</div>' +
        '<div class="admin-notif-list" id="adminNotifList">' +
          '<div class="admin-notif-empty">Loading…</div>' +
        '</div>';
      document.body.appendChild(dropdown);
    }

    function close() { dropdown.style.display = 'none'; }
    function open() { dropdown.style.display = ''; }
    function isOpen() { return dropdown.style.display !== 'none'; }

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!isOpen()) return;
      if (dropdown.contains(e.target) || notifBtn.contains(e.target)) return;
      close();
    });
    // Close on Esc
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    var closeBtn = dropdown.querySelector('.admin-notif-close');
    if (closeBtn) closeBtn.addEventListener('click', close);

    var lastLoadedAt = 0;
    var lastItems = [];

    function setDot(has) {
      if (!dot) return;
      dot.style.display = has ? '' : 'none';
    }

    function render(items) {
      var list = document.getElementById('adminNotifList');
      if (!list) return;
      if (!items || !items.length) {
        list.innerHTML = '<div class="admin-notif-empty">No new items.</div>';
        setDot(false);
        return;
      }
      setDot(true);
      list.innerHTML = '';
      items.slice(0, 6).forEach(function (it) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'admin-notif-item';
        btn.innerHTML =
          '<div style="min-width:0;">' +
            '<div class="msg">' + esc(it.text) + '</div>' +
            (it.sub ? '<div class="sub">' + esc(it.sub) + '</div>' : '') +
          '</div>' +
          '<span class="admin-notif-pill ' + (it.priority || 'low') + '">' + esc(it.priorityLabel || 'Info') + '</span>';
        btn.addEventListener('click', function () {
          close();
          if (it.href) window.location.href = it.href;
        });
        list.appendChild(btn);
      });
    }

    function ymd(d) {
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var da = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + da;
    }

    function loadSummary() {
      var now = Date.now();
      if (now - lastLoadedAt < 15000 && lastItems.length) {
        render(lastItems);
        return Promise.resolve(lastItems);
      }
      var today = new Date();
      var todayStr = ymd(today);
      var weekAhead = new Date(today.getTime() + 7 * 86400000);
      var monthKey = getCurrentMonthKey();

      var pFees = Promise.all([
        db.collection('students').get(),
        EduFirebase.fees.getByMonthKey(monthKey).catch(function () { return { empty: true, forEach: function () {} }; })
      ]).then(function (res) {
        var studSnap = res[0];
        var feeSnap = res[1];
        var paidByStudent = {};
        if (feeSnap && !feeSnap.empty) {
          feeSnap.forEach(function (doc) {
            var f = doc.data();
            if (!f.studentId) return;
            paidByStudent[f.studentId] = (paidByStudent[f.studentId] || 0) + (f.paid || 0);
          });
        }
        var dueCount = 0;
        studSnap.forEach(function (doc) {
          var s = doc.data() || {};
          if (String(s.status || 'Active').toLowerCase() === 'inactive') return;
          var payable = parseFloat(s.monthlyFee || 0) || 0;
          var paid = paidByStudent[doc.id] || 0;
          if (Math.max(0, payable - paid) > 0) dueCount++;
        });
        return dueCount;
      }).catch(function () { return 0; });

      var pAttendance = db.collection('attendance').where('date', '==', todayStr).get().then(function (snap) {
        if (!snap || snap.empty) {
          return { missing: true, absent: 0 };
        }
        var absent = 0;
        snap.forEach(function (doc) {
          var d = doc.data() || {};
          (d.records || []).forEach(function (r) {
            if (r.status === 'absent') absent++;
          });
        });
        return { missing: false, absent: absent };
      }).catch(function () { return { missing: false, absent: 0 }; });

      var pExams = EduFirebase.exams.getAll().then(function (snap) {
        var count = 0;
        snap.forEach(function (doc) {
          var e = doc.data() || {};
          if (!e.date) return;
          var d = new Date(e.date + 'T00:00:00');
          if (d >= today && d <= weekAhead) count++;
        });
        return count;
      }).catch(function () { return 0; });

      var pNotices = EduFirebase.notices.getAll().then(function (snap) {
        var since = Date.now() - 7 * 86400000;
        var count = 0;
        snap.forEach(function (doc) {
          var n = doc.data() || {};
          var t = n.createdAt && n.createdAt.toMillis ? n.createdAt.toMillis() : 0;
          if (t >= since) count++;
        });
        return count;
      }).catch(function () { return 0; });

      return Promise.all([pFees, pAttendance, pExams, pNotices]).then(function (vals) {
        var dueCount = vals[0] || 0;
        var att = vals[1] || { missing: false, absent: 0 };
        var examsWeek = vals[2] || 0;
        var noticesWeek = vals[3] || 0;

        var items = [];
        if (dueCount > 0) {
          items.push({
            priority: 'high',
            priorityLabel: 'High',
            text: '🔴 ' + dueCount + ' students have unpaid fees',
            sub: 'This month',
            href: 'dewfeelist.html'
          });
        }
        if (att.missing) {
          items.push({
            priority: 'high',
            priorityLabel: 'High',
            text: '🔴 Attendance not recorded today',
            sub: 'Tap to take attendance',
            href: 'attendance.html'
          });
        } else if (att.absent > 0) {
          items.push({
            priority: 'med',
            priorityLabel: 'Medium',
            text: '🟡 ' + att.absent + ' students absent today',
            sub: 'Across all batches',
            href: 'attendance.html'
          });
        }
        if (examsWeek > 0) {
          items.push({
            priority: 'med',
            priorityLabel: 'Medium',
            text: '🔵 ' + examsWeek + ' exams scheduled this week',
            sub: 'Next 7 days',
            href: 'exam.html'
          });
        }
        if (noticesWeek > 0) {
          items.push({
            priority: 'low',
            priorityLabel: 'Low',
            text: '🟢 ' + noticesWeek + ' new notices this week',
            sub: 'Recently posted',
            href: 'notice.html'
          });
        }

        // Keep only 4–6 items (we currently have max 4 categories)
        lastLoadedAt = Date.now();
        lastItems = items.slice(0, 6);
        render(lastItems);
        return lastItems;
      });
    }

    notifBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (isOpen()) { close(); return; }
      open();
      loadSummary();
    });

    // Initial state: hide dot until we load
    setDot(false);
  }

  /* ===================== MAIN ROUTER ===================== */

  function initPage() {
    var page = window.location.pathname.split('/').pop() || 'index.html';
    var studentId = '';
    try { studentId = localStorage.getItem('studentId') || ''; } catch (e) {}

    if (page === 'index.html' || page === '') {
      auth.onAuthStateChanged(function (user) {
        if (user) { window.location.href = 'admindashboard.html'; return; }
        handleLoginPage();
      });
      return;
    }
    if (page === 'studentLogin.html') {
      handleStudentLoginPage();
      return;
    }
    if (page === 'studentPortal.html') {
      handleStudentPortal();
      return;
    }
    if (page === 'adminStudentProfile.html') {
      runAuthGuard(handleAdminStudentProfile);
      return;
    }

    /* If logged in as student (no Firebase auth), only the portal is allowed; redirect to portal */
    if (studentId) {
      window.location.href = 'studentPortal.html?id=' + studentId;
      return;
    }

    /* Form pages: attach listener immediately, guard in parallel */
    var formPages = {
      'addStudent.html':    handleAddStudentForm,
      'addBatch.html':      handleAddBatchForm,
      'addnewTeacher.html': handleAddTeacherForm,
      'createExam.html':    handleCreateExamForm,
      'fee.html':           handleFeeForm
    };
    if (formPages[page]) {
      formPages[page]();
      runAuthGuard(null);
      return;
    }

    /* Data pages: need auth first */
    var dataPages = {
      'admindashboard.html': function () {
        EduFirebase.dashboard.loadStats();
        EduFirebase.dashboard.loadRecentStudents();
        EduFirebase.dashboard.loadUpcomingExams();
      },
      'studentlist.html':  function () {
        // No pagination: render full list (filters/search handled below)
        var currentFilters = {};
        renderStudentListFiltered(currentFilters, 0);
        // Wire both header search + table search to filter visible rows
        var headerSearch = document.querySelector('.admin-header .admin-search input');
        var tableSearch = document.querySelector('.student-list-search-box input');
        var tbody = document.getElementById('studentTableBody');
        if (headerSearch) wireTableSearch(headerSearch, tbody);
        if (tableSearch) wireTableSearch(tableSearch, tbody);

        // Filters: Batch / Status / Class
        var state = { batchId: '', status: '', grade: '' };
        var btnBatch = document.getElementById('studentFilterBatchBtn');
        var btnStatus = document.getElementById('studentFilterStatusBtn');
        var btnClass = document.getElementById('studentFilterClassBtn');
        var lblBatch = document.getElementById('studentFilterBatchLabel');
        var lblStatus = document.getElementById('studentFilterStatusLabel');
        var lblClass = document.getElementById('studentFilterClassLabel');
        var getSearchQ = function () {
          var q1 = headerSearch ? headerSearch.value : '';
          var q2 = tableSearch ? tableSearch.value : '';
          return (q2 || q1 || '').trim();
        };
        function applyFilters() {
          var q = getSearchQ();
          currentFilters = { batchId: state.batchId, status: state.status, grade: state.grade, q: q };
          renderStudentListFiltered(currentFilters, 0);
        }
        if (headerSearch) headerSearch.addEventListener('input', applyFilters);
        if (tableSearch) tableSearch.addEventListener('input', applyFilters);

        if (btnStatus) {
          btnStatus.addEventListener('click', function () {
            selectCard({
              title: 'Filter by status',
              value: state.status || 'ALL',
              options: [
                { value: 'ALL', label: 'All' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' }
              ]
            }).then(function (val) {
              if (!val) return;
              state.status = (val === 'ALL') ? '' : val;
              if (lblStatus) lblStatus.textContent = state.status ? ('Status: ' + state.status) : 'Status';
              applyFilters();
            });
          });
        }

        if (btnClass) {
          btnClass.addEventListener('click', function () {
            selectCard({
              title: 'Filter by class',
              value: state.grade || 'ALL',
              options: [
                { value: 'ALL', label: 'All' },
                { value: '5', label: 'Class 5' },
                { value: '6', label: 'Class 6' },
                { value: '7', label: 'Class 7' },
                { value: '8', label: 'Class 8' },
                { value: '9', label: 'Class 9' },
                { value: '10', label: 'Class 10' },
                { value: '11', label: 'Class 11' },
                { value: '12', label: 'Class 12' },
                { value: 'Degree', label: 'Other' }
              ]
            }).then(function (val) {
              if (!val) return;
              state.grade = (val === 'ALL') ? '' : val;
              if (lblClass) lblClass.textContent = state.grade ? ('Class: ' + state.grade) : 'Class';
              applyFilters();
            });
          });
        }

        if (btnBatch) {
          btnBatch.addEventListener('click', function () {
            EduFirebase.batches.getAll().then(function (snap) {
              var opts = [{ value: 'ALL', label: 'All' }];
              snap.forEach(function (doc) {
                var b = doc.data();
                opts.push({ value: doc.id, label: (b.name || doc.id) });
              });
              return selectCard({
                title: 'Filter by batch',
                value: state.batchId || 'ALL',
                options: opts
              });
            }).then(function (val) {
              if (!val) return;
              state.batchId = (val === 'ALL') ? '' : val;
              if (lblBatch) lblBatch.textContent = state.batchId ? 'Batch: Selected' : 'Batch';
              applyFilters();
            }).catch(function (err) { console.error(err); });
          });
        }
      },
      'batchlist.html':    renderBatchList,
      'teacherlist.html':  function () {
        window.__teacherStatusFilter = window.__teacherStatusFilter || '';
        window.__teacherSubjectFilter = window.__teacherSubjectFilter || '';
        renderTeacherList();
        var headerSearch = document.querySelector('.admin-header .admin-search input');
        var tbody = document.getElementById('teacherTableBody');
        if (headerSearch) wireTableSearch(headerSearch, tbody);

        var filterBtn = document.querySelector('.teacher-list-btn-filter');
        if (filterBtn) {
          filterBtn.addEventListener('click', function () {
            EduFirebase.teachers.getAll().then(function (snap) {
              var subjSet = {};
              snap.forEach(function (d) { var s = (d.data().subject || '').trim(); if (s) subjSet[s] = true; });
              var subjects = Object.keys(subjSet).sort();
              var opts = [{ value: 'ALL', label: 'All subjects' }].concat(subjects.map(function (s) { return { value: s, label: s }; }));
              return selectCard({ title: 'Filter by subject', value: window.__teacherSubjectFilter || 'ALL', options: opts });
            }).then(function (val) {
              if (!val) return;
              window.__teacherSubjectFilter = (val === 'ALL') ? '' : val;
              return selectCard({
                title: 'Filter by status',
                value: window.__teacherStatusFilter ? window.__teacherStatusFilter : 'ALL',
                options: [
                  { value: 'ALL', label: 'All' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' }
                ]
              });
            }).then(function (val2) {
              if (!val2) return;
              window.__teacherStatusFilter = (val2 === 'ALL') ? '' : val2;
              renderTeacherList();
            }).catch(function (err) { console.error(err); });
          });
        }
      },
      'exam.html':         function () {
        var state = { batchId: '', subject: '', status: '' };
        var headerSearch = document.querySelector('.admin-header .admin-search input');
        var tbody = document.getElementById('examTableBody');

        function getQ() { return (headerSearch ? headerSearch.value : '').trim(); }
        function apply() {
          renderExamListFiltered({ batchId: state.batchId, subject: state.subject, status: state.status, q: getQ() });
        }
        apply();
        if (headerSearch) headerSearch.addEventListener('input', apply);

        // Wire filter buttons using existing UI
        var wrap = document.getElementById('examFiltersExtra');
        var btns = wrap ? wrap.querySelectorAll('.exam-filter-btn') : [];
        function setBtnLabel(btn, label) {
          var span = btn ? btn.querySelector('span') : null;
          if (span) span.textContent = label;
        }
        var btnBatch = btns && btns[0];
        var btnSubject = btns && btns[1];
        var btnStatus = btns && btns[2];

        if (btnBatch) btnBatch.addEventListener('click', function () {
          EduFirebase.batches.getAll().then(function (snap) {
            var opts = [{ value: 'ALL', label: 'All' }];
            snap.forEach(function (doc) {
              var b = doc.data();
              opts.push({ value: doc.id, label: (b.name || doc.id) });
            });
            return selectCard({ title: 'Filter by batch', value: state.batchId || 'ALL', options: opts });
          }).then(function (val) {
            if (!val) return;
            state.batchId = (val === 'ALL') ? '' : val;
            setBtnLabel(btnBatch, state.batchId ? 'Selected' : 'All');
            apply();
          }).catch(function (err) { console.error(err); });
        });

        if (btnSubject) btnSubject.addEventListener('click', function () {
          var all = window.__examsAll ? Promise.resolve(window.__examsAll) : EduFirebase.exams.getAll().then(function (snap) {
            var arr = []; snap.forEach(function (d) { arr.push({ id: d.id, data: d.data() }); }); window.__examsAll = arr; return arr;
          });
          all.then(function (arr) {
            var set = {};
            arr.forEach(function (it) { var s = (it.data.subject || '').trim(); if (s) set[s] = true; });
            var subjects = Object.keys(set).sort();
            var opts = [{ value: 'ALL', label: 'All' }].concat(subjects.map(function (s) { return { value: s, label: s }; }));
            return selectCard({ title: 'Filter by subject', value: state.subject || 'ALL', options: opts });
          }).then(function (val) {
            if (!val) return;
            state.subject = (val === 'ALL') ? '' : val;
            setBtnLabel(btnSubject, state.subject ? state.subject : 'All');
            apply();
          }).catch(function (err) { console.error(err); });
        });

        if (btnStatus) btnStatus.addEventListener('click', function () {
          selectCard({
            title: 'Filter by status',
            value: state.status || 'ANY',
            options: [
              { value: 'ANY', label: 'Any' },
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'completed', label: 'Completed' }
            ]
          }).then(function (val) {
            if (!val) return;
            state.status = (val === 'ANY') ? '' : val;
            setBtnLabel(btnStatus, state.status ? state.status : 'Any');
            apply();
          });
        });

        if (headerSearch && tbody) wireTableSearch(headerSearch, tbody);
      },
      'dewfeelist.html':   function () {
        renderDueFeesList();
        var headerSearch = document.querySelector('.admin-header .admin-search input');
        var tbody = document.getElementById('duefeesTableBody');
        if (headerSearch) wireTableSearch(headerSearch, tbody);
        var exportBtn = document.querySelector('.duefees-btn-export');
        if (exportBtn) exportBtn.addEventListener('click', exportDueFeesPdf);
      },
      'attendance.html':    function () {
        handleAttendancePage();
        var headerSearch = document.querySelector('.admin-header .admin-search input');
        var tbody = document.getElementById('attendanceTableBody');
        if (headerSearch) wireTableSearch(headerSearch, tbody);
      },
      'marksInput.html':    handleMarksPage,
      'notice.html':        handleNoticePage
    };
    if (dataPages[page]) {
      runAuthGuard(dataPages[page]);
      return;
    }

    /* Other protected pages */
    runAuthGuard(null);
  }

  /* ===================== BOOTSTRAP ===================== */

  function bootstrap() {
    if (!initFirebase()) return;
    initPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

})();

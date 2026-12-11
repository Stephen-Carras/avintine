/* State, persistence and selectors. localStorage is optional: every access is wrapped. */
(function (A) {
  var KEY = "avintine:v1";
  var fresh = function () {
    return { theme: null, saved: ["c1", "j1"], addedReferrals: [], stageOv: {}, addedJobs: [], statusOv: {}, vouched: false, openToReferrals: true, follows: {}, net: { view: "web", show: "all", sel: "maya" } };
  };
  var S = fresh();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) S = Object.assign(fresh(), JSON.parse(raw));
    } catch (e) { /* storage unavailable: run in memory */ }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }
  function today() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  A.store = {
    load: load,
    get state() { return S; },
    set: function (patch) { Object.assign(S, patch); save(); },
    reset: function () { S = fresh(); save(); },
    today: today,

    jobs: function () {
      return S.addedJobs.concat(A.seed.jobs).map(function (j) {
        return Object.assign({}, j, { status: S.statusOv[j.id] || j.status });
      });
    },
    job: function (id) { return this.jobs().filter(function (j) { return j.id === id; })[0]; },
    companyJobs: function (c) { return this.jobs().filter(function (j) { return j.company === c; }); },

    referrals: function () {
      return S.addedReferrals.concat(A.seed.referrals).map(function (r) {
        return Object.assign({}, r, { stage: S.stageOv[r.id] || r.stage });
      });
    },
    candidate: function (r) { return r.candidate || A.people[r.candidateId]; },
    referrer: function (r) { return A.people[r.referrerId]; },
    myReferrals: function () { return this.referrals().filter(function (r) { return r.referrerId === "me"; }); },
    jobReferrals: function (jobId) { return this.referrals().filter(function (r) { return r.jobId === jobId; }); },
    alreadyReferred: function (jobId, candidateId) {
      return this.referrals().filter(function (r) { return r.jobId === jobId && r.candidateId === candidateId; })[0];
    },

    addReferral: function (data) {
      var r = Object.assign({ id: "n" + Date.now(), stage: "New", date: today(), referrerId: "me" }, data);
      S.addedReferrals = [r].concat(S.addedReferrals);
      save();
      return r;
    },
    setStage: function (id, stage) {
      var o = Object.assign({}, S.stageOv); o[id] = stage;
      S.stageOv = o; save();
    },
    toggleSaved: function (id) {
      var has = S.saved.indexOf(id) >= 0;
      S.saved = has ? S.saved.filter(function (x) { return x !== id; }) : S.saved.concat([id]);
      save();
      return !has;
    },
    addJob: function (job) {
      var j = Object.assign({ id: "n" + Date.now(), company: A.RECRUITER_COMPANY }, job);
      S.addedJobs = [j].concat(S.addedJobs); save();
      return j;
    },
    setJobStatus: function (id, status) {
      var o = Object.assign({}, S.statusOv); o[id] = status;
      S.statusOv = o; save();
    }
  };
  A.ui = {};
})(window.Avintine);

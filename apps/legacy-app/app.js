/**
 * Job Notification Tracker — Route shell & nav + Job management
 */

(function () {
  var PREFERENCES_KEY = "jobTrackerPreferences";

  // ===== Routing =====
  function getPath() {
    var hash = window.location.hash.slice(1) || "/";
    return hash.charAt(0) === "/" ? hash : "/" + hash;
  }

  function getPageId(path) {
    if (path === "/") return "page-home";
    return "page-" + path.slice(1);
  }

  function render() {
    var path = getPath();
    var pageId = getPageId(path);

    document.querySelectorAll("[data-jobtrc-page]").forEach(function (el) {
      el.classList.toggle("is-visible", el.id === pageId);
    });

    document.querySelectorAll(".jobtrc-nav__link").forEach(function (a) {
      var href = (a.getAttribute("href") || "").replace("#", "") || "/";
      a.classList.toggle("is-active", href === path);
    });

    // Render page-specific content
    if (pageId === "page-dashboard") {
      renderDashboard();
    } else if (pageId === "page-saved") {
      renderSaved();
    }
  }

  function initNav() {
    var toggle = document.getElementById("jobtrc-nav-toggle");
    var links = document.getElementById("jobtrc-nav-links");
    if (toggle && links) {
      toggle.addEventListener("click", function () {
        var open = links.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      links.querySelectorAll(".jobtrc-nav__link").forEach(function (a) {
        a.addEventListener("click", function () {
          links.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  // ===== Job Data Management =====
  var allJobs = JOB_DATA || [];
  var filteredJobs = [];

  // ===== Preferences Management =====
  function getDefaultPreferences() {
    return {
      roleKeywords: [],
      preferredLocations: [],
      preferredMode: [],
      experienceLevel: "",
      skills: [],
      minMatchScore: 40
    };
  }

  function loadPreferences() {
    try {
      var raw = localStorage.getItem(PREFERENCES_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      var prefs = getDefaultPreferences();
      if (Array.isArray(parsed.roleKeywords)) prefs.roleKeywords = parsed.roleKeywords;
      if (Array.isArray(parsed.preferredLocations)) prefs.preferredLocations = parsed.preferredLocations;
      if (Array.isArray(parsed.preferredMode)) prefs.preferredMode = parsed.preferredMode;
      if (typeof parsed.experienceLevel === "string") prefs.experienceLevel = parsed.experienceLevel;
      if (Array.isArray(parsed.skills)) prefs.skills = parsed.skills;
      if (typeof parsed.minMatchScore === "number" && !isNaN(parsed.minMatchScore)) {
        prefs.minMatchScore = Math.min(Math.max(parsed.minMatchScore, 0), 100);
      }
      return prefs;
    } catch (e) {
      return null;
    }
  }

  function savePreferences(prefs) {
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
    } catch (e) {
      // Fail silently; matching will just fall back to defaults
    }
  }

  function parseCommaSeparated(input) {
    return (input || "")
      .split(",")
      .map(function (item) {
        return item.trim();
      })
      .filter(function (item) {
        return item.length > 0;
      });
  }

  function getSavedJobIds() {
    try {
      var saved = localStorage.getItem("jobtrc-saved");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  }

  function saveJobId(jobId) {
    var saved = getSavedJobIds();
    if (saved.indexOf(jobId) === -1) {
      saved.push(jobId);
      localStorage.setItem("jobtrc-saved", JSON.stringify(saved));
    }
  }

  function removeJobId(jobId) {
    var saved = getSavedJobIds();
    var index = saved.indexOf(jobId);
    if (index !== -1) {
      saved.splice(index, 1);
      localStorage.setItem("jobtrc-saved", JSON.stringify(saved));
    }
  }

  function isJobSaved(jobId) {
    return getSavedJobIds().indexOf(jobId) !== -1;
  }

  // ===== Match Score Engine =====
  function computeMatchScore(job, prefs) {
    if (!job || !prefs) return 0;

    var score = 0;

    var roleKeywords = (prefs.roleKeywords || []).map(function (kw) {
      return kw.toLowerCase();
    });
    var userSkills = (prefs.skills || []).map(function (sk) {
      return sk.toLowerCase();
    });
    var preferredLocations = prefs.preferredLocations || [];
    var preferredMode = prefs.preferredMode || [];
    var experienceLevel = prefs.experienceLevel || "";

    var title = (job.title || "").toLowerCase();
    var description = (job.description || "").toLowerCase();

    // +25 if any roleKeyword appears in job.title (case-insensitive)
    if (roleKeywords.length) {
      var titleMatch = roleKeywords.some(function (kw) {
        return kw && title.indexOf(kw) !== -1;
      });
      if (titleMatch) score += 25;
    }

    // +15 if any roleKeyword appears in job.description
    if (roleKeywords.length) {
      var descMatch = roleKeywords.some(function (kw) {
        return kw && description.indexOf(kw) !== -1;
      });
      if (descMatch) score += 15;
    }

    // +15 if job.location matches preferredLocations
    if (preferredLocations.length && job.location) {
      var locationMatch = preferredLocations.indexOf(job.location) !== -1;
      if (locationMatch) score += 15;
    }

    // +10 if job.mode matches preferredMode
    if (preferredMode.length && job.mode) {
      var modeMatch = preferredMode.indexOf(job.mode) !== -1;
      if (modeMatch) score += 10;
    }

    // +10 if job.experience matches experienceLevel
    if (experienceLevel && job.experience === experienceLevel) {
      score += 10;
    }

    // +15 if overlap between job.skills and user.skills (any match)
    if (userSkills.length && Array.isArray(job.skills) && job.skills.length) {
      var jobSkillsLower = job.skills.map(function (sk) {
        return (sk || "").toLowerCase();
      });
      var skillsOverlap = userSkills.some(function (userSkill) {
        return jobSkillsLower.indexOf(userSkill) !== -1;
      });
      if (skillsOverlap) score += 15;
    }

    // +5 if postedDaysAgo <= 2
    if (typeof job.postedDaysAgo === "number" && job.postedDaysAgo <= 2) {
      score += 5;
    }

    // +5 if source is LinkedIn
    if (job.source === "LinkedIn") {
      score += 5;
    }

    if (score > 100) score = 100;
    if (score < 0) score = 0;
    return score;
  }

  function getMatchBadgeClass(score) {
    if (score >= 80) return "jobtrc-badge--match-strong";
    if (score >= 60) return "jobtrc-badge--match-good";
    if (score >= 40) return "jobtrc-badge--match-fair";
    return "jobtrc-badge--match-weak";
  }

  function updatePreferencesBanner() {
    var banner = document.getElementById("jobtrc-preferences-banner");
    if (!banner) return;

    var stored = loadPreferences();
    if (!stored) {
      banner.textContent = "Set your preferences to activate intelligent matching.";
      banner.classList.add("is-visible");
    } else {
      banner.textContent = "";
      banner.classList.remove("is-visible");
    }
  }

  // ===== Filtering =====
  function applyFilters() {
    var keyword = (document.getElementById("filter-keyword")?.value || "").toLowerCase();
    var location = document.getElementById("filter-location")?.value || "";
    var mode = document.getElementById("filter-mode")?.value || "";
    var experience = document.getElementById("filter-experience")?.value || "";
    var source = document.getElementById("filter-source")?.value || "";
    var sort = document.getElementById("filter-sort")?.value || "latest";
    var onlyMatchesEl = document.getElementById("filter-only-matches");

    var storedPrefs = loadPreferences();
    var hasStoredPrefs = !!storedPrefs;
    var prefs = storedPrefs || getDefaultPreferences();
    var threshold = typeof prefs.minMatchScore === "number" ? prefs.minMatchScore : 40;

    // Enable/disable threshold toggle based on preferences presence
    var onlyMatches = false;
    if (onlyMatchesEl) {
      onlyMatchesEl.disabled = !hasStoredPrefs;
      onlyMatches = !!(hasStoredPrefs && onlyMatchesEl.checked);
    }

    // Compute match scores for all jobs using current preferences
    allJobs.forEach(function (job) {
      job.matchScore = computeMatchScore(job, prefs);
    });

    filteredJobs = allJobs.filter(function (job) {
      // Keyword search
      if (keyword) {
        var matchesKeyword = 
          job.title.toLowerCase().indexOf(keyword) !== -1 ||
          job.company.toLowerCase().indexOf(keyword) !== -1;
        if (!matchesKeyword) return false;
      }

      // Location filter
      if (location && job.location !== location) return false;

      // Mode filter
      if (mode && job.mode !== mode) return false;

      // Experience filter
      if (experience && job.experience !== experience) return false;

      // Source filter
      if (source && job.source !== source) return false;

      // Show only matches above threshold (based on preferences)
      if (onlyMatches) {
        var score = typeof job.matchScore === "number" ? job.matchScore : 0;
        if (score < threshold) return false;
      }

      return true;
    });

    // Sorting
    if (sort === "latest") {
      filteredJobs.sort(function (a, b) {
        return a.postedDaysAgo - b.postedDaysAgo;
      });
    } else if (sort === "oldest") {
      filteredJobs.sort(function (a, b) {
        return b.postedDaysAgo - a.postedDaysAgo;
      });
    } else if (sort === "match") {
      filteredJobs.sort(function (a, b) {
        var scoreA = typeof a.matchScore === "number" ? a.matchScore : 0;
        var scoreB = typeof b.matchScore === "number" ? b.matchScore : 0;
        return scoreB - scoreA;
      });
    } else if (sort === "salary") {
      filteredJobs.sort(function (a, b) {
        return extractSalaryNumber(b.salaryRange) - extractSalaryNumber(a.salaryRange);
      });
    }
  }

  function extractSalaryNumber(range) {
    if (!range || typeof range !== "string") return 0;
    var cleaned = range.replace(/,/g, "");
    var match = cleaned.match(/(\d+(\.\d+)?)/);
    if (!match) return 0;
    return parseFloat(match[1]) || 0;
  }

  // ===== Job Card Rendering =====
  function formatPostedDays(days) {
    if (days === 0) return "Today";
    if (days === 1) return "1 day ago";
    return days + " days ago";
  }

  function createJobCard(job, showSaved) {
    var card = document.createElement("div");
    card.className = "jobtrc-job-card kn-card";
    card.setAttribute("data-job-id", job.id);

    var isSaved = isJobSaved(job.id);
    var savedClass = isSaved ? "is-saved" : "";

    var hasScore = typeof job.matchScore === "number";
    var score = hasScore ? Math.round(job.matchScore) : 0;
    var matchBadgeHtml = "";
    if (hasScore) {
      var badgeClass = getMatchBadgeClass(score);
      matchBadgeHtml =
        '<div class="jobtrc-job-card__match-row">' +
          '<span class="jobtrc-badge jobtrc-badge--match ' + badgeClass + '">' +
            score + '% match' +
          '</span>' +
        '</div>';
    }

    card.innerHTML = 
      '<div class="jobtrc-job-card__header">' +
        '<div class="jobtrc-job-card__title-row">' +
          '<h3 class="jobtrc-job-card__title">' + escapeHtml(job.title) + '</h3>' +
          '<span class="jobtrc-job-card__source jobtrc-badge">' + escapeHtml(job.source) + '</span>' +
        '</div>' +
        (matchBadgeHtml || "") +
        '<div class="jobtrc-job-card__company">' + escapeHtml(job.company) + '</div>' +
      '</div>' +
      '<div class="jobtrc-job-card__details">' +
        '<div class="jobtrc-job-card__detail">' +
          '<span class="jobtrc-job-card__detail-label">Location:</span> ' +
          '<span>' + escapeHtml(job.location) + '</span>' +
        '</div>' +
        '<div class="jobtrc-job-card__detail">' +
          '<span class="jobtrc-job-card__detail-label">Mode:</span> ' +
          '<span>' + escapeHtml(job.mode) + '</span>' +
        '</div>' +
        '<div class="jobtrc-job-card__detail">' +
          '<span class="jobtrc-job-card__detail-label">Experience:</span> ' +
          '<span>' + escapeHtml(job.experience) + '</span>' +
        '</div>' +
        '<div class="jobtrc-job-card__detail">' +
          '<span class="jobtrc-job-card__detail-label">Salary:</span> ' +
          '<span>' + escapeHtml(job.salaryRange) + '</span>' +
        '</div>' +
        '<div class="jobtrc-job-card__detail">' +
          '<span class="jobtrc-job-card__detail-label">Posted:</span> ' +
          '<span>' + formatPostedDays(job.postedDaysAgo) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="jobtrc-job-card__actions">' +
        '<button type="button" class="kn-btn kn-btn--secondary jobtrc-job-card__btn jobtrc-btn-view" data-job-id="' + job.id + '">View</button>' +
        '<button type="button" class="kn-btn kn-btn--secondary jobtrc-job-card__btn jobtrc-btn-save ' + savedClass + '" data-job-id="' + job.id + '">' +
          (isSaved ? 'Saved' : 'Save') +
        '</button>' +
        '<a href="' + escapeHtml(job.applyUrl) + '" target="_blank" rel="noopener" class="kn-btn kn-btn--primary jobtrc-job-card__btn">Apply</a>' +
      '</div>';

    // Attach event listeners
    var viewBtn = card.querySelector(".jobtrc-btn-view");
    var saveBtn = card.querySelector(".jobtrc-btn-save");

    viewBtn.addEventListener("click", function () {
      showJobModal(job);
    });

    saveBtn.addEventListener("click", function () {
      if (isJobSaved(job.id)) {
        removeJobId(job.id);
        saveBtn.textContent = "Save";
        saveBtn.classList.remove("is-saved");
      } else {
        saveJobId(job.id);
        saveBtn.textContent = "Saved";
        saveBtn.classList.add("is-saved");
      }
      if (showSaved) {
        renderSaved();
      }
    });

    return card;
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // ===== Modal =====
  function showJobModal(job) {
    var modal = document.getElementById("jobtrc-modal");
    if (!modal) return;

    var skillsHtml = job.skills.map(function (skill) {
      return '<span class="jobtrc-skill-tag">' + escapeHtml(skill) + '</span>';
    }).join("");

    modal.innerHTML = 
      '<div class="jobtrc-modal__backdrop"></div>' +
      '<div class="jobtrc-modal__content kn-card">' +
        '<div class="jobtrc-modal__header">' +
          '<h2 class="jobtrc-modal__title">' + escapeHtml(job.title) + '</h2>' +
          '<button type="button" class="jobtrc-modal__close" aria-label="Close">×</button>' +
        '</div>' +
        '<div class="jobtrc-modal__body">' +
          '<div class="jobtrc-modal__section">' +
            '<div class="jobtrc-modal__field"><strong>Company:</strong> ' + escapeHtml(job.company) + '</div>' +
            '<div class="jobtrc-modal__field"><strong>Location:</strong> ' + escapeHtml(job.location) + '</div>' +
            '<div class="jobtrc-modal__field"><strong>Mode:</strong> ' + escapeHtml(job.mode) + '</div>' +
            '<div class="jobtrc-modal__field"><strong>Experience:</strong> ' + escapeHtml(job.experience) + '</div>' +
            '<div class="jobtrc-modal__field"><strong>Salary:</strong> ' + escapeHtml(job.salaryRange) + '</div>' +
            '<div class="jobtrc-modal__field"><strong>Source:</strong> ' + escapeHtml(job.source) + '</div>' +
            '<div class="jobtrc-modal__field"><strong>Posted:</strong> ' + formatPostedDays(job.postedDaysAgo) + '</div>' +
          '</div>' +
          '<div class="jobtrc-modal__section">' +
            '<h3 class="jobtrc-modal__section-title">Description</h3>' +
            '<p class="jobtrc-modal__description">' + escapeHtml(job.description) + '</p>' +
          '</div>' +
          '<div class="jobtrc-modal__section">' +
            '<h3 class="jobtrc-modal__section-title">Skills</h3>' +
            '<div class="jobtrc-modal__skills">' + skillsHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="jobtrc-modal__footer">' +
          '<a href="' + escapeHtml(job.applyUrl) + '" target="_blank" rel="noopener" class="kn-btn kn-btn--primary">Apply Now</a>' +
        '</div>' +
      '</div>';

    modal.classList.add("is-open");

    // Close handlers
    var closeBtn = modal.querySelector(".jobtrc-modal__close");
    var backdrop = modal.querySelector(".jobtrc-modal__backdrop");

    function closeModal() {
      modal.classList.remove("is-open");
    }

    closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", closeModal);
    modal.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  // ===== Dashboard Rendering =====
  function renderDashboard() {
    applyFilters();
    updatePreferencesBanner();
    var container = document.getElementById("jobtrc-dashboard-jobs");
    if (!container) return;

    if (filteredJobs.length === 0) {
      container.innerHTML = 
        '<div class="jobtrc-empty kn-empty">' +
          '<p class="kn-empty__text jobtrc-empty__message">No roles match your criteria. Adjust filters or lower threshold.</p>' +
        '</div>';
      return;
    }

    container.innerHTML = "";
    filteredJobs.forEach(function (job) {
      container.appendChild(createJobCard(job, false));
    });
  }

  // ===== Saved Jobs Rendering =====
  function renderSaved() {
    var savedIds = getSavedJobIds();
    var savedJobs = allJobs.filter(function (job) {
      return savedIds.indexOf(job.id) !== -1;
    });

    var container = document.getElementById("jobtrc-saved-jobs");
    if (!container) return;

    if (savedJobs.length === 0) {
      container.innerHTML = 
        '<div class="jobtrc-empty kn-empty">' +
          '<p class="kn-empty__text jobtrc-empty__message">Nothing saved yet. Jobs you save will appear here.</p>' +
        '</div>';
      return;
    }

    container.innerHTML = "";
    savedJobs.forEach(function (job) {
      container.appendChild(createJobCard(job, true));
    });
  }

  // ===== Filter Event Listeners =====
  function initFilters() {
    var filterInputs = [
      "filter-keyword",
      "filter-location",
      "filter-mode",
      "filter-experience",
      "filter-source",
      "filter-sort"
    ];

    filterInputs.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("change", renderDashboard);
        el.addEventListener("input", function () {
          if (id === "filter-keyword") {
            renderDashboard();
          }
        });
      }
    });

    var onlyMatchesEl = document.getElementById("filter-only-matches");
    if (onlyMatchesEl) {
      onlyMatchesEl.addEventListener("change", renderDashboard);
    }
  }

  // ===== Settings Initialization =====
  function initSettings() {
    var roleInput = document.getElementById("jobtrc-role");
    var locationsSelect = document.getElementById("jobtrc-locations");
    var experienceSelect = document.getElementById("jobtrc-experience");
    var skillsInput = document.getElementById("jobtrc-skills");
    var minScoreInput = document.getElementById("jobtrc-min-score");
    var minScoreValue = document.getElementById("jobtrc-min-score-value");
    var saveButton = document.getElementById("jobtrc-save-preferences");
    var statusEl = document.getElementById("jobtrc-save-status");

    var modeCheckboxes = [
      document.getElementById("jobtrc-mode-remote"),
      document.getElementById("jobtrc-mode-hybrid"),
      document.getElementById("jobtrc-mode-onsite")
    ].filter(Boolean);

    if (!roleInput && !locationsSelect && !experienceSelect && !skillsInput && !minScoreInput) {
      return;
    }

    var stored = loadPreferences();
    if (stored) {
      if (roleInput) {
        roleInput.value = (stored.roleKeywords || []).join(", ");
      }
      if (locationsSelect && locationsSelect.options) {
        Array.prototype.forEach.call(locationsSelect.options, function (opt) {
          opt.selected = (stored.preferredLocations || []).indexOf(opt.value) !== -1;
        });
      }
      if (modeCheckboxes.length) {
        modeCheckboxes.forEach(function (cb) {
          cb.checked = (stored.preferredMode || []).indexOf(cb.value) !== -1;
        });
      }
      if (experienceSelect) {
        experienceSelect.value = stored.experienceLevel || "";
      }
      if (skillsInput) {
        skillsInput.value = (stored.skills || []).join(", ");
      }
      if (minScoreInput) {
        var v = typeof stored.minMatchScore === "number" ? stored.minMatchScore : 40;
        minScoreInput.value = String(v);
        if (minScoreValue) {
          minScoreValue.textContent = "(" + v + ")";
        }
      }
    } else if (minScoreInput && minScoreValue) {
      minScoreInput.value = "40";
      minScoreValue.textContent = "(40)";
    }

    if (minScoreInput && minScoreValue) {
      minScoreInput.addEventListener("input", function () {
        var v = parseInt(minScoreInput.value, 10);
        if (isNaN(v)) v = 40;
        minScoreValue.textContent = "(" + v + ")";
      });
    }

    if (saveButton) {
      saveButton.addEventListener("click", function () {
        var prefs = getDefaultPreferences();

        if (roleInput) {
          prefs.roleKeywords = parseCommaSeparated(roleInput.value);
        }

        if (locationsSelect && locationsSelect.options) {
          var selectedLocations = [];
          Array.prototype.forEach.call(locationsSelect.options, function (opt) {
            if (opt.selected) selectedLocations.push(opt.value);
          });
          prefs.preferredLocations = selectedLocations;
        }

        if (modeCheckboxes.length) {
          prefs.preferredMode = modeCheckboxes
            .filter(function (cb) {
              return cb.checked;
            })
            .map(function (cb) {
              return cb.value;
            });
        }

        if (experienceSelect) {
          prefs.experienceLevel = experienceSelect.value || "";
        }

        if (skillsInput) {
          prefs.skills = parseCommaSeparated(skillsInput.value);
        }

        if (minScoreInput) {
          var v = parseInt(minScoreInput.value, 10);
          if (isNaN(v)) v = 40;
          prefs.minMatchScore = Math.min(Math.max(v, 0), 100);
        }

        savePreferences(prefs);
        if (statusEl) {
          statusEl.textContent = "Preferences saved.";
          setTimeout(function () {
            statusEl.textContent = "";
          }, 2000);
        }

        if (getPageId(getPath()) === "page-dashboard") {
          renderDashboard();
        } else {
          updatePreferencesBanner();
        }
      });
    }
  }

  // ===== Initialize =====
  window.addEventListener("hashchange", render);
  window.addEventListener("load", function () {
    render();
    initNav();
    initFilters();
    initSettings();
    updatePreferencesBanner();
  });
})();

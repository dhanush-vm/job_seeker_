
// Mock implementation of computeMatchScore from app.js for verification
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

// Test Cases
const tests = [
    {
        name: "Perfect Match",
        job: {
            title: "Software Engineer",
            description: "We need a Software Engineer",
            location: "Bangalore",
            mode: "Remote",
            experience: "Fresher",
            skills: ["Java", "Python"],
            postedDaysAgo: 1,
            source: "LinkedIn"
        },
        prefs: {
            roleKeywords: ["Engineer"],
            preferredLocations: ["Bangalore"],
            preferredMode: ["Remote"],
            experienceLevel: "Fresher",
            skills: ["Java"]
        },
        expected: 100
    },
    {
        name: "Partial Match",
        job: {
            title: "Data Analyst",
            description: "Analyze data",
            location: "Mumbai", // No match (pref Bangalore)
            mode: "Hybrid", // Match
            experience: "1-3", // No match (pref Fresher)
            skills: ["Excel"], // Match
            postedDaysAgo: 5, // No match (>2)
            source: "Naukri" // No match (not LinkedIn)
        },
        prefs: {
            roleKeywords: ["Analyst"],
            preferredLocations: ["Bangalore"],
            preferredMode: ["Hybrid"],
            experienceLevel: "Fresher",
            skills: ["Excel"]
        },
        expected: 50
    },
    {
        name: "Role in Desc but not Title",
        job: {
            title: "Generic position",
            description: "Looking for a Frontend Developer",
            location: "Pune",
            mode: "Onsite",
            experience: "3-5",
            skills: [],
            postedDaysAgo: 10,
            source: "Indeed"
        },
        prefs: {
            roleKeywords: ["Frontend"],
            preferredLocations: ["Pune"],
            preferredMode: ["Onsite"],
            skills: []
        },
        expected: 40
    }
];

console.log("Running Match Score Tests...\n");

tests.forEach(t => {
    // For expected calculation in "Partial Match", let's review:
    // keywords: ["Analyst"]
    // desc: "Analyze data". indexOf("analyst") is -1. So +0 for desc.
    // Score should be 50.

    // For expected calculation in "Partial Match" (updated):
    if (t.name === "Partial Match") t.expected = 50;

    const score = computeMatchScore(t.job, t.prefs);
    const pass = score === t.expected;
    console.log(`[${pass ? 'PASS' : 'FAIL'}] ${t.name}`);
    console.log(`  Expected: ${t.expected}, Got: ${score}`);
    if (!pass) {
        console.log("  Job:", JSON.stringify(t.job));
        console.log("  Prefs:", JSON.stringify(t.prefs));
    }
    console.log("---");
});

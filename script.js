
// ==================================================
// OVERTHINKING HELPER
// MAIN JAVASCRIPT FILE
// EMERALD GALAXY UNIVERSE
// ==================================================


// 1. STORAGE FUNCTIONS

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("currentUser"));
    } catch (error) {
        return null;
    }
}

function currentEmail() {
    const user = getCurrentUser();
    return user ? user.email : "";
}

function userRecords(key) {
    return getData(key).filter(
        item => item.email === currentEmail()
    );
}

function addRecord(key, record) {
    const records = getData(key);
    records.push({
        ...record,
        email: currentEmail(),
        id: Date.now()
    });
    saveData(key, records);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function showMessage(id, message) {
    const element = document.getElementById(id);
    if (element) element.textContent = message;
}


// 2. NAVIGATION MENU

function toggleMenu() {
    const nav = document.getElementById("navigation");
    if (nav) nav.classList.toggle("show");
}


// 3. SIGN UP

function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    if (password !== confirm) {
        showMessage("signupMessage", "Passwords do not match!");
        return;
    }

    const users = getData("users");

    if (users.some(user => user.email === email)) {
        showMessage("signupMessage", "This email is already registered.");
        return;
    }

    users.push({
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        role: "user",
        created: new Date().toLocaleDateString()
    });

    saveData("users", users);

    showMessage("signupMessage", "Account created successfully!");

    event.target.reset();

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1200);
}


// 4. LOGIN

function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    // DEMO ADMIN ACCOUNT
    // Change these demo credentials if required.
    if (email === "admin@overthinking.com" &&
        password === "Admin123") {

        localStorage.setItem("adminLoggedIn", "true");

        window.location.href = "admin.html";
        return;
    }

    const users = getData("users");

    const user = users.find(
        item => item.email === email &&
        item.password === password
    );

    if (!user) {
        showMessage("loginMessage", "Incorrect email or password.");
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify(user));

    showMessage("loginMessage", "Login successful!");

    setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 800);
}


// 5. LOGOUT

function logoutUser() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

function adminLogout() {
    localStorage.removeItem("adminLoggedIn");
    window.location.href = "login.html";
}


// 6. SELECT DAILY MOOD

let selectedMood = "";

function selectMood(mood, emoji) {
    selectedMood = mood;

    const display = document.getElementById("selectedMood");

    if (display) {
        display.textContent = emoji + " " + mood;
    }

    document.querySelectorAll(".mood-options button").forEach(button => {
        button.classList.remove("selected");

        if (button.textContent.includes(mood)) {
            button.classList.add("selected");
        }
    });
}


// 7. SAVE DAILY MOOD

function saveMood() {
    if (!getCurrentUser()) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    if (!selectedMood) {
        showMessage("moodMessage", "Please select your mood first.");
        return;
    }

    const note = document.getElementById("moodNote").value.trim();

    addRecord("moods", {
        mood: selectedMood,
        note: note,
        date: new Date().toLocaleDateString(),
        timestamp: Date.now()
    });

    showMessage("moodMessage", "Your mood has been saved! 🌸");

    document.getElementById("moodNote").value = "";
    selectedMood = "";
    document.getElementById("selectedMood").textContent = "No mood selected";

    document.querySelectorAll(".mood-options button").forEach(button => {
        button.classList.remove("selected");
    });
}


// 8. MOOD HISTORY

function renderMoodHistory(records) {
    const container = document.getElementById("moodHistoryList");
    if (!container) return;

    container.innerHTML = "";

    if (records.length === 0) {
        container.innerHTML =
            '<p class="empty-message">No mood records found. 🌙</p>';
        return;
    }

    records.slice().reverse().forEach(item => {
        const card = document.createElement("div");
        card.className = "record-card";

        const title = document.createElement("h3");
        title.textContent = "😊 " + item.mood;

        const date = document.createElement("p");
        date.textContent = "Date: " + item.date;

        const note = document.createElement("p");
        note.textContent = "Thoughts: " + (item.note || "No notes");

        card.append(title, date, note);
        container.appendChild(card);
    });
}

function loadMoodHistory() {
    renderMoodHistory(userRecords("moods"));
}

function filterMoodHistory() {
    const dateInput = document.getElementById("historyDate").value;

    const records = userRecords("moods");

    if (!dateInput) {
        renderMoodHistory(records);
        return;
    }

    const filtered = records.filter(item => {
        const parts = item.date.split("/");
        if (parts.length !== 3) return false;

        const date = new Date(
            Number(parts[2]),
            Number(parts[1]) - 1,
            Number(parts[0])
        );

        return !isNaN(date) &&
            date.toISOString().slice(0, 10) === dateInput;
    });

    renderMoodHistory(filtered);
}


// 9. DAILY JOURNAL

function saveJournal() {
    if (!getCurrentUser()) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const title = document.getElementById("journalTitle").value.trim();
    const feeling = document.getElementById("journalFeeling").value;
    const content = document.getElementById("journalContent").value.trim();

    if (!title || !content) {
        showMessage("journalMessage", "Please fill in your journal.");
        return;
    }

    addRecord("journals", {
        title: title,
        feeling: feeling,
        content: content,
        date: new Date().toLocaleDateString()
    });

    showMessage("journalMessage", "Journal saved successfully! ✨");

    document.getElementById("journalTitle").value = "";
    document.getElementById("journalContent").value = "";

    loadJournals();
}

function loadJournals() {
    const container = document.getElementById("journalList");
    if (!container) return;

    const journals = userRecords("journals");

    container.innerHTML = "";

    if (!journals.length) {
        container.innerHTML =
            '<p class="empty-message">Your journal is waiting for your first entry. 🌸</p>';
        return;
    }

    journals.slice().reverse().forEach(item => {
        const card = document.createElement("div");
        card.className = "record-card";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const feeling = document.createElement("p");
        feeling.textContent = "Feeling: " + item.feeling;

        const date = document.createElement("p");
        date.textContent = "Date: " + item.date;

        const content = document.createElement("p");
        content.textContent = item.content;

        const edit = document.createElement("button");
        edit.className = "outline-button";
        edit.textContent = "Edit";
        edit.onclick = () => editJournal(item.id);

        const remove = document.createElement("button");
        remove.className = "danger-button";
        remove.textContent = "Delete";
        remove.onclick = () => deleteJournal(item.id);

        card.append(title, feeling, date, content, edit, remove);
        container.appendChild(card);
    });
}

function editJournal(id) {
    const journals = getData("journals");

    const item = journals.find(
        record => record.id === id &&
        record.email === currentEmail()
    );

    if (!item) return;

    const title = prompt("Edit journal title:", item.title);
    if (title === null) return;

    const content = prompt("Edit journal content:", item.content);
    if (content === null) return;

    item.title = title.trim();
    item.content = content.trim();

    saveData("journals", journals);
    loadJournals();
}

function deleteJournal(id) {
    if (!confirm("Delete this journal entry?")) return;

    const journals = getData("journals").filter(
        item => !(item.id === id && item.email === currentEmail())
    );

    saveData("journals", journals);
    loadJournals();
}


// 10. SLEEP TRACKER

function saveSleep() {
    if (!getCurrentUser()) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const date = document.getElementById("sleepDate").value;
    const start = document.getElementById("sleepStart").value;
    const end = document.getElementById("sleepEnd").value;
    const quality = document.getElementById("sleepQuality").value;

    if (!date || !start || !end) {
        alert("Please complete all sleep details.");
        return;
    }

    const startTime = new Date(date + "T" + start);
    let endTime = new Date(date + "T" + end);

    if (endTime <= startTime) {
        endTime.setDate(endTime.getDate() + 1);
    }

    const hours = (endTime - startTime) / 3600000;

    addRecord("sleeps", {
        date: date,
        bedtime: start,
        wakeup: end,
        hours: Number(hours.toFixed(2)),
        quality: quality
    });

    document.getElementById("sleepResult").textContent =
        "You slept for " + hours.toFixed(2) + " hours. 🌙";

    loadSleepHistory();
}

function loadSleepHistory() {
    const container = document.getElementById("sleepHistory");
    if (!container) return;

    const records = userRecords("sleeps");

    container.innerHTML = "";

    if (!records.length) {
        container.innerHTML =
            '<p class="empty-message">No sleep records yet.</p>';
        return;
    }

    records.slice().reverse().forEach(item => {
        const card = document.createElement("div");
        card.className = "record-card";

        const heading = document.createElement("h3");
        heading.textContent = "😴 " + item.hours + " Hours";

        const details = document.createElement("p");
        details.textContent =
            "Date: " + item.date +
            " | Bedtime: " + item.bedtime +
            " | Wake up: " + item.wakeup;

        const quality = document.createElement("p");
        quality.textContent = "Sleep quality: " + item.quality;

        card.append(heading, details, quality);
        container.appendChild(card);
    });
}


// 11. BREATHING EXERCISE

let breathingInterval = null;
let breathingRemaining = 0;
let breathingPhase = 0;
let breathingRunning = false;

function updateBreathingDisplay() {
    const minutes = Math.floor(breathingRemaining / 60);
    const seconds = breathingRemaining % 60;

    const timer = document.getElementById("breathingTimer");

    if (timer) {
        timer.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }
}

function breathingStep() {
    const text = document.getElementById("breathingText");
    const circle = document.getElementById("breathingCircle");

    const phases = [
        { name: "Breathe In", duration: 4, className: "inhale" },
        { name: "Hold", duration: 4, className: "inhale" },
        { name: "Breathe Out", duration: 6, className: "exhale" }
    ];

    const phase = phases[breathingPhase % phases.length];

    if (text) text.textContent = phase.name;
    if (circle) circle.className = "breathing-circle " + phase.className;

    setTimeout(() => {
        if (!breathingRunning) return;

        breathingPhase++;
        breathingStep();
    }, phase.duration * 1000);
}

function startBreathing() {
    if (breathingRunning) return;

    if (breathingRemaining <= 0) {
        breathingRemaining = Number(
            document.getElementById("breathingDuration").value
        );
        breathingPhase = 0;
    }

    breathingRunning = true;

    breathingStep();
    updateBreathingDisplay();

    breathingInterval = setInterval(() => {
        breathingRemaining--;
        updateBreathingDisplay();

        if (breathingRemaining <= 0) {
            pauseBreathing();

            const text = document.getElementById("breathingText");
            if (text) text.textContent = "Well Done! 🌸";

            alert("Breathing session completed. Well done!");
        }
    }, 1000);
}

function pauseBreathing() {
    breathingRunning = false;

    clearInterval(breathingInterval);
    breathingInterval = null;

    const circle = document.getElementById("breathingCircle");
    const text = document.getElementById("breathingText");

    if (circle) circle.className = "breathing-circle";
    if (text && breathingRemaining > 0) {
        text.textContent = "Paused";
    }
}

function stopBreathing() {
    pauseBreathing();

    breathingRemaining = 0;
    breathingPhase = 0;

    updateBreathingDisplay();

    const text = document.getElementById("breathingText");
    if (text) text.textContent = "Ready?";
}


// 12. DASHBOARD

function loadDashboard() {
    const user = getCurrentUser();
    if (!user) return;

    const name = document.getElementById("dashboardName");
    if (name) name.textContent = user.name;

    const mood = document.getElementById("moodCount");
    const journal = document.getElementById("journalCount");
    const sleep = document.getElementById("sleepCount");

    if (mood) mood.textContent = userRecords("moods").length;
    if (journal) journal.textContent = userRecords("journals").length;
    if (sleep) sleep.textContent = userRecords("sleeps").length;
}


// 13. DAILY MOTIVATIONAL QUOTES

const quotes = [
    "You deserve peace, happiness and rest. 🌸",
    "One small step is still progress. ✨",
    "Your thoughts do not define your future.",
    "Take a deep breath. You are doing your best.",
    "Give yourself permission to grow slowly.",
    "Every new day is another beautiful beginning.",
    "You do not need to solve everything today.",
    "Your mind deserves kindness too. 💚"
];

function newQuote() {
    const element = document.getElementById("dailyQuote");
    if (!element) return;

    const random = Math.floor(Math.random() * quotes.length);
    element.textContent = quotes[random];
}


// 14. SETTINGS

function changeTheme(theme) {
    document.body.classList.remove("theme-rose", "theme-gold");

    if (theme === "rose") {
        document.body.classList.add("theme-rose");
    }

    if (theme === "gold") {
        document.body.classList.add("theme-gold");
    }

    localStorage.setItem("selectedTheme", theme);
    }

function loadSettings() {
    const user = getCurrentUser();

    const name = document.getElementById("settingsName");
    const email = document.getElementById("settingsEmail");

    if (name && user) name.textContent = "Name: " + user.name;
    if (email && user) email.textContent = "Email: " + user.email;

    const theme = localStorage.getItem("selectedTheme") || "emerald";
    const choice = document.getElementById("themeChoice");

    if (choice) choice.value = theme;

    changeTheme(theme);
}

function deleteAccount() {
    const user = getCurrentUser();
    if (!user) return;

    if (!confirm("Are you sure you want to delete your account and personal records?")) {
        return;
    }

    saveData("users", getData("users").filter(
        item => item.email !== user.email
    ));

    ["moods", "journals", "sleeps"].forEach(key => {
        saveData(key, getData(key).filter(
            item => item.email !== user.email
        ));
    });

    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}


// 15. ADMIN DASHBOARD

function loadAdminDashboard() {
    if (localStorage.getItem("adminLoggedIn") !== "true") {
        window.location.href = "login.html";
        return;
    }

    const users = getData("users");
    const moods = getData("moods");
    const journals = getData("journals");

    document.getElementById("adminUserCount").textContent = users.length;
    document.getElementById("adminMoodCount").textContent = moods.length;
    document.getElementById("adminJournalCount").textContent = journals.length;

    loadAdminUsers();
    loadAdminHistory();
}

function loadAdminUsers() {
    const container = document.getElementById("adminUserList");
    if (!container) return;

    const search = document.getElementById("adminSearch");
    const query = search ? search.value.toLowerCase() : "";

    const users = getData("users").filter(user =>
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
    );

    container.innerHTML = "";

    if (!users.length) {
        container.innerHTML =
            '<p class="empty-message">No users found.</p>';
        return;
    }

    users.forEach(user => {
        const card = document.createElement("div");
        card.className = "record-card";

        const title = document.createElement("h3");
        title.textContent = "👤 " + user.name;

        const email = document.createElement("p");
        email.textContent = "Email: " + user.email;

        const created = document.createElement("p");
        created.textContent = "Registered: " + user.created;

        const remove = document.createElement("button");
        remove.className = "danger-button";
        remove.textContent = "Delete User";

        remove.onclick = () => deleteAdminUser(user.email);

        card.append(title, email, created, remove);
        container.appendChild(card);
    });
}

function deleteAdminUser(email) {
    if (localStorage.getItem("adminLoggedIn") !== "true") return;

    if (!confirm("Delete this user and all their records?")) return;

    saveData("users", getData("users").filter(
        user => user.email !== email
    ));

    ["moods", "journals", "sleeps"].forEach(key => {
        saveData(key, getData(key).filter(
            item => item.email !== email
        ));
    });

    loadAdminDashboard();
}

function loadAdminHistory() {
    const container = document.getElementById("adminHistory");
    if (!container) return;

    if (localStorage.getItem("adminLoggedIn") !== "true") return;

    const moods = getData("moods");
    const journals = getData("journals");
    const sleeps = getData("sleeps");

    container.innerHTML = "";

    const all = [
        ...moods.map(item => ({
            type: "Mood",
            email: item.email,
            detail: item.mood,
            date: item.date
        })),
        ...journals.map(item => ({
            type: "Journal",
            email: item.email,
            detail: item.title,
            date: item.date
        })),
        ...sleeps.map(item => ({
            type: "Sleep",
            email: item.email,
            detail: item.hours + " hours",
            date: item.date
        }))
    ];

    all.slice().reverse().forEach(item => {
        const card = document.createElement("div");
        card.className = "record-card";

        const title = document.createElement("h3");
        title.textContent = item.type + " Activity";

        const detail = document.createElement("p");
        detail.textContent = item.detail;

        const email = document.createElement("p");
        email.textContent = "User: " + item.email;

        const date = document.createElement("p");
        date.textContent = "Date: " + item.date;

        card.append(title, detail, email, date);
        container.appendChild(card);
    });

    if (!all.length) {
        container.innerHTML =
            '<p class="empty-message">No user activity yet.</p>';
    }
}


// 16. AUTOMATIC PAGE INITIALIZATION

document.addEventListener("DOMContentLoaded", function() {

    const theme = localStorage.getItem("selectedTheme") || "emerald";
    changeTheme(theme);

    if (document.getElementById("dashboardName")) {
        loadDashboard();
    }

    if (document.getElementById("moodHistoryList")) {
        loadMoodHistory();
    }

    if (document.getElementById("journalList")) {
        loadJournals();
    }

    if (document.getElementById("sleepHistory")) {
        loadSleepHistory();
    }

    if (document.getElementById("settingsName")) {
        loadSettings();
    }

    if (document.getElementById("adminUserList")) {
        loadAdminDashboard();
    }

    const sleepDate = document.getElementById("sleepDate");

    if (sleepDate && !sleepDate.value) {
        sleepDate.value = new Date().toISOString().slice(0, 10);
    }

});

// ======================================
// OVERTHINKING HELPER - PWA REGISTRATION
// ======================================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(registration => {
                console.log("Overthinking Helper App Ready!");
            })
            .catch(error => {
                console.error("Service Worker Error:", error);
            });
    });
}

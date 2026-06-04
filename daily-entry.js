const API_BASE_URL =
"https://script.google.com/macros/s/AKfycbwwssS2iHcBduO53G5zGoC7eTYK7d7jNKoVFSN3HhAXvXOdGFm0ShDtzCcmE8Z9rMOB0g/exec";

const EXAM_DATES = {
    syllabus: "2026-10-23",
    esePre: "2027-01-31",
    gate: "2027-02-14",
    eseMains: "2027-06-18"
};

let subjects = [];

document.addEventListener(
    "DOMContentLoaded",
    init
);

/* ========= INIT ========= */

async function init() {

    loadTheme();

    setTodayDate();

    setTodayCard();

    setCountdowns();

    await loadSubjects();

    addStudyRow();

    await loadTodayEntries();

    await loadRecentEntries();

    document
        .getElementById("addRowBtn")
        .addEventListener(
            "click",
            addStudyRow
        );

    document
        .getElementById("saveAllBtn")
        .addEventListener(
            "click",
            saveAllEntries
        );

    document
        .getElementById("themeToggle")
        .addEventListener(
            "click",
            toggleTheme
        );

    document
        .getElementById("entryDate")
        .addEventListener(
            "change",
            loadTodayEntries
        );

}

/* ========= DATE ========= */

function setTodayDate() {

    const today =
        new Date()
        .toISOString()
        .split("T")[0];

    document
        .getElementById("entryDate")
        .value = today;

}

function setTodayCard() {

    const now = new Date();

    const dateText =
        now.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

    const dayText =
        now.toLocaleDateString(
            "en-IN",
            {
                weekday: "long"
            }
        );

    document.getElementById(
        "todayDate"
    ).innerText = dateText;

    document.getElementById(
        "todayDay"
    ).innerText = dayText;

}

/* ========= COUNTDOWNS ========= */

function getDaysRemaining(targetDate) {

    const today =
        new Date();

    today.setHours(
        0, 0, 0, 0
    );

    const target =
        new Date(targetDate);

    const diff =
        target - today;

    return Math.ceil(
        diff /
        (1000 * 60 * 60 * 24)
    );

}

function setCountdowns() {

    document.getElementById(
        "syllabusDays"
    ).innerText =
        getDaysRemaining(
            EXAM_DATES.syllabus
        ) + " Days Left";

    document.getElementById(
        "esePreDays"
    ).innerText =
        getDaysRemaining(
            EXAM_DATES.esePre
        ) + " Days Left";

    document.getElementById(
        "gateDays"
    ).innerText =
        getDaysRemaining(
            EXAM_DATES.gate
        ) + " Days Left";

    document.getElementById(
        "eseMainsDays"
    ).innerText =
        getDaysRemaining(
            EXAM_DATES.eseMains
        ) + " Days Left";

}

/* ========= SUBJECTS ========= */

async function loadSubjects() {

    const response =
        await fetch(
            `${API_BASE_URL}?action=getSubjects`
        );

    const result =
        await response.json();

    subjects =
        result.data || [];

}

/* ========= ROWS ========= */

function addStudyRow() {

    const row =
        document.createElement(
            "div"
        );

    row.className =
        "entry-row";

    row.innerHTML = `

        <select class="subject-select"></select>

        <select class="topic-select">
            <option value="">
                Select Topic
            </option>
        </select>

        <select class="activity-select">
            <option>Lecture</option>
            <option>Notes</option>
            <option>Class Problems</option>
        </select>

        <input
            type="number"
            class="hours"
            step="0.25"
            min="0">

        <input
            type="number"
            class="questions"
            min="0">

        <select class="understanding">
            <option value="1">1 - Weak</option>
            <option value="2">2 - Basic</option>
            <option value="3">3 - Moderate</option>
            <option value="4">4 - Good</option>
            <option value="5">5 - Strong</option>
        </select>

        <input
            type="text"
            class="remarks"
            placeholder="Remarks">

        <button
            class="delete-row">
            X
        </button>

    `;

    document
        .getElementById(
            "entryRows"
        )
        .appendChild(row);

    populateSubjects(row);

    attachRowEvents(row);

}

function populateSubjects(row) {

    const subjectSelect =
        row.querySelector(
            ".subject-select"
        );

    subjectSelect.innerHTML =
        `<option value="">
            Select Subject
        </option>`;

    subjects.forEach(subject => {

        subjectSelect.innerHTML +=
        `
        <option value="${subject.subjectId}">
            ${subject.subjectId}
        </option>
        `;

    });

}

function attachRowEvents(row) {

    row.querySelector(
        ".subject-select"
    )
    .addEventListener(
        "change",
        async function() {

            const subjectId =
                this.value;

            const topicSelect =
                row.querySelector(
                    ".topic-select"
                );

            topicSelect.innerHTML =
                `<option value="">
                    Loading...
                </option>`;

            const response =
                await fetch(
`${API_BASE_URL}?action=getTopics&subjectId=${subjectId}`
                );

            const result =
                await response.json();

            topicSelect.innerHTML =
                `<option value="">
                    Select Topic
                </option>`;

            result.data.forEach(
                topic => {

                    topicSelect.innerHTML +=
                    `
                    <option value="${topic.topicId}">
                        ${topic.topicName}
                    </option>
                    `;

                }
            );

            updateSummary();

        }
    );

    row.querySelector(
        ".delete-row"
    )
    .addEventListener(
        "click",
        () => {

            row.remove();

            updateSummary();

        }
    );

    row.addEventListener(
        "input",
        updateSummary
    );

}

/* ========= SUMMARY ========= */

function updateSummary() {

    const rows =
        document.querySelectorAll(
            ".entry-row"
        );

    let totalHours = 0;
    let totalQuestions = 0;

    const subjectsSet =
        new Set();

    const topicsSet =
        new Set();

    rows.forEach(row => {

        totalHours +=
            Number(
                row.querySelector(
                    ".hours"
                ).value
            ) || 0;

        totalQuestions +=
            Number(
                row.querySelector(
                    ".questions"
                ).value
            ) || 0;

        const subject =
            row.querySelector(
                ".subject-select"
            ).value;

        const topic =
            row.querySelector(
                ".topic-select"
            ).value;

        if (subject)
            subjectsSet.add(
                subject
            );

        if (topic)
            topicsSet.add(
                topic
            );

    });

    document.getElementById(
        "totalHours"
    ).innerText =
        totalHours;

    document.getElementById(
        "totalQuestions"
    ).innerText =
        totalQuestions;

    document.getElementById(
        "totalTopics"
    ).innerText =
        topicsSet.size;

    document.getElementById(
        "totalSubjects"
    ).innerText =
        subjectsSet.size;

}

/* ========= SAVE ========= */

async function saveAllEntries() {

    const rows =
        document.querySelectorAll(
            ".entry-row"
        );

    if (!rows.length) {

        showToast(
            "No entries found"
        );

        return;

    }

    const entries = [];

    rows.forEach(row => {

        const subjectId =
            row.querySelector(
                ".subject-select"
            ).value;

        const topicId =
            row.querySelector(
                ".topic-select"
            ).value;

        if (!subjectId || !topicId)
            return;

        entries.push({

            date:
                document.getElementById(
                    "entryDate"
                ).value,

            subjectId,

            topicId,

            activityType:
                row.querySelector(
                    ".activity-select"
                ).value,

            hours:
                Number(
                    row.querySelector(
                        ".hours"
                    ).value
                ) || 0,

            questionsSolved:
                Number(
                    row.querySelector(
                        ".questions"
                    ).value
                ) || 0,

            understandingLevel:
                Number(
                    row.querySelector(
                        ".understanding"
                    ).value
                ),

            remarks:
                row.querySelector(
                    ".remarks"
                ).value

        });

    });

    if (!entries.length) {

        showToast(
            "Select subject and topic"
        );

        return;

    }

    const response =
        await fetch(
            API_BASE_URL,
            {
                method: "POST",
                body: JSON.stringify({
                    action:
                        "saveDailyEntries",
                    entries
                })
            }
        );

    const result =
        await response.json();

    showToast(
        result.message
    );

    document.getElementById(
        "entryRows"
    ).innerHTML = "";

    addStudyRow();

    updateSummary();

    await loadTodayEntries();

    await loadRecentEntries();

}

/* ========= TODAY ENTRIES ========= */

async function loadTodayEntries() {

    const date =
        document.getElementById(
            "entryDate"
        ).value;

    const response =
        await fetch(
`${API_BASE_URL}?action=getTodayEntries&date=${date}`
        );

    const result =
        await response.json();

    const tbody =
        document.getElementById(
            "todayEntriesBody"
        );

    tbody.innerHTML = "";

    let totalHours = 0;
    let totalQuestions = 0;

    const topicsSet =
        new Set();

    const subjectsSet =
        new Set();

    result.data.forEach(
        row => {

            tbody.innerHTML += `
                <tr>
                    <td>${row.date}</td>
                    <td>${row.subjectId}</td>
                    <td>${row.topicId}</td>
                    <td>${row.activityType}</td>
                    <td>${row.hours}</td>
                    <td>${row.questionsSolved}</td>
                </tr>
            `;

            totalHours +=
                Number(row.hours) || 0;

            totalQuestions +=
                Number(row.questionsSolved) || 0;

            subjectsSet.add(
                row.subjectId
            );

            topicsSet.add(
                row.topicId
            );

        }
    );

    document.getElementById(
        "totalHours"
    ).innerText =
        totalHours.toFixed(2);

    document.getElementById(
        "totalQuestions"
    ).innerText =
        totalQuestions;

    document.getElementById(
        "totalTopics"
    ).innerText =
        topicsSet.size;

    document.getElementById(
        "totalSubjects"
    ).innerText =
        subjectsSet.size;

}

/* ========= RECENT ENTRIES ========= */

async function loadRecentEntries() {

    const response =
        await fetch(
`${API_BASE_URL}?action=getRecentEntries&limit=10`
        );

    const result =
        await response.json();

    const tbody =
        document.getElementById(
            "recentEntriesBody"
        );

    tbody.innerHTML = "";

    result.data.forEach(
        row => {

            tbody.innerHTML += `
                <tr>
                    <td>${row.date}</td>
                    <td>${row.subjectId}</td>
                    <td>${row.topicId}</td>
                    <td>${row.activityType}</td>
                    <td>${row.hours}</td>
                    <td>${row.questionsSolved}</td>
                </tr>
            `;

        }
    );

}

/* ========= THEME ========= */

function toggleTheme() {

    document.body
        .classList
        .toggle("dark");

    localStorage.setItem(
        "theme",
        document.body.classList.contains(
            "dark"
        )
        ? "dark"
        : "light"
    );

}

function loadTheme() {

    const theme =
        localStorage.getItem(
            "theme"
        );

    if (theme === "dark")
        document.body
            .classList
            .add("dark");

}

/* ========= TOAST ========= */

function showToast(message) {

    const toast =
        document.getElementById(
            "toast"
        );

    toast.innerText =
        message;

    toast.style.display =
        "block";

    setTimeout(() => {

        toast.style.display =
            "none";

    }, 3000);

}
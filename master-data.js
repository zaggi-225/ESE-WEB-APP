const API_BASE_URL =
"https://script.google.com/macros/s/AKfycbwwssS2iHcBduO53G5zGoC7eTYK7d7jNKoVFSN3HhAXvXOdGFm0ShDtzCcmE8Z9rMOB0g/exec";

let allTopics = [];

const subjectSelect =
document.getElementById("subjectSelect");

const topicTableBody =
document.getElementById("topicTableBody");

const searchInput =
document.getElementById("searchInput");

document.addEventListener(
"DOMContentLoaded",
init
);

async function init() {


loadTheme();

await loadSubjects();

document
    .getElementById("themeToggle")
    .addEventListener(
        "click",
        toggleTheme
    );

document
    .getElementById("saveBtn")
    .addEventListener(
        "click",
        saveTopic
    );

document
    .getElementById("resetBtn")
    .addEventListener(
        "click",
        resetForm
    );

searchInput.addEventListener(
    "input",
    renderTopics
);


}

async function loadSubjects() {


const response =
    await fetch(
        `${API_BASE_URL}?action=getSubjects`
    );

const result =
    await response.json();

subjectSelect.innerHTML = "";

result.data.forEach(subject => {

    const option =
        document.createElement("option");

    option.value =
        subject.subjectId;

    option.textContent =
        `${subject.subjectId} - ${subject.subjectName}`;

    subjectSelect.appendChild(option);

});

subjectSelect.addEventListener(
    "change",
    loadSelectedSubject
);

await loadSelectedSubject();


}

async function loadSelectedSubject() {


const subjectId =
    subjectSelect.value;

await loadSummary(subjectId);

await loadTopics(subjectId);


}

async function loadSummary(subjectId) {


const response =
    await fetch(
        `${API_BASE_URL}?action=getSubjectSummary&subjectId=${subjectId}`
    );

const result =
    await response.json();

const d =
    result.data;

document.getElementById(
    "overviewContent"
).innerHTML = `

<div class="summary-grid">

    <div class="summary-item">
        Topics<br><b>${d.totalTopics}</b>
    </div>

    <div class="summary-item">
        Hours<br><b>${d.totalHours}</b>
    </div>

    <div class="summary-item">
        Problems<br><b>${d.totalProblems}</b>
    </div>

    <div class="summary-item">
        DPP<br><b>${d.totalDPP}</b>
    </div>

    <div class="summary-item">
        Rank Maker<br><b>${d.rankMakerTopics}</b>
    </div>

    <div class="summary-item">
        Critical<br><b>${d.criticalTopics}</b>
    </div>

    <div class="summary-item">
        Foundation<br><b>${d.foundationTopics}</b>
    </div>

</div>

`;


}

async function loadTopics(subjectId) {


const response =
    await fetch(
        `${API_BASE_URL}?action=getTopics&subjectId=${subjectId}`
    );

const result =
    await response.json();

allTopics =
    result.data;

renderTopics();


}

function renderTopics() {


const search =
    searchInput.value.toLowerCase();

topicTableBody.innerHTML = "";

allTopics
    .filter(topic =>
        topic.topicName
        .toLowerCase()
        .includes(search)
    )
    .forEach(topic => {

        const row =
            document.createElement("tr");

        row.innerHTML = `

        <td>${topic.topicId}</td>
        <td>${topic.topicName}</td>
        <td>${topic.topicType}</td>
        <td>${topic.topicWeightage}</td>
        <td>${topic.depthLevel}</td>
        <td>${topic.status}</td>
        <td>${topic.totalHours}</td>

        <td>
            <button
            class="edit-btn"
            onclick="editTopic('${topic.topicId}')">
            Edit
            </button>
        </td>

        <td>
            <button
            class="archive-btn"
            onclick="archiveTopic('${topic.topicId}')">
            Archive
            </button>
        </td>

        `;

        topicTableBody.appendChild(row);

    });


}

async function editTopic(topicId) {


const response =
    await fetch(
        `${API_BASE_URL}?action=getTopicById&topicId=${topicId}`
    );

const result =
    await response.json();

const topic =
    result.data;

document.getElementById(
    "editingTopicId"
).value =
    topic.topicId;

document.getElementById(
    "topicName"
).value =
    topic.topicName;

document.getElementById(
    "topicType"
).value =
    topic.topicType;

document.getElementById(
    "topicWeightage"
).value =
    topic.topicWeightage;

document.getElementById(
    "depthLevel"
).value =
    topic.depthLevel;

document.getElementById(
    "totalLectures"
).value =
    topic.totalLectures;

document.getElementById(
    "totalHours"
).value =
    topic.totalHours;

document.getElementById(
    "totalProblems"
).value =
    topic.totalClassProblems;

document.getElementById(
    "totalDPP"
).value =
    topic.totalDPPQuestions;

document.getElementById(
    "topicStatus"
).value =
    topic.status;

document.getElementById(
    "formTitle"
).innerText =
    "Edit Topic";


}

async function saveTopic() {


const editingId =
    document.getElementById(
        "editingTopicId"
    ).value;

const payload = {

    action:
        editingId
            ? "updateTopic"
            : "addTopic",

    topicId:
        editingId,

    subjectId:
        subjectSelect.value,

    topicName:
        document.getElementById("topicName").value,

    topicType:
        document.getElementById("topicType").value,

    topicWeightage:
        Number(document.getElementById("topicWeightage").value),

    depthLevel:
        document.getElementById("depthLevel").value,

    totalLectures:
        Number(document.getElementById("totalLectures").value),

    totalHours:
        Number(document.getElementById("totalHours").value),

    totalClassProblems:
        Number(document.getElementById("totalProblems").value),

    totalDPPQuestions:
        Number(document.getElementById("totalDPP").value),

    status:
        document.getElementById("topicStatus").value

};

const response =
    await fetch(
        API_BASE_URL,
        {
            method: "POST",
            body: JSON.stringify(payload)
        }
    );

const result =
    await response.json();

showToast(result.message);

resetForm();

await loadSelectedSubject();


}

async function archiveTopic(topicId) {


const confirmDelete =
    confirm(
        "Archive this topic?"
    );

if (!confirmDelete)
    return;

const response =
    await fetch(
        API_BASE_URL,
        {
            method: "POST",
            body: JSON.stringify({
                action: "deleteTopic",
                topicId
            })
        }
    );

const result =
    await response.json();

showToast(result.message);

await loadSelectedSubject();


}

function resetForm() {


document.getElementById(
    "editingTopicId"
).value = "";

document.getElementById(
    "formTitle"
).innerText =
    "Add Topic";

document.querySelectorAll(
    ".form-grid input"
).forEach(input => {
    input.value = "";
});


}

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

function toggleTheme() {


document.body
    .classList
    .toggle("dark");

localStorage.setItem(
    "theme",
    document.body.classList.contains("dark")
        ? "dark"
        : "light"
);


}

function loadTheme() {


const theme =
    localStorage.getItem(
        "theme"
    );

if (theme === "dark") {

    document.body
        .classList
        .add("dark");

}


}

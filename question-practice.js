const API_BASE_URL =
"https://script.google.com/macros/s/AKfycbwwssS2iHcBduO53G5zGoC7eTYK7d7jNKoVFSN3HhAXvXOdGFm0ShDtzCcmE8Z9rMOB0g/exec";

let subjects = [];
let resources = [];

/* ========= INIT ========= */

document.addEventListener(
  "DOMContentLoaded",
  init
);

async function init() {

  loadTheme();

  setTodayDate();

  await loadSubjects();
  await loadResources();

  addPracticeRow();

  document
    .getElementById("addPracticeRowBtn")
    .addEventListener(
      "click",
      addPracticeRow
    );

  document
    .getElementById("savePracticeBtn")
    .addEventListener(
      "click",
      savePracticeEntries
    );

  document
    .getElementById("themeToggle")
    .addEventListener(
      "click",
      toggleTheme
    );

  await loadTodayPractice();

  await loadRecentPractice();

}

/* ========= API ========= */

async function api(url) {

  const response =
    await fetch(url);

  return await response.json();

}

/* ========= DATE ========= */

function setTodayDate() {

  const today =
    new Date()
      .toISOString()
      .split("T")[0];

  document
    .getElementById("practiceDate")
    .value = today;

}

/* ========= LOAD SUBJECTS ========= */

async function loadSubjects() {

  const result =
    await api(
      `${API_BASE_URL}?action=getSubjects`
    );

  subjects =
    result.data || [];

}

/* ========= LOAD RESOURCES ========= */

async function loadResources() {

  const result =
    await api(
      `${API_BASE_URL}?action=getPracticeResources`
    );

  resources =
    result.data || [];

}

/* ========= ADD ROW ========= */

function addPracticeRow() {

  const row =
    document.createElement("div");

  row.className =
    "practice-row";

  row.innerHTML = `

    <select class="subject-select"></select>

    <select class="topic-select">
      <option value="">
        Select Topic
      </option>
    </select>

    <select class="source-type">

      <option value="">
        Source Type
      </option>

      <option value="DPP">
        DPP
      </option>

      <option value="PYQ">
        PYQ
      </option>

      <option value="Expected">
        Expected Questions
      </option>

      <option value="Random">
        Random Practice
      </option>

    </select>

    <select class="resource-select">
      <option value="">
        Resource
      </option>
    </select>

    <select class="year-select"></select>

    <input
      type="number"
      class="solved"
      min="0">

    <input
      type="number"
      class="correct"
      min="0">

    <input
      type="text"
      class="accuracy"
      value="0%"
      readonly>

    <select class="status">

      <option value="Completed">
        Completed
      </option>

      <option value="Partial">
        Partial
      </option>

      <option value="Skipped">
        Skipped
      </option>

    </select>

    <input
      type="text"
      class="remarks">

    <button class="delete-row">
      X
    </button>

  `;

  document
    .getElementById("practiceRows")
    .appendChild(row);

  populateSubjects(row);

  populateYears(row);

  attachRowEvents(row);

}

/* ========= SUBJECTS ========= */

function populateSubjects(row) {

  const select =
    row.querySelector(
      ".subject-select"
    );

  select.innerHTML =
    `<option value="">
      Subject
    </option>`;

  subjects.forEach(subject => {

    select.innerHTML +=
    `<option value="${subject.subjectId}">
      ${subject.subjectId}
    </option>`;

  });

}

/* ========= YEARS ========= */

function populateYears(row) {

  const yearSelect =
    row.querySelector(
      ".year-select"
    );

  yearSelect.innerHTML =
    `<option value="NA">
      NA
    </option>`;

  const currentYear =
    new Date()
      .getFullYear();

  for (
    let year = currentYear;
    year >= 2000;
    year--
  ) {

    yearSelect.innerHTML +=
    `<option value="${year}">
      ${year}
    </option>`;

  }

}

/* ========= EVENTS ========= */

function attachRowEvents(row) {

  row.querySelector(
    ".subject-select"
  ).addEventListener(
    "change",
    () => loadTopics(row)
  );

  row.querySelector(
    ".source-type"
  ).addEventListener(
    "change",
    () => updateResources(row)
  );

  row.querySelector(
    ".solved"
  ).addEventListener(
    "input",
    () => updateAccuracy(row)
  );

  row.querySelector(
    ".correct"
  ).addEventListener(
    "input",
    () => updateAccuracy(row)
  );

  row.querySelector(
    ".delete-row"
  ).addEventListener(
    "click",
    () => {

      row.remove();

      calculateLiveSummary();

    }
  );

}

/* ========= TOPICS ========= */

async function loadTopics(row) {

  const subjectId =
    row.querySelector(
      ".subject-select"
    ).value;

  if (!subjectId)
    return;

  const result =
    await api(
`${API_BASE_URL}?action=getTopics&subjectId=${subjectId}`
    );

  const topicSelect =
    row.querySelector(
      ".topic-select"
    );

  topicSelect.innerHTML =
    `<option value="ALL">
      All Topics
    </option>`;

  result.data.forEach(topic => {

    topicSelect.innerHTML +=
    `<option value="${topic.topicId}">
      ${topic.topicName}
    </option>`;

  });

}

/* ========= RESOURCE LOGIC ========= */

function updateResources(row) {

  const type =
    row.querySelector(
      ".source-type"
    ).value;

  const resourceSelect =
    row.querySelector(
      ".resource-select"
    );

  resourceSelect.innerHTML =
    `<option value="">
      Resource
    </option>`;

  resources
    .filter(resource => {

      if (type === "DPP")
        return resource.resourceType === "DPP";

      if (type === "PYQ")
        return resource.resourceType === "PYQ";

      if (type === "Expected")
        return resource.resourceType === "Expected";

      if (type === "Random")
        return resource.resourceType === "Random";

      return false;

    })
    .forEach(resource => {

      resourceSelect.innerHTML +=
      `<option value="${resource.resourceName}">
        ${resource.resourceName}
      </option>`;

    });

}

/* ========= ACCURACY ========= */

function updateAccuracy(row) {

  const solved =
    Number(
      row.querySelector(
        ".solved"
      ).value
    ) || 0;

  const correct =
    Number(
      row.querySelector(
        ".correct"
      ).value
    ) || 0;

  const accuracy =
    solved === 0
      ? 0
      : (
          correct /
          solved *
          100
        ).toFixed(2);

  row.querySelector(
    ".accuracy"
  ).value =
    accuracy + "%";

  calculateLiveSummary();

}
/* ========= LIVE SUMMARY ========= */

function calculateLiveSummary() {

  const rows =
    document.querySelectorAll(
      ".practice-row"
    );

  let solved = 0;
  let correct = 0;

  const subjects =
    new Set();

  const topics =
    new Set();

  rows.forEach(row => {

    const solvedValue =
      Number(
        row.querySelector(
          ".solved"
        ).value
      ) || 0;

    const correctValue =
      Number(
        row.querySelector(
          ".correct"
        ).value
      ) || 0;

    solved += solvedValue;
    correct += correctValue;

    const subject =
      row.querySelector(
        ".subject-select"
      ).value;

    const topic =
      row.querySelector(
        ".topic-select"
      ).value;

    if (subject)
      subjects.add(subject);

    if (
      topic &&
      topic !== "ALL"
    ) {
      topics.add(topic);
    }

  });

  const accuracy =
    solved === 0
      ? 0
      : (
          correct /
          solved *
          100
        ).toFixed(2);

  document
    .getElementById(
      "totalSolved"
    ).innerText =
    solved;

  document
    .getElementById(
      "totalCorrect"
    ).innerText =
    correct;

  document
    .getElementById(
      "overallAccuracy"
    ).innerText =
    accuracy + "%";

  document
    .getElementById(
      "totalSubjects"
    ).innerText =
    subjects.size;

  document
    .getElementById(
      "totalTopics"
    ).innerText =
    topics.size;

}

/* ========= VALIDATION ========= */

function validateEntries() {

  const rows =
    document.querySelectorAll(
      ".practice-row"
    );

  for (const row of rows) {

    const subject =
      row.querySelector(
        ".subject-select"
      ).value;

    const topic =
      row.querySelector(
        ".topic-select"
      ).value;

    const sourceType =
      row.querySelector(
        ".source-type"
      ).value;

    const resource =
      row.querySelector(
        ".resource-select"
      ).value;

    const solved =
      Number(
        row.querySelector(
          ".solved"
        ).value
      ) || 0;

    const correct =
      Number(
        row.querySelector(
          ".correct"
        ).value
      ) || 0;

    if (!subject) {

      showToast(
        "Select Subject"
      );

      return false;

    }

    if (!topic) {

      showToast(
        "Select Topic"
      );

      return false;

    }

    if (!sourceType) {

      showToast(
        "Select Source Type"
      );

      return false;

    }

    if (!resource) {

      showToast(
        "Select Resource"
      );

      return false;

    }

    if (solved <= 0) {

      showToast(
        "Questions Solved must be greater than 0"
      );

      return false;

    }

    if (
      correct > solved
    ) {

      showToast(
        "Correct Questions cannot exceed Solved Questions"
      );

      return false;

    }

  }

  return true;

}

/* ========= SAVE ========= */

async function savePracticeEntries() {

  if (
    !validateEntries()
  ) {
    return;
  }

  const rows =
    document.querySelectorAll(
      ".practice-row"
    );

  const entries = [];

  rows.forEach(row => {

    const sourceType =
      row.querySelector(
        ".source-type"
      ).value;

    let sourceDetail =
      row.querySelector(
        ".resource-select"
      ).value;

    const year =
      row.querySelector(
        ".year-select"
      ).value;

    if (
      sourceType === "PYQ" &&
      year !== "NA"
    ) {

      sourceDetail +=
        " " + year;

    }

    entries.push({

      date:
        document
          .getElementById(
            "practiceDate"
          )
          .value,

      subjectId:
        row.querySelector(
          ".subject-select"
        ).value,

      topicId:
        row.querySelector(
          ".topic-select"
        ).value,

      sourceType,

      sourceDetail,

      questionsSolved:
        Number(
          row.querySelector(
            ".solved"
          ).value
        ) || 0,

      correctQuestions:
        Number(
          row.querySelector(
            ".correct"
          ).value
        ) || 0,

      status:
        row.querySelector(
          ".status"
        ).value,

      remarks:
        row.querySelector(
          ".remarks"
        ).value

    });

  });

  const response =
    await fetch(
      API_BASE_URL,
      {
        method: "POST",
        body: JSON.stringify({

          action:
            "saveQuestionPractice",

          entries

        })
      }
    );

  const result =
    await response.json();

  showToast(
    result.message
  );

  document
    .getElementById(
      "practiceRows"
    ).innerHTML = "";

  addPracticeRow();

  calculateLiveSummary();

  await loadTodayPractice();

  await loadRecentPractice();

}

/* ========= TODAY PRACTICE ========= */

async function loadTodayPractice() {

  const date =
    document
      .getElementById(
        "practiceDate"
      )
      .value;

  const result =
    await api(
`${API_BASE_URL}?action=getQuestionPracticeByDate&date=${date}`
    );

  const body =
    document
      .getElementById(
        "todayPracticeBody"
      );

  body.innerHTML = "";

  let solved = 0;
  let correct = 0;

  const subjects =
    new Set();

  const topics =
    new Set();

  result.data.forEach(item => {

    solved +=
      Number(
        item.questionsSolved
      ) || 0;

    correct +=
      Number(
        item.correctQuestions
      ) || 0;

    subjects.add(
      item.subjectId
    );

    if (
      item.topicId !==
      "ALL"
    ) {

      topics.add(
        item.topicId
      );

    }

    body.innerHTML += `

      <tr>

        <td>${item.date}</td>

        <td>${item.subjectId}</td>

        <td>${item.topicName}</td>

        <td>${item.sourceDetail}</td>

        <td>${item.questionsSolved}</td>

        <td>${item.correctQuestions}</td>

        <td>${item.accuracy}%</td>

        <td>${item.status}</td>

      </tr>

    `;

  });

  const accuracy =
    solved === 0
      ? 0
      : (
          correct /
          solved *
          100
        ).toFixed(2);

  document
    .getElementById(
      "totalSolved"
    ).innerText =
    solved;

  document
    .getElementById(
      "totalCorrect"
    ).innerText =
    correct;

  document
    .getElementById(
      "overallAccuracy"
    ).innerText =
    accuracy + "%";

  document
    .getElementById(
      "totalSubjects"
    ).innerText =
    subjects.size;

  document
    .getElementById(
      "totalTopics"
    ).innerText =
    topics.size;

}

/* ========= RECENT PRACTICE ========= */

async function loadRecentPractice() {

  const result =
    await api(
`${API_BASE_URL}?action=getRecentQuestionPractice`
    );

  const body =
    document
      .getElementById(
        "recentPracticeBody"
      );

  body.innerHTML = "";

  result.data.forEach(item => {

    body.innerHTML += `

      <tr>

        <td>${item.date}</td>

        <td>${item.subjectId}</td>

        <td>${item.topicName}</td>

        <td>${item.sourceDetail}</td>

        <td>${item.questionsSolved}</td>

        <td>${item.correctQuestions}</td>

        <td>${item.accuracy}%</td>

        <td>${item.status}</td>

      </tr>

    `;

  });

}
/* ========= CUSTOM RESOURCE ========= */

function addCustomResourceSupport(row) {

  const resourceSelect =
    row.querySelector(
      ".resource-select"
    );

  if (
    row.querySelector(
      ".custom-resource"
    )
  ) {
    return;
  }

  const customInput =
    document.createElement(
      "input"
    );

  customInput.type =
    "text";

  customInput.placeholder =
    "Custom Resource";

  customInput.className =
    "custom-resource";

  customInput.style.display =
    "none";

  resourceSelect.parentNode.insertBefore(
    customInput,
    resourceSelect.nextSibling
  );

  resourceSelect.addEventListener(
    "change",
    () => {

      if (
        resourceSelect.value ===
        "Custom"
      ) {

        customInput.style.display =
          "block";

      } else {

        customInput.style.display =
          "none";

      }

    }
  );

}

/* ========= RESOURCE UPDATE OVERRIDE ========= */

function updateResources(row) {

  const type =
    row.querySelector(
      ".source-type"
    ).value;

  const resourceSelect =
    row.querySelector(
      ".resource-select"
    );

  resourceSelect.innerHTML =
    `<option value="">
      Resource
    </option>`;

  let filtered = [];

  if (type === "DPP") {

    filtered =
      resources.filter(
        resource =>
          resource.resourceType ===
          "DPP"
      );

  }

  if (type === "PYQ") {

    filtered =
      resources.filter(
        resource =>
          resource.resourceType ===
          "PYQ"
      );

  }

  if (type === "Expected") {

    filtered =
      resources.filter(
        resource =>
          resource.resourceType ===
          "Expected"
      );

  }

  if (type === "Random") {

    filtered =
      resources.filter(
        resource =>
          resource.resourceType ===
          "Random"
      );

  }

  filtered.forEach(resource => {

    resourceSelect.innerHTML +=
    `<option value="${resource.resourceName}">
      ${resource.resourceName}
    </option>`;

  });

  addCustomResourceSupport(
    row
  );

}

/* ========= SAVE DETAIL HELPER ========= */

function getSourceDetail(row) {

  const resource =
    row.querySelector(
      ".resource-select"
    ).value;

  const custom =
    row.querySelector(
      ".custom-resource"
    );

  const sourceType =
    row.querySelector(
      ".source-type"
    ).value;

  const year =
    row.querySelector(
      ".year-select"
    ).value;

  let detail =
    resource;

  if (
    resource === "Custom" &&
    custom
  ) {

    detail =
      custom.value.trim();

  }

  if (
    sourceType === "PYQ" &&
    year !== "NA"
  ) {

    detail +=
      " " + year;

  }

  return detail;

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

/* ========= THEME ========= */

function toggleTheme() {

  document.body
    .classList
    .toggle("dark");

  localStorage.setItem(
    "theme",

    document.body
      .classList
      .contains("dark")
      ? "dark"
      : "light"

  );

}

function loadTheme() {

  const theme =
    localStorage.getItem(
      "theme"
    );

  if (
    theme === "dark"
  ) {

    document.body
      .classList
      .add("dark");

  }

}

/* ========= ERROR HANDLER ========= */

window.addEventListener(
  "error",
  event => {

    console.error(
      event.error
    );

  }
);

/* ========= DEBUG ========= */

function log(data) {

  console.log(data);

}
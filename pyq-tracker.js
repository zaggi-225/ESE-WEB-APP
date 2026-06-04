/* =====================================================
CONFIG
===================================================== */

const API_BASE =

  "https://script.google.com/macros/s/AKfycbwwssS2iHcBduO53G5zGoC7eTYK7d7jNKoVFSN3HhAXvXOdGFm0ShDtzCcmE8Z9rMOB0g/exec";

/* =====================================================
GLOBAL STATE
===================================================== */

let subjects = [];

let topics = [];

let selectedSubject = "";

let selectedTopic = "";

let accuracyChart = null;

let improvementChart = null;

/* =====================================================
API HELPER
===================================================== */

async function api(

  action,

  params = {}

) {

  try {

    const query =

      new URLSearchParams({

        action,

        ...params

      });

    const response =

      await fetch(

        `${API_BASE}?${query}`

      );

    return await response.json();

  }

  catch(error) {

    console.error(error);

    showToast(

      "API Error",

      "error"

    );

    return {

      success:false

    };

  }

}

/* =====================================================
THEME
===================================================== */

function initializeTheme() {

  const savedTheme =

    localStorage.getItem(
      "pyqTheme"
    );

  if (

    savedTheme ===
    "dark"

  ) {

    document.body.classList.add(
      "dark"
    );

  }

}

function toggleTheme() {

  document.body.classList.toggle(
    "dark"
  );

  const dark =

    document.body.classList.contains(
      "dark"
    );

  localStorage.setItem(

    "pyqTheme",

    dark
      ? "dark"
      : "light"

  );

}

/* =====================================================
TOAST
===================================================== */

function showToast(

  message,

  type = "success"

) {

  const toast =

    document.getElementById(
      "toast"
    );

  toast.className = "";

  toast.classList.add(

    `toast-${type}`

  );

  toast.innerHTML = message;

  toast.style.display = "block";

  setTimeout(

    () => {

      toast.style.display =
        "none";

    },

    3000

  );

}

/* =====================================================
SUBJECTS
===================================================== */

async function loadSubjects() {

  const result =

    await api(
      "getSubjects"
    );

  if (
    !result.success
  ) return;

  subjects =
    result.data || [];

  const select =

    document.getElementById(
      "subjectSelect"
    );

  select.innerHTML =

    `
      <option value="">
        Select Subject
      </option>
    `;

  subjects.forEach(subject => {

    select.innerHTML += `

      <option
        value="${subject.subjectId}">

        ${subject.subjectName}

      </option>

    `;

  });

}

/* =====================================================
TOPICS
===================================================== */

async function loadTopics(

  subjectId

) {

  const select =

    document.getElementById(
      "topicSelect"
    );

  select.innerHTML =

    `
      <option value="">
        Loading...
      </option>
    `;

  const result =

    await api(

      "getTopicsBySubject",

      {

        subjectId

      }

    );

  if (
    !result.success
  ) return;

  topics =
    result.data || [];

  select.innerHTML =

    `
      <option value="">
        Select Topic
      </option>

      <option value="ALL">
        ALL TOPICS
      </option>
    `;

  topics.forEach(topic => {

    select.innerHTML += `

      <option
        value="${topic.topicId}">

        ${topic.topicName}

      </option>

    `;

  });

}

/* =====================================================
DASHBOARD
===================================================== */

async function loadDashboard() {

  const result =

    await api(
      "getPyqDashboard"
    );

  if (
    !result.success
  ) return;

  document.getElementById(

    "coveragePercent"

  ).innerText =

    `${result.coveragePercent}%`;

  document.getElementById(

    "averageAccuracy"

  ).innerText =

    `${result.averageAccuracy}%`;

  document.getElementById(

    "dueTodayCount"

  ).innerText =

    result.dueToday;

  document.getElementById(

    "dueTomorrowCount"

  ).innerText =

    result.dueTomorrow;

  document.getElementById(

    "totalPyqs"

  ).innerText =

    result.totalPyqs;

  document.getElementById(

    "completedPyqs"

  ).innerText =

    result.completedPyqs;

}

/* =====================================================
INITIAL LOAD
===================================================== */

async function initialLoad() {

  initializeTheme();

  await loadSubjects();

  await loadDashboard();

  showToast(

    "PYQ Tracker Ready"

  );

}
/* =====================================================
DUE TODAY
===================================================== */

async function loadDueToday() {

  const result =

    await api(
      "getDueTodayPyqs"
    );

  const container =

    document.getElementById(
      "todayDueContainer"
    );

  const badge =

    document.getElementById(
      "todayDueBadge"
    );

  if (

    !result.success

  ) {

    container.innerHTML =

      `
      <div class="empty-state">
        Failed To Load
      </div>
      `;

    return;

  }

  const rows =

    result.data || [];

  badge.innerText =

    `${rows.length} Due`;

  if (
    rows.length === 0
  ) {

    container.innerHTML =

      `
      <div class="empty-state">
        No PYQs Due Today
      </div>
      `;

    return;

  }

  container.innerHTML = "";

  rows.forEach(row => {

    container.innerHTML += `

      <div class="due-card">

        <h4>

          ${row.topicName || row.topicId}

        </h4>

        <p>

          <strong>
            Exam:
          </strong>

          ${row.examType}

        </p>

        <p>

          <strong>
            Year:
          </strong>

          ${row.pyqYear}

        </p>

        <p>

          <strong>
            Round:
          </strong>

          ${row.revisionRound}

        </p>

        <p>

          <strong>
            Next Revision:
          </strong>

          ${row.nextRevisionDate}

        </p>

      </div>

    `;

  });

}

/* =====================================================
DUE TOMORROW
===================================================== */

async function loadDueTomorrow() {

  const result =

    await api(
      "getDueTomorrowPyqs"
    );

  const container =

    document.getElementById(
      "tomorrowDueContainer"
    );

  const badge =

    document.getElementById(
      "tomorrowDueBadge"
    );

  if (

    !result.success

  ) {

    container.innerHTML =

      `
      <div class="empty-state">
        Failed To Load
      </div>
      `;

    return;

  }

  const rows =

    result.data || [];

  badge.innerText =

    `${rows.length} Due`;

  if (
    rows.length === 0
  ) {

    container.innerHTML =

      `
      <div class="empty-state">
        No PYQs Due Tomorrow
      </div>
      `;

    return;

  }

  container.innerHTML = "";

  rows.forEach(row => {

    container.innerHTML += `

      <div class="due-card">

        <h4>

          ${row.topicName || row.topicId}

        </h4>

        <p>

          <strong>
            Exam:
          </strong>

          ${row.examType}

        </p>

        <p>

          <strong>
            Year:
          </strong>

          ${row.pyqYear}

        </p>

        <p>

          <strong>
            Round:
          </strong>

          ${row.revisionRound}

        </p>

        <p>

          <strong>
            Due Tomorrow
          </strong>

        </p>

      </div>

    `;

  });

}

/* =====================================================
DASHBOARD REFRESH
===================================================== */

async function refreshDashboard() {

  await loadDashboard();

  await loadDueToday();

  await loadDueTomorrow();

}

/* =====================================================
ENHANCED INITIAL LOAD
===================================================== */

async function initialLoad() {

  initializeTheme();

  await loadSubjects();

  await refreshDashboard();

  showToast(

    "PYQ Tracker Ready"

  );

}
/* =====================================================
SUBJECT CHANGE
===================================================== */

async function handleSubjectChange() {

  selectedSubject =

    document.getElementById(
      "subjectSelect"
    ).value;

  selectedTopic = "";

  clearTopicSections();

  if (
    !selectedSubject
  ) {

    return;

  }

  await loadTopics(
    selectedSubject
  );

}

/* =====================================================
TOPIC CHANGE
===================================================== */

async function handleTopicChange() {

  selectedTopic =

    document.getElementById(
      "topicSelect"
    ).value;

  if (
    !selectedTopic
  ) {

    clearTopicSections();

    return;

  }

  if (
    selectedTopic ===
    "ALL"
  ) {

    await loadSubjectSnapshot(
      selectedSubject
    );

    return;

  }

  await loadTopicSummary(
  selectedTopic
);

await loadTopicReadiness(
  selectedTopic
);

await loadPyqMatrix(
  selectedTopic
);

await loadAccuracyChart(
  selectedTopic
);

await loadImprovementChart(
  selectedTopic
);

await loadSubjectSnapshotCards(
  selectedSubject
);
}

/* =====================================================
CLEAR TOPIC AREA
===================================================== */

function clearTopicSections() {

  document.getElementById(
    "selectedTopicName"
  ).innerText = "—";

  document.getElementById(
    "topicCoverage"
  ).innerText = "0%";

  document.getElementById(
    "topicAccuracy"
  ).innerText = "0%";

  document.getElementById(
    "completedTopicPyqs"
  ).innerText = "0";

  document.getElementById(
    "pendingTopicPyqs"
  ).innerText = "0";

  document.getElementById(
    "strongestExam"
  ).innerText = "—";

  document.getElementById(
    "weakestExam"
  ).innerText = "—";

}

/* =====================================================
TOPIC SUMMARY
===================================================== */

async function loadTopicSummary(
  topicId
) {

  const status =

    await api(

      "getTopicPyqStatus",

      {
        topicId
      }

    );

  const readiness =

    await api(

      "getTopicReadinessScore",

      {
        topicId
      }

    );

  if (

    !status.success

    ||

    !readiness.success

  ) {

    return;

  }

  document.getElementById(
    "selectedTopicName"
  ).innerText =

    status.topicName
    ||
    topicId;

  document.getElementById(
    "topicCoverage"
  ).innerText =

    `${readiness.coveragePercent}%`;

  document.getElementById(
    "topicAccuracy"
  ).innerText =

    `${readiness.averageAccuracy}%`;

  let total = 0;

  let completed = 0;

  const examScores = {};

  Object.keys(
    status.matrix
  ).forEach(exam => {

    let score = 0;

    let count = 0;

    status.matrix[
      exam
    ].forEach(row => {

      if (
        row.questionsAsked > 0
      ) {

        total++;

      }

      if (
        row.rounds > 0
      ) {

        completed++;

      }

      if (
        row.rounds > 0
      ) {

        score +=
          row.rounds;

      }

      count++;

    });

    examScores[
      exam
    ] =

      count
      ?

      score / count

      :

      0;

  });

  document.getElementById(
    "completedTopicPyqs"
  ).innerText =

    completed;

  document.getElementById(
    "pendingTopicPyqs"
  ).innerText =

    Math.max(
      total - completed,
      0
    );

  const strongest =

    Object.entries(
      examScores
    )

    .sort(
      (
        a,
        b
      ) =>

        b[1] - a[1]

    )[0];

  const weakest =

    Object.entries(
      examScores
    )

    .sort(
      (
        a,
        b
      ) =>

        a[1] - b[1]

    )[0];

  document.getElementById(
    "strongestExam"
  ).innerText =

    strongest
      ? strongest[0]
      : "—";

  document.getElementById(
    "weakestExam"
  ).innerText =

    weakest
      ? weakest[0]
      : "—";

}

/* =====================================================
SUBJECT SNAPSHOT (ALL TOPICS)
===================================================== */

async function loadSubjectSnapshot(
  subjectId
) {

  const readiness =

    await api(

      "getSubjectReadinessScore",

      {
        subjectId
      }

    );

  const accuracy =

    await api(

      "getSubjectAccuracyTrend",

      {
        subjectId
      }

    );

  if (
    !readiness.success
  ) {

    return;

  }

  document.getElementById(
    "selectedTopicName"
  ).innerText =

    "ALL TOPICS";

  document.getElementById(
    "topicCoverage"
  ).innerText =

    `${readiness.coveragePercent}%`;

  document.getElementById(
    "topicAccuracy"
  ).innerText =

    `${accuracy.averageAccuracy}%`;

  document.getElementById(
    "completedTopicPyqs"
  ).innerText =

    "-";

  document.getElementById(
    "pendingTopicPyqs"
  ).innerText =

    "-";

  document.getElementById(
    "strongestExam"
  ).innerText =

    "SUBJECT MODE";

  document.getElementById(
    "weakestExam"
  ).innerText =

    "SUBJECT MODE";

}
/* =====================================================
TOPIC READINESS
===================================================== */

async function loadTopicReadiness(
  topicId
) {

  const result =

    await api(

      "getTopicReadinessScore",

      {
        topicId
      }

    );

  if (
    !result.success
  ) {

    return;

  }

  document.getElementById(
    "readinessScore"
  ).innerText =

    result.readinessScore;

  document.getElementById(
    "readinessCoverage"
  ).innerText =

    `${result.coveragePercent}%`;

  document.getElementById(
    "readinessAccuracy"
  ).innerText =

    `${result.averageAccuracy}%`;

  document.getElementById(
    "averageRounds"
  ).innerText =

    result.averageRounds;

  document.getElementById(
    "resultScore"
  ).innerText =

    result.resultScore;

  const scoreElement =

    document.getElementById(
      "readinessScore"
    );

  scoreElement.className =
    "readiness-score";

  if (
    result.readinessScore >= 80
  ) {

    scoreElement.classList.add(
      "readiness-excellent"
    );

  }

  else if (
    result.readinessScore >= 60
  ) {

    scoreElement.classList.add(
      "readiness-good"
    );

  }

  else if (
    result.readinessScore >= 40
  ) {

    scoreElement.classList.add(
      "readiness-average"
    );

  }

  else {

    scoreElement.classList.add(
      "readiness-poor"
    );

  }

  await loadRevisionTargets(
    topicId
  );

}

/* =====================================================
REVISION TARGETS
===================================================== */

async function loadRevisionTargets(
  topicId
) {

  const result =

    await api(

      "getTopicRevisionTargets",

      {
        topicId
      }

    );

  if (
    !result.success
  ) {

    return;

  }

  updateTarget(

    "dppTarget",

    result.dpp,

    2

  );

  updateTarget(

    "gateTarget",

    result.gate,

    4

  );

  updateTarget(

    "esePreTarget",

    result.esePre,

    4

  );

  updateTarget(

    "eseMainsTarget",

    result.eseMains,

    4

  );

}

function updateTarget(

  id,

  value,

  target

) {

  const element =

    document.getElementById(
      id
    );

  element.innerText =

    `${value} / ${target}`;

  element.className =
    "target-progress";

  if (
    value >= target
  ) {

    element.classList.add(
      "target-complete"
    );

  }

  else if (
    value > 0
  ) {

    element.classList.add(
      "target-progressing"
    );

  }

  else {

    element.classList.add(
      "target-pending"
    );

  }

}

/* =====================================================
SUBJECT SNAPSHOT
===================================================== */
/* =====================================================
SUBJECT SNAPSHOT
===================================================== */

async function loadSubjectSnapshotCards(
  subjectId
) {

  const readiness =

    await api(

      "getSubjectReadinessScore",

      {
        subjectId
      }

    );

  const accuracy =

    await api(

      "getSubjectAccuracyTrend",

      {
        subjectId
      }

    );

  if (
    !readiness.success
  ) {

    return;

  }

  if (
    !accuracy.success
  ) {

    return;

  }

  document.getElementById(
    "subjectCoverage"
  ).innerText =

    `${readiness.coveragePercent}%`;

  document.getElementById(
    "subjectAccuracy"
  ).innerText =

    `${Math.round(
      accuracy.averageAccuracy
    )}%`;

  document.getElementById(
    "subjectReadiness"
  ).innerText =

    readiness.readinessScore;

}

/* =====================================================
EXAM SNAPSHOT
===================================================== */

async function loadExamSnapshots() {

  await loadExamCard(
    "GATE",
    "gate"
  );

  await loadExamCard(
    "ESE_PRE",
    "esePre"
  );

  await loadExamCard(
    "ESE_MAINS",
    "eseMains"
  );

  await loadExamCard(
    "IAS",
    "ias"
  );

  await loadExamCard(
    "IFS",
    "ifs"
  );

}

async function loadExamCard(

  examType,

  prefix

) {

  const result =

    await api(

      "getExamReadinessScore",

      {
        examType
      }

    );

  if (
    !result.success
  ) {

    return;

  }

  const scoreElement =

    document.getElementById(

      `${prefix}Readiness`

    );

  scoreElement.innerText =

    result.readinessScore;

  document.getElementById(

    `${prefix}Accuracy`

  ).innerText =

    `Accuracy: ${result.averageAccuracy}%`;

  scoreElement.className =
    "exam-score";

  if (
    result.readinessScore >= 80
  ) {

    scoreElement.classList.add(
      "exam-excellent"
    );

  }

  else if (
    result.readinessScore >= 60
  ) {

    scoreElement.classList.add(
      "exam-good"
    );

  }

  else if (
    result.readinessScore >= 40
  ) {

    scoreElement.classList.add(
      "exam-average"
    );

  }

  else {

    scoreElement.classList.add(
      "exam-poor"
    );

  }

}
/* =====================================================
PYQ MATRIX
===================================================== */

async function loadPyqMatrix(
  topicId
) {

  const result =

    await api(

      "getTopicPyqStatus",

      {
        topicId
      }

    );

  if (
    !result.success
  ) {

    return;

  }

  const container =

    document.getElementById(
      "pyqMatrix"
    );

  const matrix =
    result.matrix || {};

  let html = "";

  Object.keys(
    matrix
  ).forEach(exam => {

    html += `

      <div class="matrix-section">

        <h4>
          ${exam}
        </h4>

        <table
          class="matrix-table">

          <thead>

            <tr>

              <th>
                Year
              </th>

              <th>
                Questions
              </th>

              <th>
                Status
              </th>

            </tr>

          </thead>

          <tbody>

    `;

    matrix[
      exam
    ].forEach(row => {

      let statusClass =
        "pending";

      if (
        row.status.includes(
          "✓"
        )
      ) {

        statusClass =
          "done";

      }

      if (
        row.status === "O"
      ) {

        statusClass =
          "no-question";

      }

      html += `

        <tr>

          <td>
            ${row.year}
          </td>

          <td>
            ${row.questionsAsked}
          </td>

          <td
            class="${statusClass}">

            ${row.status}

          </td>

        </tr>

      `;

    });

    html += `

          </tbody>

        </table>

      </div>

    `;

  });

  container.innerHTML =
    html;

}
/* =====================================================
ACCURACY TREND CHART
===================================================== */

async function loadAccuracyChart(
  topicId
) {

  const result =

    await api(

      "getTopicAccuracyTrend",

      {
        topicId
      }

    );

  if (
    !result.success
  ) {

    return;

  }

  const rows =
    result.data || [];

  const labels =

    rows.map(

      row =>

        `${row.examType}-${row.pyqYear}-R${row.round}`

    );

  const accuracyData =

    rows.map(

      row =>

        row.accuracy

    );

  const canvas =

    document.getElementById(
      "accuracyChart"
    );

  if (
    accuracyChart
  ) {

    accuracyChart.destroy();

  }

  accuracyChart =

    new Chart(

      canvas,

      {

        type:"line",

        data:{

          labels,

          datasets:[{

            label:
              "Accuracy %",

            data:
              accuracyData,

            borderWidth:3,

            tension:0.25,

            fill:false

          }]

        },

        options:{

          responsive:true,

          maintainAspectRatio:false,

          plugins:{

            legend:{

              display:true

            }

          },

          scales:{

            y:{

              beginAtZero:true,

              max:100

            }

          }

        }

      }

    );

}

/* =====================================================
IMPROVEMENT CURVE
===================================================== */

async function loadImprovementChart(
  topicId
) {

  const result =

    await api(

      "getTopicImprovementCurve",

      {
        topicId
      }

    );

  if (
    !result.success
  ) {

    return;

  }

  const canvas =

    document.getElementById(
      "improvementChart"
    );

  if (
    improvementChart
  ) {

    improvementChart.destroy();

  }

  const datasets = [];

  Object.keys(
    result
  ).forEach(exam => {

    if (

      exam === "success"

      ||

      exam === "topicId"

    ) {

      return;

    }

    datasets.push({

      label: exam,

      data:

        result[
          exam
        ].map(

          row => ({

            x: row[0],

            y: row[1]

          })

        ),

      borderWidth:3,

      tension:0.25,

      fill:false

    });

  });

  improvementChart =

    new Chart(

      canvas,

      {

        type:"line",

        data:{

          datasets

        },

        options:{

          responsive:true,

          maintainAspectRatio:false,

          parsing:false,

          plugins:{

            legend:{

              display:true

            }

          },

          scales:{

            x:{

              type:"linear",

              title:{

                display:true,

                text:"Revision Round"

              }

            },

            y:{

              beginAtZero:true,

              max:100,

              title:{

                display:true,

                text:"Accuracy %"

              }

            }

          }

        }

      }

    );

}
/* =====================================================
EVENT BINDINGS
===================================================== */

function bindEvents() {

  const subjectSelect =

    document.getElementById(
      "subjectSelect"
    );

  if (
    subjectSelect
  ) {

    subjectSelect.addEventListener(

      "change",

      async () => {

        await handleSubjectChange();

      }

    );

  }

  const topicSelect =

    document.getElementById(
      "topicSelect"
    );

  if (
    topicSelect
  ) {

    topicSelect.addEventListener(

      "change",

      async () => {

        await handleTopicChange();

      }

    );

  }

  const themeBtn =

    document.getElementById(
      "themeToggle"
    );

  if (
    themeBtn
  ) {

    themeBtn.addEventListener(

      "click",

      () => {

        toggleTheme();

      }

    );

  }

  const refreshBtn =

    document.getElementById(
      "refreshBtn"
    );

  if (
    refreshBtn
  ) {

    refreshBtn.addEventListener(

      "click",

      async () => {

        await refreshEntirePage();

      }

    );

  }

}

/* =====================================================
REFRESH PAGE
===================================================== */

async function refreshEntirePage() {

  try {

    await refreshDashboard();

    if (

      selectedSubject

      &&

      selectedTopic

    ) {

      if (

        selectedTopic ===
        "ALL"

      ) {

        await loadSubjectSnapshot(
          selectedSubject
        );

        await loadSubjectSnapshotCards(
          selectedSubject
        );

      }

      else {

        await loadTopicSummary(
          selectedTopic
        );

        await loadTopicReadiness(
          selectedTopic
        );

        await loadPyqMatrix(
          selectedTopic
        );

        await loadAccuracyChart(
          selectedTopic
        );

        await loadImprovementChart(
          selectedTopic
        );

        await loadSubjectSnapshotCards(
          selectedSubject
        );

      }

    }

    await loadExamSnapshots();

    showToast(
      "Dashboard Refreshed"
    );

  }

  catch(error) {

    console.error(error);

    showToast(
      "Refresh Failed",
      "error"
    );

  }

}

/* =====================================================
PAGE STARTUP
===================================================== */

async function startPyqTracker() {

  try {

    await initialLoad();

    bindEvents();

    await loadExamSnapshots();

    showToast(

      "PYQ Tracker Loaded"

    );

  }

  catch(error) {

    console.error(error);

    showToast(

      "Startup Failed",

      "error"

    );

  }

}

/* =====================================================
DOM READY
===================================================== */

document.addEventListener(

  "DOMContentLoaded",

  async () => {

    await startPyqTracker();

  }

);
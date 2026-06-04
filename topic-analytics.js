const API_BASE_URL =
"https://script.google.com/macros/s/AKfycbwwssS2iHcBduO53G5zGoC7eTYK7d7jNKoVFSN3HhAXvXOdGFm0ShDtzCcmE8Z9rMOB0g/exec";

let analyticsData = [];
let subjects = [];

/* ========= INIT ========= */

document.addEventListener(
  "DOMContentLoaded",
  init
);

async function init() {

  loadTheme();

  await loadSubjects();

  await loadAnalytics();

  document
    .getElementById("themeToggle")
    .addEventListener(
      "click",
      toggleTheme
    );

  document
    .getElementById("subjectFilter")
    .addEventListener(
      "change",
      filterAnalytics
    );

  document
    .getElementById("refreshBtn")
    .addEventListener(
      "click",
      refreshAnalytics
    );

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

  const select =
    document.getElementById(
      "subjectFilter"
    );

  subjects.forEach(subject => {

    select.innerHTML +=
      `<option value="${subject.subjectId}">
        ${subject.subjectId}
      </option>`;

  });

}

/* ========= ANALYTICS ========= */

async function loadAnalytics() {

  const response =
    await fetch(
      `${API_BASE_URL}?action=getTopicAnalytics`
    );

  const result =
    await response.json();

  analyticsData =
    result.data || [];

  renderSummary(
    analyticsData
  );

  renderTable(
    analyticsData
  );

  renderRecommendations(
    analyticsData
  );

}

/* ========= FILTER ========= */

async function filterAnalytics() {

  const subjectId =
    document.getElementById(
      "subjectFilter"
    ).value;

  if (!subjectId) {

    renderSummary(
      analyticsData
    );

    renderTable(
      analyticsData
    );

    renderRecommendations(
      analyticsData
    );

    return;

  }

  const response =
    await fetch(
`${API_BASE_URL}?action=getTopicAnalyticsBySubject&subjectId=${subjectId}`
    );

  const result =
    await response.json();

  const data =
    result.data || [];

  renderSummary(data);

  renderTable(data);

  renderRecommendations(data);

}

/* ========= SUMMARY ========= */

function renderSummary(data) {

  document.getElementById(
    "totalTopics"
  ).innerText =
    data.length;

  document.getElementById(
    "criticalTopics"
  ).innerText =
    data.filter(
      topic =>
        topic.priorityStatus ===
        "CRITICAL"
    ).length;

  const avgExposure =

    data.length

    ?

    (
      data.reduce(
        (sum, topic) =>
          sum +
          Number(
            topic.exposureScore
          ),
        0
      ) /
      data.length
    ).toFixed(1)

    : 0;

  const avgAccuracy =

    data.length

    ?

    (
      data.reduce(
        (sum, topic) =>
          sum +
          Number(
            topic.practiceAccuracy
          ),
        0
      ) /
      data.length
    ).toFixed(1)

    : 0;

  const studyHours =

    data.reduce(
      (sum, topic) =>
        sum +
        Number(
          topic.studyHours
        ),
      0
    );

  document.getElementById(
    "avgExposure"
  ).innerText =
    avgExposure + "%";

  document.getElementById(
    "avgAccuracy"
  ).innerText =
    avgAccuracy + "%";

  document.getElementById(
    "studyHours"
  ).innerText =
    studyHours.toFixed(1);

}

/* ========= TABLE ========= */

function renderTable(data) {

  const tbody =
    document.getElementById(
      "analyticsBody"
    );

  tbody.innerHTML = "";

  data
    .sort(
      (a, b) =>
        b.priorityScore -
        a.priorityScore
    )
    .forEach(topic => {

      const row =
        document.createElement(
          "tr"
        );

      row.innerHTML = `

        <td>${topic.topicName}</td>

        <td>${topic.topicWeightage}</td>

        <td>${topic.depthLevel}</td>

        <td>${topic.targetQuestions}</td>

        <td>${topic.solvedQuestions}</td>

        <td>${topic.exposureScore}%</td>

        <td>${topic.practiceAccuracy}%</td>

        <td>${topic.studyHours}</td>

        <td>${topic.averageUnderstanding}</td>

        <td class="${getPriorityClass(topic.priorityStatus)}">
          ${topic.priorityStatus}
        </td>

      `;

      row.addEventListener(
        "click",
        () =>
          showTopicDetails(
            topic
          )
      );

      tbody.appendChild(
        row
      );

    });

}

/* ========= DETAILS ========= */
async function showTopicDetails(topic) {

  const response =
    await fetch(
      `${API_BASE_URL}?action=getTopicPyqMatrix&topicId=${topic.topicId}`
    );

  const result =
    await response.json();

  const pyq =
    result.data;

  document.getElementById(
    "topicDetails"
  ).innerHTML = `

    <div class="detail-grid">

      <div class="detail-card">

        <h4>Topic</h4>

        <p>${topic.topicName}</p>

      </div>

      <div class="detail-card">

        <h4>Study Hours</h4>

        <p>Total : ${topic.studyHours}</p>

        <p>Lecture : ${topic.lectureHours}</p>

        <p>Notes : ${topic.notesHours}</p>

        <p>Revision : ${topic.revisionHours}</p>

      </div>

      <div class="detail-card">

        <h4>Questions</h4>

        <p>
          Class Problems :
          ${topic.classProblemQuestions}
        </p>

        <p>
          DPP :
          ${topic.dppQuestions}
        </p>

        <p>
          PYQ :
          ${topic.pyqQuestions}
        </p>

        <p>
          Expected :
          ${topic.expectedQuestions}
        </p>

        <p>
          Random :
          ${topic.randomQuestions}
        </p>

      </div>

      <div class="detail-card">

        <h4>Performance</h4>

        <p>
          Exposure :
          ${topic.exposureScore}%
        </p>

        <p>
          Accuracy :
          ${topic.practiceAccuracy}%
        </p>

        <p>
          Understanding :
          ${topic.averageUnderstanding}
        </p>

      </div>

      <div class="detail-card">

        <h4>Recommendation</h4>

        <p>
          ${topic.recommendation}
        </p>

      </div>

    </div>

    <div class="detail-card pyq-matrix-card">

      <h4>
        PYQ Coverage Matrix
      </h4>

      <table class="pyq-table">

        <thead>

          <tr>

            <th>Exam</th>

            <th>Total</th>

            <th>2026</th>
            <th>2025</th>
            <th>2024</th>
            <th>2023</th>
            <th>2022</th>

            <th>Older</th>

          </tr>

        </thead>

        <tbody>

          <tr>

            <td>GATE</td>

            <td>
              ${pyq.gate.total}
            </td>

            <td>${tick(pyq.gate.y2026)}</td>
            <td>${tick(pyq.gate.y2025)}</td>
            <td>${tick(pyq.gate.y2024)}</td>
            <td>${tick(pyq.gate.y2023)}</td>
            <td>${tick(pyq.gate.y2022)}</td>

            <td>
              ${pyq.gate.older}
            </td>

          </tr>

          <tr>

            <td>ESE Prelims</td>

            <td>
              ${pyq.esePrelims.total}
            </td>

            <td>${tick(pyq.esePrelims.y2026)}</td>
            <td>${tick(pyq.esePrelims.y2025)}</td>
            <td>${tick(pyq.esePrelims.y2024)}</td>
            <td>${tick(pyq.esePrelims.y2023)}</td>
            <td>${tick(pyq.esePrelims.y2022)}</td>

            <td>
              ${pyq.esePrelims.older}
            </td>

          </tr>

          <tr>

            <td>ESE Mains</td>

            <td>
              ${pyq.eseMains.total}
            </td>

            <td>${tick(pyq.eseMains.y2026)}</td>
            <td>${tick(pyq.eseMains.y2025)}</td>
            <td>${tick(pyq.eseMains.y2024)}</td>
            <td>${tick(pyq.eseMains.y2023)}</td>
            <td>${tick(pyq.eseMains.y2022)}</td>

            <td>
              ${pyq.eseMains.older}
            </td>

          </tr>

        </tbody>

      </table>

    </div>

  `;

}
/* ========= RECOMMENDATIONS ========= */

function renderRecommendations(data) {

  const container =
    document.getElementById(
      "recommendations"
    );

  container.innerHTML = "";

  data
    .sort(
      (a, b) =>
        b.priorityScore -
        a.priorityScore
    )
    .slice(0, 5)
    .forEach(topic => {

      container.innerHTML += `

        <div class="recommendation-item">

          <strong>
            ${topic.topicName}
          </strong>

          <br>

          ${topic.recommendation}

        </div>

      `;

    });

}

/* ========= REFRESH ========= */

async function refreshAnalytics() {

  showToast(
    "Refresh analytics from sheet menu first"
  );

  await loadAnalytics();

}

/* ========= HELPERS ========= */

function getPriorityClass(
  status
) {

  if (
    status ===
    "CRITICAL"
  )
    return "priority-critical";

  if (
    status ===
    "HIGH"
  )
    return "priority-high";

  if (
    status ===
    "MEDIUM"
  )
    return "priority-medium";

  return "priority-low";

}
function tick(value) {

  return value
    ? "✓"
    : "✗";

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

/* ========= TOAST ========= */

function showToast(
  message
) {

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
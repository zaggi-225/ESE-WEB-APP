/* =====================================================
API CONFIG
===================================================== */

const API_BASE_URL =
"https://script.google.com/macros/s/AKfycbwwssS2iHcBduO53G5zGoC7eTYK7d7jNKoVFSN3HhAXvXOdGFm0ShDtzCcmE8Z9rMOB0g/exec";

/* =====================================================
GLOBAL STATE
===================================================== */

let dashboardSummary = null;

let healthSummary = null;

let healthChart = null;

/* =====================================================
DAILY MESSAGES
===================================================== */

const DAILY_MESSAGES = [

"Consistency compounds.",

"Revision creates rank.",

"Protect completed subjects.",

"Forgotten topics don't clear exams.",

"One topic today beats ten tomorrow.",

"Retention wins long exams."

];

/* =====================================================
INIT
===================================================== */
document.addEventListener(

  "DOMContentLoaded",

  async () => {

    initializeTheme();

    bindEvents();

    setDailyMessage();

    initializeRevisionModal();

const backlogButton =

  document.getElementById(
    "toggleBacklogs"
  );

if (backlogButton) {

  backlogButton.addEventListener(

    "click",

    async () => {

      const section =

        document.getElementById(
          "backlogSection"
        );

      const content =

        document.getElementById(
          "backlogContent"
        );

      if (

        section.style.display ===
        "block"

      ) {

        section.style.display =
          "none";

        return;

      }

      section.style.display =
        "block";

      await loadBacklogExplorer();

    }

  );

}

    await loadDashboard();

  }

);

/* =====================================================
EVENTS
===================================================== */

function bindEvents() {

document
.getElementById(
"refreshBtn"
)
.addEventListener(


  "click",

  loadDashboard

);


document
.getElementById(
"themeToggle"
)
.addEventListener(


  "click",

  toggleTheme

);


}

/* =====================================================
API HELPER
===================================================== */

async function apiGet(
action
) {

const response =


await fetch(

  `${API_BASE_URL}?action=${action}`

);


if (
!response.ok
) {


throw new Error(
  "API Error"
);


}

return response.json();

}

/* =====================================================
LOAD DASHBOARD
===================================================== */


/* =====================================================
SUMMARY
===================================================== */

async function loadSummary() {

const result =


await apiGet(
  "getRevisionDashboardSummary"
);


if (
!result.success
) return;

dashboardSummary =
result.summary;

renderSummary();

}

/* =====================================================
RENDER SUMMARY
===================================================== */

function renderSummary() {

document
.getElementById(
"topicsDue"
)
.textContent =


dashboardSummary.topicsDue || 0;


document
.getElementById(
"subjectsDue"
)
.textContent =


dashboardSummary.subjectsDue || 0;


document
.getElementById(
"criticalTopics"
)
.textContent =


dashboardSummary.criticalTopics || 0;


document
.getElementById(
"forgottenTopics"
)
.textContent =


dashboardSummary.forgottenTopics || 0;


document
.getElementById(
"revisionHours"
)
.textContent =


dashboardSummary.estimatedHours || 0;


document
.getElementById(
"completedSubjects"
)
.textContent =


dashboardSummary.completedSubjects || 0;


/* ========= MISSION ========= */

document
.getElementById(
"missionTopicsDue"
)
.textContent =


dashboardSummary.topicsDue || 0;


document
.getElementById(
"missionSubjectsDue"
)
.textContent =


dashboardSummary.subjectsDue || 0;


document
.getElementById(
"missionHours"
)
.textContent =


dashboardSummary.estimatedHours || 0;


document
.getElementById(
"missionForgotten"
)
.textContent =


dashboardSummary.forgottenTopics || 0;


}

/* =====================================================
HEALTH SUMMARY
===================================================== */

async function loadHealthSummary() {

const result =


await apiGet(
  "getRevisionHealthSummary"
);


if (
!result.success
) return;

healthSummary =
result.summary;

renderHealthTable();

renderHealthChart();

}

/* =====================================================
HEALTH TABLE
===================================================== */

function renderHealthTable() {

const tbody =


document
  .getElementById(
    "healthSummaryBody"
  );


tbody.innerHTML = "";

const rows = [


[
  "Healthy",
  healthSummary.healthy || 0
],

[
  "Attention",
  healthSummary.attention || 0
],

[
  "Critical",
  healthSummary.critical || 0
],

[
  "Forgotten",
  healthSummary.forgotten || 0
],

[
  "Not Started",
  healthSummary.notStarted || 0
]


];

rows.forEach(


row => {

  tbody.innerHTML +=

  `
  <tr>

    <td>
      ${row[0]}
    </td>

    <td>
      ${row[1]}
    </td>

  </tr>
  `;

}


);

}

/* =====================================================
HEALTH CHART
===================================================== */

function renderHealthChart() {

const ctx =


document
  .getElementById(
    "healthChart"
  )
  .getContext(
    "2d"
  );


if (
healthChart
) {


healthChart.destroy();


}

healthChart =


new Chart(

  ctx,

  {

    type:
      "bar",

    data: {

      labels: [

        "Healthy",

        "Attention",

        "Critical",

        "Forgotten",

        "Not Started"

      ],

      datasets: [

        {

          label:
            "Topics",

          data: [

            healthSummary.healthy || 0,

            healthSummary.attention || 0,

            healthSummary.critical || 0,

            healthSummary.forgotten || 0,

            healthSummary.notStarted || 0

          ]

        }

      ]

    },

    options: {

      responsive:true,

      maintainAspectRatio:false,

      plugins: {

        legend: {

          display:false

        }

      }

    }

  }

);


}

/* =====================================================
DAILY MESSAGE
===================================================== */

function setDailyMessage() {

const day =


new Date()
  .getDate();


const message =


DAILY_MESSAGES[
  day %
  DAILY_MESSAGES.length
];


document
.getElementById(
"dailyMessage"
)
.textContent =


message;


}

/* =====================================================
THEME
===================================================== */

function initializeTheme() {

const theme =


localStorage.getItem(
  "revisionTheme"
);


if (
theme === "dark"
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


"revisionTheme",

dark
  ? "dark"
  : "light"


);

}

/* =====================================================
LAST SYNC
===================================================== */

function updateLastSync() {

document
.getElementById(
"lastSync"
)
.textContent =


"Last Sync: " +

new Date()
  .toLocaleString();


}

/* =====================================================
TOAST
===================================================== */

function showToast(
message
) {

const toast =


document
  .getElementById(
    "toast"
  );


toast.textContent =
message;

toast.classList.add(
"show"
);

setTimeout(


() => {

  toast.classList.remove(
    "show"
  );

},

2500


);

}
/* =====================================================
QUEUE STATE
===================================================== */

let revisionQueue = [];

let subjectRevisionData = [];

/* =====================================================
LOAD DASHBOARD OVERRIDE
===================================================== */
async function loadDashboard() {

  try {

    showToast(
      "Loading Dashboard..."
    );

    await loadSummary();

    await loadRevisionStats();

    await loadHealthSummary();

    await loadQueue();

    await loadSubjectRevisions();

    await loadRecommendations();

    await loadRecentActivity();

    updateLastSync();

    showToast(
      "Dashboard Updated"
    );

  }

  catch(error) {

    console.error(error);

    showToast(
      "Failed To Load"
    );

  }

}
/* =====================================================
QUEUE
===================================================== */

async function loadQueue() {

const result =


await apiGet(
  "getRevisionQueue"
);


if (
!result.success
) return;

revisionQueue =
result.topicsDue || [];

populateSubjectFilter();

renderQueue();

}

/* =====================================================
SUBJECT FILTER
===================================================== */

function populateSubjectFilter() {

const select =


document
  .getElementById(
    "subjectFilter"
  );


const current =
select.value;

const subjects =


[
  ...new Set(

    revisionQueue.map(

      x =>

        x.subjectId

    )

  )
];


select.innerHTML =

`

  <option value="">
    All Subjects
  </option>
  `;

subjects.forEach(


subject => {

  select.innerHTML +=

  `
  <option value="${subject}">
    ${subject}
  </option>
  `;

}


);

select.value =
current;

}

/* =====================================================
QUEUE RENDER
===================================================== */

function renderQueue() {

const tbody =


document
  .getElementById(
    "queueBody"
  );


tbody.innerHTML = "";

const subjectFilter =


document
  .getElementById(
    "subjectFilter"
  )
  .value;


const priorityFilter =


document
  .getElementById(
    "priorityFilter"
  )
  .value;


const filtered =


revisionQueue.filter(

  item => {

    const subjectOk =

      !subjectFilter ||

      item.subjectId ===
      subjectFilter;

    const priorityOk =

      !priorityFilter ||

      item.priority ===
      priorityFilter;

    return (

      subjectOk &&
      priorityOk

    );

  }

);


if (
filtered.length === 0
) {


tbody.innerHTML =

`
<tr>

  <td colspan="6">

    No Topics Due

  </td>

</tr>
`;

return;


}

filtered.forEach(


topic => {

  tbody.innerHTML +=

  `
  <tr
    data-topic="${topic.topicId}">

    <td>

      <span
        class="
        priority-pill
        priority-${topic.priority.toLowerCase()}
        ">

        ${topic.priority}

      </span>

    </td>

    <td>

      ${topic.topicName}

    </td>

    <td>

      ${topic.subjectId}

    </td>

    <td>

      ${topic.reason}

    </td>

    <td>

      ${topic.daysSinceContact}

    </td>

    <td>

      <button
        class="queue-action"
        onclick="
          loadTopicDetails(
            '${topic.topicId}'
          )
        ">

        Details

      </button>

    </td>

  </tr>
  `;

}


);

}

/* =====================================================
FILTER EVENTS
===================================================== */

document.addEventListener(

"change",

e => {


if (

  e.target.id ===
  "subjectFilter"

  ||

  e.target.id ===
  "priorityFilter"

) {

  renderQueue();

}


}

);

/* =====================================================
SUBJECT REVISIONS
===================================================== */

async function loadSubjectRevisions() {

const result =


await apiGet(
  "getCompletedSubjectsDue"
);


if (
!result.success
) return;

subjectRevisionData =
result.subjectsDue || [];

renderSubjectCards();

}

/* =====================================================
RENDER SUBJECTS
===================================================== */

function renderSubjectCards() {

const container =


document
  .getElementById(
    "subjectRevisionCards"
  );


container.innerHTML = "";

if (
subjectRevisionData.length === 0
) {


container.innerHTML =

`
<div class="empty-state">

  No Subject Revisions Due

</div>
`;

return;


}

subjectRevisionData.forEach(


subject => {

  container.innerHTML +=

  `
  <div
    class="subject-card">

    <h3>

      ${subject.subjectName}

    </h3>

    <div
      class="progress-container">

      <div
        class="progress-label">

        <span>

          Completion

        </span>

        <span>

          ${subject.completion}%

        </span>

      </div>

      <div
        class="progress-bar">

        <div
          class="progress-fill"
          style="
            width:
            ${subject.completion}%;
          ">

        </div>

      </div>

    </div>

    <div
      class="subject-metrics">

      <div
        class="metric-box">

        <div
          class="metric-label">

          Topics Due

        </div>

        <div
          class="metric-value">

          ${subject.topicsDue}

        </div>

      </div>

      <div
        class="metric-box">

        <div
          class="metric-label">

          Critical

        </div>

        <div
          class="metric-value">

          ${subject.criticalTopics}

        </div>

      </div>

      <div
        class="metric-box">

        <div
          class="metric-label">

          Revision Count

        </div>

        <div
          class="metric-value">

          ${subject.subjectRevisionCount}

        </div>

      </div>

      <div
        class="metric-box">

        <div
          class="metric-label">

          Hours

        </div>

        <div
          class="metric-value">

          ${subject.estimatedRevisionHours}

        </div>

      </div>

    </div>

    <span
      class="
      subject-status
      status-due
      ">

      ${subject.reason}

    </span>

  </div>
  `;

}


);

}

/* =====================================================
TOPIC DETAILS
===================================================== */
async function loadTopicDetails(
  topicId
) {

  try {

    const response =

      await fetch(

        `${API_BASE_URL}?action=getTopicRevisionAnalytics&topicId=${topicId}`

      );

    const result =
      await response.json();

    if (
      !result.success
    ) return;

    renderTopicDetails(
      result.data
    );

  }

  catch(error) {

    console.error(
      error
    );

  }

}


/* =====================================================
DETAIL RENDER
===================================================== */

function renderTopicDetails(
topic
) {

const panel =


document
  .getElementById(
    "topicDetails"
  );


if (!topic) {


panel.innerHTML =

`
<div class="empty-state">

  Topic Not Found

</div>
`;

return;


}

panel.innerHTML =

`

  <div
    class="
    revision-detail-grid
    ">


<div
  class="
  revision-detail-card
  ">

  <h4>
    Topic
  </h4>

  <p>
    ${topic.topicName}
  </p>

</div>

<div
  class="
  revision-detail-card
  ">

  <h4>
    Subject
  </h4>

  <p>
    ${topic.subjectId}
  </p>

</div>

<div
  class="
  revision-detail-card
  ">

  <h4>
    Contact Count
  </h4>

  <p>
    ${topic.contactCount}
  </p>

</div>

<div
  class="
  revision-detail-card
  ">

  <h4>
    Revision Count
  </h4>

  <p>
    ${topic.revisionCount}
  </p>

</div>

<div
  class="
  revision-detail-card
  ">

  <h4>
    Average Recall
  </h4>

  <p>
    ${topic.averageRecall}
  </p>

</div>

<div
  class="
  revision-detail-card
  ">

  <h4>
    Priority
  </h4>

  <p>
    ${topic.priority}
  </p>

</div>


  </div>
  `;

}
/* =====================================================
RECOMMENDATIONS
===================================================== */

async function loadRecommendations() {

  try {

    const result =

      await apiGet(
        "getRevisionDashboardRecommendations"
      );

    if (!result.success)
      return;

    renderRecommendations(
      result.topics || []
    );

  }

  catch(error) {

    console.error(error);

  }

}

function renderRecommendations(
  recommendations
) {

  const container =

    document.getElementById(
      "recommendations"
    );

  container.innerHTML = "";

  if (
    recommendations.length === 0
  ) {

    container.innerHTML =

    `
    <div class="empty-state">

      No Recommendations Available

    </div>
    `;

    return;

  }

  recommendations.forEach(

    item => {

      const methods =

        (item.recommendedMethods || [])

        .map(

          method =>

          `
          <span
            class="recommendation-method">

            ${method}

          </span>
          `

        )

        .join("");

      container.innerHTML +=

      `
      <div
        class="recommendation-card">

        <h4>

          ${item.topicName}

        </h4>

        <p>

          <strong>
          Reason:
          </strong>

          ${item.reason}

        </p>

        <p>

          <strong>
          Stage:
          </strong>

          ${item.revisionStage}

        </p>

        <p>

          <strong>
          Time:
          </strong>

          ${item.estimatedMinutes}
          min

        </p>

        ${methods}

      </div>
      `;

    }

  );

}

/* =====================================================
RECENT ACTIVITY
===================================================== */

async function loadRecentActivity() {

  try {

    const result =

      await apiGet(
        "getRecentRevisionEntries"
      );

    if (!result.success)
      return;

    renderRecentActivity(
      result.data || []
    );

  }

  catch(error) {

    console.error(error);

  }

}

function renderRecentActivity(
  activities
) {

  const container =

    document.getElementById(
      "recentActivity"
    );

  container.innerHTML = "";

  if (
    activities.length === 0
  ) {

    container.innerHTML =

    `
    <div class="empty-state">

      No Revision Activity

    </div>
    `;

    return;

  }

  activities.slice(0,20)

    .forEach(

      item => {

        container.innerHTML +=

        `
        <div
          class="activity-item">

          <div
            class="activity-date">

            ${new Date(
              item.date
            ).toLocaleDateString()}

          </div>

          <div
            class="activity-title">

            ${item.topicName || item.topicId}

          </div>

          <div
            class="activity-description">

            ${item.revisionType}

            <br>

            ${item.timeSpent} min

            <br>

            Recall:
            ${item.recallScore}/5

          </div>

        </div>
        `;

      }

    );

}

/* =====================================================
REVISION MODAL
===================================================== */

let modalSubjects = [];

let modalTopics = [];

function initializeRevisionModal() {

  document
    .getElementById(
      "openRevisionModal"
    )
    .addEventListener(
      "click",
      openRevisionModal
    );

  document
    .getElementById(
      "closeRevisionModal"
    )
    .addEventListener(
      "click",
      closeRevisionModal
    );

  document
    .getElementById(
      "saveRevisionBtn"
    )
    .addEventListener(
      "click",
      saveRevision
    );

  document
    .getElementById(
      "revisionSubject"
    )
    .addEventListener(
      "change",
      loadModalTopics
    );

}

async function openRevisionModal() {

  document
    .getElementById(
      "revisionModal"
    )
    .classList.add(
      "show"
    );

  document
    .getElementById(
      "revisionDate"
    )
    .value =

    new Date()
      .toISOString()
      .split("T")[0];

  await loadModalSubjects();

}

function closeRevisionModal() {

  document
    .getElementById(
      "revisionModal"
    )
    .classList.remove(
      "show"
    );

}

async function loadModalSubjects() {

  const result =

    await apiGet(
      "getSubjects"
    );

  if (!result.success)
    return;

  modalSubjects =
    result.data || [];

  const select =

    document.getElementById(
      "revisionSubject"
    );

  select.innerHTML = "";

  modalSubjects.forEach(

    subject => {

      select.innerHTML +=

      `
      <option
        value="${subject.subjectId}">

        ${subject.subjectName}

      </option>
      `;

    }

  );

  await loadModalTopics();

}

async function loadModalTopics() {

  const subjectId =

    document
      .getElementById(
        "revisionSubject"
      )
      .value;

  const response =

    await fetch(

      `${API_BASE_URL}?action=getTopicsBySubject&subjectId=${subjectId}`

    );

  const result =
    await response.json();

  if (!result.success)
    return;

  modalTopics =
    result.data || [];

  const select =

    document.getElementById(
      "revisionTopic"
    );

  select.innerHTML = "";
select.innerHTML = `
<option value="ALL">
ALL TOPICS
</option>
`;
  modalTopics.forEach(

    topic => {

      select.innerHTML +=

      `
      <option
        value="${topic.topicId}">

        ${topic.topicName}

      </option>
      `;

    }

  );

}

/* =====================================================
SAVE REVISION
===================================================== */

async function saveRevision() {

  try {

    const payload = {

      action:
        "saveRevisionEntry",

      date:
        document.getElementById(
          "revisionDate"
        ).value,

      subjectId:
        document.getElementById(
          "revisionSubject"
        ).value,

      topicId:
        document.getElementById(
          "revisionTopic"
        ).value,

      revisionCategory:
        document.getElementById(
          "revisionCategory"
        ).value,

      revisionType:
        document.getElementById(
          "revisionType"
        ).value,

      timeSpent:
        document.getElementById(
          "revisionTime"
        ).value,

      recallScore:
        document.getElementById(
          "revisionRecall"
        ).value,

      remarks:
        document.getElementById(
          "revisionRemarks"
        ).value

    };

    const response =

      await fetch(

        API_BASE_URL,

        {

          method:"POST",

          body:
            JSON.stringify(
              payload
            )

        }

      );

    const result =
      await response.json();

    if (!result.success) {

      showToast(
        "Save Failed"
      );

      return;

    }

    showToast(
      "Revision Saved"
    );

    closeRevisionModal();

    await loadDashboard();

  }

  catch(error) {

    console.error(error);

    showToast(
      "Save Failed"
    );

  }

}


async function loadRevisionStats() {

  try {

    const result =

      await apiGet(
        "getRevisionStats"
      );

    if (
      !result.success
    ) return;

    const stats =
      result.data;

    document.getElementById(
      "currentStreak"
    ).textContent =

      `${stats.currentStreak} Days`;

    document.getElementById(
      "bestStreak"
    ).textContent =

      `${stats.bestStreak} Days`;

    document.getElementById(
      "completionPercent"
    ).textContent =

      `${stats.completionPercent}%`;

    document.getElementById(
      "todayProgress"
    ).textContent =

      `${stats.todayCompleted}/${stats.todayPlanned}`;

  }

  catch(error) {

    console.error(
      error
    );

  }

}
async function loadBacklogExplorer() {

  try {

    const result =

      await apiGet(
        "getBacklogExplorer"
      );

    if (!result.success)
      return;

    renderBacklogExplorer(
      result
    );

  }

  catch(error) {

    console.error(
      error
    );

  }

}
function renderBacklogExplorer(
  data
) {

  const container =

    document.getElementById(
      "backlogContent"
    );

  if (!container)
    return;

  container.innerHTML = "";

  const summary =
    data.summary;

  container.innerHTML += `

  <div class="backlog-summary-grid">

    <div class="backlog-summary-card">
      <h3>${summary.critical}</h3>
      <span>Critical</span>
    </div>

    <div class="backlog-summary-card">
      <h3>${summary.weakRetention}</h3>
      <span>Weak Retention</span>
    </div>

    <div class="backlog-summary-card">
      <h3>${summary.notStarted}</h3>
      <span>Not Started</span>
    </div>

    <div class="backlog-summary-card">
      <h3>${summary.subjects}</h3>
      <span>Subjects Due</span>
    </div>

  </div>

  `;

  renderBacklogSection(
    "Critical Backlogs",
    data.critical,
    container
  );

  renderBacklogSection(
    "Weak Retention",
    data.weakRetention,
    container
  );
  
  renderSubjectBacklogs(
    data.subjects,
    container
  );

}
function renderBacklogSection(
  title,
  items,
  container
) {

  let html = `

  <div class="backlog-section">

    <h3>${title}</h3>

  `;

if (
  items.length === 0
) {

  return;

}

  else {

    items.forEach(

      item => {

        html += `

        <div class="backlog-card">

          <strong>
            ${item.topicName}
          </strong>

          <br>

          ${item.subjectId}

          <br>

          ${item.reason}

        </div>

        `;

      }

    );

  }

  html += `</div>`;

  container.innerHTML += html;

}
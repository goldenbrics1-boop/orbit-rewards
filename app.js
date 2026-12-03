const initialPoints = 1240;
const pointsPerCheckin = 25;
const pointsPerPreview = 150;
const pointsToGold = 1000;

let points = initialPoints;
let checkinComplete = false;
let safetyLessonComplete = false;
let progressPreviewComplete = false;

const pointsTotal = document.querySelector("#points-total");
const checkinButton = document.querySelector("#checkin-button");
const safetyActionButton = document.querySelector("#safety-action-button");
const dailyActionFeedback = document.querySelector("#daily-action-feedback");
const milestoneFeedback = document.querySelector("#milestone-feedback");

function renderProgress() {
  const earnedTowardGold = points - initialPoints;
  const percent = Math.min(100, 45 + Math.floor((earnedTowardGold / pointsToGold) * 55));
  const remaining = Math.max(0, Math.ceil(((100 - percent) / 55) * pointsToGold));

  pointsTotal.textContent = points.toLocaleString();
  document.querySelector("#progress-percent").textContent = `${percent}%`;
  document.querySelector("#milestone-percent").textContent = `${percent}%`;
  document.querySelector("#points-to-next").textContent = `${remaining} pts to go`;
  document.querySelector("#milestone-points").textContent = `${remaining} pts to go`;
  document.querySelector("#level-progress").style.width = `${percent}%`;
  document.querySelector("#milestone-progress").style.width = `${percent}%`;

  document.querySelectorAll('[role="progressbar"]').forEach((bar) => {
    bar.setAttribute("aria-valuenow", String(percent));
  });
}

function addSampleActivity(name, amount) {
  const item = document.createElement("div");
  item.className = "activity-item";

  const icon = document.createElement("span");
  icon.className = "activity-icon icon-violet";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "✦";

  const copy = document.createElement("span");
  copy.className = "activity-copy";
  const title = document.createElement("strong");
  title.textContent = name;
  const when = document.createElement("small");
  when.textContent = "Just now · Demo";
  copy.append(title, when);

  const pointsLabel = document.createElement("strong");
  pointsLabel.className = "activity-amount";
  pointsLabel.textContent = `+${amount} pts`;

  item.append(icon, copy, pointsLabel);
  document.querySelector("#recent-activity").prepend(item.cloneNode(true));
  document.querySelector("#all-activity").prepend(item);
}

function creditDailyAction({ name, amount, button }) {
  if (button.disabled) return;

  points += amount;
  button.disabled = true;
  button.textContent = "Done";
  dailyActionFeedback.textContent = `${name}: +${amount} sample points. This demo action can only be completed once per session.`;
  addSampleActivity(name, amount);
  renderProgress();
}

checkinButton.addEventListener("click", () => {
  if (checkinComplete) return;

  checkinComplete = true;
  creditDailyAction({ name: "Daily demo check-in", amount: pointsPerCheckin, button: checkinButton });
  document.querySelector("#streak-count").textContent = "4 day streak · Demo";
});

safetyActionButton.addEventListener("click", () => showView("learn"));

document.querySelector("#lesson-complete-button").addEventListener("click", (event) => {
  if (safetyLessonComplete) return;

  safetyLessonComplete = true;
  const button = event.currentTarget;
  button.disabled = true;
  button.textContent = "Lesson completed · Sample only";
  document.querySelector("#lesson-feedback").textContent = "Lesson marked complete. +15 fictional sample points added.";
  creditDailyAction({ name: "Account safety lesson", amount: 15, button: safetyActionButton });
});

document.querySelector("#sample-progress-button").addEventListener("click", (event) => {
  if (progressPreviewComplete) return;

  progressPreviewComplete = true;
  points += pointsPerPreview;
  event.currentTarget.disabled = true;
  event.currentTarget.textContent = "Sample progress previewed";
  milestoneFeedback.textContent = `Preview complete: +${pointsPerPreview} sample points. No reward was earned.`;
  addSampleActivity("Progress preview", pointsPerPreview);
  renderProgress();
});

const views = ["overview", "activity", "milestones", "learn"];

function showView(viewName) {
  if (!views.includes(viewName)) return;

  views.forEach((view) => {
    document.querySelector(`#${view}-view`).hidden = view !== viewName;
  });
  document.querySelectorAll("[data-view]").forEach((button) => {
    const active = button.dataset.view === viewName;
    button.classList.toggle("is-active", active);
    if (button.classList.contains("nav-link")) {
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
  });
  document.querySelector("#page-title").textContent = viewName[0].toUpperCase() + viewName.slice(1);
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

const infoDialog = document.querySelector("#info-dialog");
document.querySelector("#info-button").addEventListener("click", () => infoDialog.showModal());

const CITIES = [
  { name: "San Francisco", timeZone: "America/Los_Angeles" },
  { name: "New York", timeZone: "America/New_York" },
  { name: "London", timeZone: "Europe/London" },
  { name: "Moscow", timeZone: "Europe/Moscow" },
  { name: "Dubai", timeZone: "Asia/Dubai" },
  { name: "Bengaluru", timeZone: "Asia/Kolkata" },
  { name: "Singapore", timeZone: "Asia/Singapore" },
  { name: "Tokyo", timeZone: "Asia/Tokyo" },
  { name: "Sydney", timeZone: "Australia/Sydney" },
  { name: "Auckland", timeZone: "Pacific/Auckland" },
];

const formatters = new Map();

function getParts(date, timeZone) {
  if (!formatters.has(timeZone)) {
    formatters.set(
      timeZone,
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    );
  }

  const parts = formatters.get(timeZone).formatToParts(date);
  const values = Object.fromEntries(parts.filter((p) => p.type !== "literal").map((p) => [p.type, p.value]));
  return {
    hour: Number(values.hour),
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

function to12Hour(hour24) {
  const hour = hour24 % 12;
  return hour === 0 ? 12 : hour;
}

function createClockCard(city) {
  const template = document.getElementById("clock-card-template");
  const card = template.content.firstElementChild.cloneNode(true);

  card.querySelector(".city-name").textContent = city.name;
  card.dataset.timezone = city.timeZone;

  return card;
}

function updateClock(card, date = new Date()) {
  const timeZone = card.dataset.timezone;
  const { hour, minute, second } = getParts(date, timeZone);

  const hourAngle = (to12Hour(hour) + minute / 60 + second / 3600) * 30;
  const minuteAngle = (minute + second / 60) * 6;
  const secondAngle = second * 6;

  card.querySelector(".hour-hand").style.transform = `translateX(-50%) rotate(${hourAngle}deg)`;
  card.querySelector(".minute-hand").style.transform = `translateX(-50%) rotate(${minuteAngle}deg)`;
  card.querySelector(".second-hand").style.transform = `translateX(-50%) rotate(${secondAngle}deg)`;

  const period = hour >= 6 && hour < 18 ? "Day" : "Night";
  card.classList.toggle("day", period === "Day");
  card.classList.toggle("night", period === "Night");

  const hh = String(to12Hour(hour)).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  const ss = String(second).padStart(2, "0");
  const ampm = hour < 12 ? "AM" : "PM";

  card.querySelector(".digital-time").textContent = `${hh}:${mm}:${ss} ${ampm}`;
  card.querySelector(".phase-label").textContent = `${period} in ${card.querySelector(".city-name").textContent}`;
}

const grid = document.getElementById("clock-grid");
const cards = CITIES.map((city) => {
  const card = createClockCard(city);
  grid.appendChild(card);
  return card;
});

function tick() {
  const now = new Date();
  cards.forEach((card) => updateClock(card, now));
}

tick();
setInterval(tick, 1000);

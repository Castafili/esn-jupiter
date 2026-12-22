// Simulazione ruolo utente: cambia in "staff" per testare la vista admin/staff
const currentUserRole = "erasmus"; // "erasmus" | "staff"

// Dati mock (in futuro arriveranno dal backend/DB via fetch)
let events = [
  {
    id: 1,
    title: "Welcome Party",
    dateLabel: "Ven 12 Mar · 21:00",
    categoryDate: "upcoming", // "upcoming" | "weekend"
    location: "Centro storico, Perugia",
    priceLabel: "€ 5,00",
    enrolled: 18,
    capacity: 40,
    isEnrolled: true,
  },
  {
    id: 2,
    title: "Gita ad Assisi",
    dateLabel: "Sab 13 Mar · 09:00",
    categoryDate: "weekend",
    location: "Ritrovo: stazione Fontivegge",
    priceLabel: "€ 12,00",
    enrolled: 28,
    capacity: 30,
    isEnrolled: false,
  },
  {
    id: 3,
    title: "Aperitivo Internazionale",
    dateLabel: "Dom 14 Mar · 18:30",
    categoryDate: "weekend",
    location: "Piazza IV Novembre",
    priceLabel: "gratuito",
    enrolled: 9,
    capacity: 50,
    isEnrolled: false,
  },
];

// Riferimenti al DOM
const eventsGrid = document.getElementById("events-grid");
const searchInput = document.getElementById("search-events");
const dateFilter = document.getElementById("filter-date");
const spotsFilter = document.getElementById("filter-spots");
const roleBadge = document.getElementById("role");

// Aggiorna il badge ruolo nell'header
if (roleBadge) {
  roleBadge.textContent =
    currentUserRole === "staff" ? "ESN Staff" : "Erasmus Incoming";
}

// Restituisce il badge HTML della card (se necessario)
function getBadgeMarkup(ev) {
  if (ev.isEnrolled && currentUserRole !== "staff") {
    return `<span class="badge badge-enrolled">Iscritto</span>`;
  }
  const spotsLeft = ev.capacity - ev.enrolled;
  if (spotsLeft > 0 && spotsLeft <= 5) {
    return `<span class="badge badge-warning">Ultimi posti</span>`;
  }
  return "";
}

// Restituisce il pulsante giusto in base al ruolo
function getActionButtonMarkup(ev) {
  if (currentUserRole === "staff") {
    return `<button type="button" class="btn btn-danger" data-action="delete" data-id="${ev.id}">Elimina</button>`;
  }

  if (ev.isEnrolled) {
    return `<button type="button" class="btn btn-danger" data-action="toggle" data-id="${ev.id}">Disiscriviti</button>`;
  }

  const isFull = ev.enrolled >= ev.capacity;
  return `<button type="button" class="btn btn-primary" data-action="toggle" data-id="${ev.id}" ${
    isFull ? "disabled" : ""
  }>${isFull ? "Completo" : "Iscriviti"}</button>`;
}

// Filtra e disegna le card
function renderEvents() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedDate = dateFilter.value;
  const selectedSpots = spotsFilter.value;

  const filtered = events.filter((ev) => {
    const matchesSearch =
      ev.title.toLowerCase().includes(query) ||
      ev.location.toLowerCase().includes(query);

    const matchesDate =
      selectedDate === "all" || ev.categoryDate === selectedDate;

    let matchesSpots = true;
    if (selectedSpots === "available") {
      matchesSpots = ev.enrolled < ev.capacity;
    } else if (selectedSpots === "enrolled") {
      matchesSpots = ev.isEnrolled;
    }

    return matchesSearch && matchesDate && matchesSpots;
  });

  if (filtered.length === 0) {
    eventsGrid.innerHTML = `<p style="color:#64748b; grid-column: 1 / -1;">Nessun evento trovato con questi filtri.</p>`;
    return;
  }

  eventsGrid.innerHTML = filtered
    .map(
      (ev) => `
      <article class="event-card">
        <div class="event-card-header">
          <h3 class="event-title">${ev.title}</h3>
          ${getBadgeMarkup(ev)}
        </div>

        <div class="event-details">
          <p>${ev.dateLabel}</p>
          <p>${ev.location}</p>
          <p>Quota: ${ev.priceLabel}</p>
        </div>

        <p class="event-spots">${ev.enrolled} / ${ev.capacity} posti</p>

        ${getActionButtonMarkup(ev)}
      </article>
    `
    )
    .join("");
}

// Event delegation: un solo listener sulla griglia per tutti i bottoni
eventsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === "toggle") {
    const ev = events.find((item) => item.id === id);
    if (!ev) return;

    if (ev.isEnrolled) {
      ev.isEnrolled = false;
      ev.enrolled -= 1;
    } else if (ev.enrolled < ev.capacity) {
      ev.isEnrolled = true;
      ev.enrolled += 1;
    }
  } else if (action === "delete") {
    events = events.filter((item) => item.id !== id);
  }

  renderEvents();
});

// Listener filtri e ricerca
searchInput.addEventListener("input", renderEvents);
dateFilter.addEventListener("change", renderEvents);
spotsFilter.addEventListener("change", renderEvents);

// Primo render al caricamento
renderEvents();
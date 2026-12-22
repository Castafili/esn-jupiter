let students = [
  { id: 1, name: "Lucía", surname: "García", email: "lucia@example.com", country: "Spagna", esnCard: "ESN-2041", active: true },
  { id: 2, name: "Jonas", surname: "Weber", email: "jonas@example.com", country: "Germania", esnCard: "ESN-2057", active: true },
  { id: 3, name: "Marta", surname: "Kowalska", email: "marta@example.com", country: "Polonia", esnCard: "", active: false },
  { id: 4, name: "Sofia", surname: "Costa", email: "sofia@example.com", country: "Portogallo", esnCard: "ESN-2063", active: true },
  { id: 5, name: "Pierre", surname: "Laurent", email: "pierre@example.com", country: "Francia", esnCard: "", active: false },
];

let editingId = null;

const form = document.getElementById("student-form");
const submitBtn = document.getElementById("submit-student-btn");
const tbody = document.getElementById("students-tbody");
const searchInput = document.getElementById("search-students");
const esnInput = document.getElementById("student-esn-card");

const ESN_REGEX = /^ESN-\d{4}$/;

function formatEsnInput(rawValue) {
  const digits = rawValue.replace(/\D/g, "").slice(0, 4);
  if (digits.length === 0 && rawValue.trim() === "") {
    return "";
  }
  return `ESN-${digits}`;
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function renderStudents() {
  const q = searchInput.value.trim().toLowerCase();

  const filtered = students.filter((s) => {
    const fullName = `${s.name} ${s.surname}`.toLowerCase();
    return (
      fullName.includes(q) ||
      s.country.toLowerCase().includes(q) ||
      s.esnCard.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="color:#64748b;">Nessuno studente trovato.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((s) => {
      const hasCard = Boolean(s.esnCard.trim());
      const badgeClass = hasCard && s.active ? "esn-pill--active" : "esn-pill--inactive";
      const badgeText = hasCard && s.active ? `Attiva · ${s.esnCard}` : "Non attiva";

      return `
        <tr>
          <td>${escapeHtml(`${s.name} ${s.surname}`)}</td>
          <td>${escapeHtml(s.country)}</td>
          <td><span class="esn-pill ${badgeClass}">${escapeHtml(badgeText)}</span></td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn-edit" data-action="edit" data-id="${s.id}">Modifica</button>
              <button type="button" class="btn btn-delete" data-action="delete" data-id="${s.id}">Elimina</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

if (esnInput) {
  esnInput.addEventListener("focus", () => {
    if (!esnInput.value.trim()) {
      esnInput.value = "ESN-";
    }
  });

  esnInput.addEventListener("input", () => {
    esnInput.value = formatEsnInput(esnInput.value);
    esnInput.setCustomValidity("");
  });

  esnInput.addEventListener("keydown", (e) => {
    const start = esnInput.selectionStart ?? 0;
    const end = esnInput.selectionEnd ?? 0;

    if (
      (e.key === "Backspace" && start <= 4 && end <= 4) ||
      (e.key === "Delete" && start < 4)
    ) {
      e.preventDefault();
      esnInput.setSelectionRange(4, 4);
    }
  });

  esnInput.addEventListener("blur", () => {
    if (esnInput.value === "ESN-") {
      esnInput.value = "";
    }
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("student-name").value.trim();
  const surname = document.getElementById("student-surname").value.trim();
  const email = document.getElementById("student-email").value.trim();
  const country = document.getElementById("student-country").value.trim();
  const esnCard = esnInput ? formatEsnInput(esnInput.value) : "";
  const password = document.getElementById("student-password").value;

  if (!name || !surname || !email || !country) return;

  if (esnInput) {
    if (esnCard !== "" && !ESN_REGEX.test(esnCard)) {
      esnInput.setCustomValidity("Inserisci il formato ESN-XXXX con 4 cifre.");
      esnInput.reportValidity();
      return;
    }
    esnInput.setCustomValidity("");
  }

  if (editingId !== null) {
    students = students.map((s) =>
      s.id === editingId
        ? {
            ...s,
            name,
            surname,
            email,
            country,
            esnCard,
            active: Boolean(esnCard),
            ...(password ? { passwordSet: true } : {}),
          }
        : s
    );
    editingId = null;
    submitBtn.textContent = "Aggiungi studente";
  } else {
    const nextId = students.length ? Math.max(...students.map((s) => s.id)) + 1 : 1;
    students.push({
      id: nextId,
      name,
      surname,
      email,
      country,
      esnCard,
      active: Boolean(esnCard),
      passwordSet: Boolean(password),
    });
  }

  form.reset();
  if (esnInput) esnInput.setCustomValidity("");
  renderStudents();
});

tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === "delete") {
    students = students.filter((s) => s.id !== id);
    if (editingId === id) {
      editingId = null;
      submitBtn.textContent = "Aggiungi studente";
      form.reset();
      if (esnInput) esnInput.setCustomValidity("");
    }
    renderStudents();
  } else if (action === "edit") {
    const student = students.find((s) => s.id === id);
    if (!student) return;

    document.getElementById("student-name").value = student.name;
    document.getElementById("student-surname").value = student.surname;
    document.getElementById("student-email").value = student.email;
    document.getElementById("student-country").value = student.country;
    if (esnInput) {
      esnInput.value = student.esnCard ? formatEsnInput(student.esnCard) : "";
      esnInput.setCustomValidity("");
    }
    document.getElementById("student-password").value = "";

    editingId = id;
    submitBtn.textContent = "Salva modifiche";
  }
});

searchInput.addEventListener("input", renderStudents);
renderStudents();
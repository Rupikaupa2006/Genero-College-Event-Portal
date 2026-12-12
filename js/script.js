
const events = [
    { id: 1, name: "Dance Competition", category: "Cultural", icon: "💃", description: "Show your moves and light up the stage.", day: "Day 1", time: "10:00 AM", venue: "Main Auditorium" },
    { id: 2, name: "Code Sprint", category: "Technical", icon: "💻", description: "Put your problem-solving skills to the test.", day: "Day 1", time: "12:00 PM", venue: "Computer Lab" },
    { id: 3, name: "Music Competition", category: "Cultural", icon: "🎤", description: "Share your musical talent with everyone.", day: "Day 2", time: "11:00 AM", venue: "Open Stage" },
    { id: 4, name: "Photography Contest", category: "Creative", icon: "📸", description: "Capture a story through your lens.", day: "Day 2", time: "1:00 PM", venue: "Seminar Hall" },
    { id: 5, name: "Quiz Competition", category: "Quiz", icon: "🧠", description: "Team up, think fast and test your knowledge.", day: "Day 3", time: "10:30 AM", venue: "Room 204" },
    { id: 6, name: "Art Competition", category: "Creative", icon: "🎨", description: "Turn your imagination into something wonderful.", day: "Day 3", time: "2:00 PM", venue: "Activity Centre" }
];

const REGISTRATION_KEY = "generoRegistrations";
const PLAN_KEY = "generoFestPlan";

function getRegistrations() {
    try {
        return JSON.parse(localStorage.getItem(REGISTRATION_KEY) || "[]");
    } catch (error) {
        return [];
    }
}

function saveRegistrations(data) {
    localStorage.setItem(REGISTRATION_KEY, JSON.stringify(data));
}

function getPlan() {
    try {
        return JSON.parse(localStorage.getItem(PLAN_KEY) || "[]");
    } catch (error) {
        return [];
    }
}

function savePlan(data) {
    localStorage.setItem(PLAN_KEY, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[character];
    });
}


document.addEventListener("DOMContentLoaded", function () {
    setupNavigation();
    setupYear();
    setupFeaturedEvents();
    setupEvents();
    setupEventFinder();
    setupRegister();
    setupSchedule();
    setupGallery();
    setupContact();
    setupMyRegistrations();
    setupCountdown();
    setupFestivalQuest();
});

function setupNavigation() {
    const menu = document.getElementById("menuBtn");
    const links = document.getElementById("navLinks");

    if (menu && links) {
        menu.addEventListener("click", function () {
            const isOpen = links.classList.toggle("show");
            menu.setAttribute("aria-expanded", isOpen);
        });
    }
}

function setupYear() {
    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
}

function createEventCard(event) {
    return `
        <article class="card event-card">
            <div class="event-card-top"><span class="ico">${event.icon}</span><span class="tag">${event.category}</span></div>
            <h3>${event.name}</h3>
            <p>${event.description}</p>
            <div class="event-meta"><span>${event.day}</span><span>${event.time}</span></div>
            <a class="card-link" href="register.html?event=${event.id}">Register for this event →</a>
        </article>
    `;
}

function setupFeaturedEvents() {
    const featured = document.getElementById("featuredEvents");
    if (featured) featured.innerHTML = events.slice(0, 3).map(createEventCard).join("");
}

function setupEvents() {
    const area = document.getElementById("allEvents");
    if (!area) return;

    const search = document.getElementById("eventSearch");
    const filter = document.getElementById("categoryFilter");
    const count = document.getElementById("eventCount");

    function renderEvents() {
        const term = search ? search.value.trim().toLowerCase() : "";
        const category = filter ? filter.value : "all";
        const result = events.filter(function (event) {
            const matchesSearch = event.name.toLowerCase().includes(term) ||
                event.description.toLowerCase().includes(term) ||
                event.category.toLowerCase().includes(term);
            const matchesCategory = category === "all" || event.category === category;
            return matchesSearch && matchesCategory;
        });

        area.innerHTML = result.length
            ? result.map(createEventCard).join("")
            : '<div class="empty"><h3>No events found</h3><p>Try another search or category.</p></div>';

        if (count) count.textContent = result.length + " event(s) found";
    }

    if (search) search.addEventListener("input", renderEvents);
    if (filter) filter.addEventListener("change", renderEvents);
    renderEvents();
}

function setupEventFinder() {
    const choice = document.getElementById("interestChoice");
    const button = document.getElementById("findEventBtn");
    const output = document.getElementById("recommendation");
    if (!choice || !button || !output) return;

    button.addEventListener("click", function () {
        if (!choice.value) {
            output.textContent = "Choose a vibe first and we'll find a match.";
            return;
        }

        const matches = events.filter(function (event) {
            return event.category === choice.value;
        });

        if (!matches.length) {
            output.textContent = "No match found. Try another vibe.";
            return;
        }

        const first = matches[0];
        output.innerHTML = `Your match: <strong>${escapeHTML(first.name)}</strong> — ${escapeHTML(first.day)} at ${escapeHTML(first.time)}. <a href="register.html?event=${first.id}">Save your spot →</a>`;
    });
}

function setupRegister() {
    const form = document.getElementById("registrationForm");
    if (!form) return;

    const select = document.getElementById("event");
    const message = document.getElementById("registrationMessage");
    const preview = document.getElementById("ticketPreview");

    if (!select) return;

    select.innerHTML = '<option value="">Select an event</option>' +
        events.map(function (event) {
            return `<option value="${event.id}">${event.name}</option>`;
        }).join("");

    const chosen = new URLSearchParams(window.location.search).get("event");
    if (chosen && events.some(event => event.id === Number(chosen))) {
        select.value = chosen;
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const phone = document.getElementById("phone").value.trim();
        const eventId = Number(select.value);
        const event = events.find(item => item.id === eventId);

        if (!event) {
            showMessage(message, "Please select an event.", true);
            return;
        }

        const registrations = getRegistrations();
        const alreadyRegistered = registrations.some(function (item) {
            return item.email === email && item.eventId === eventId;
        });

        if (alreadyRegistered) {
            showMessage(message, "This email is already registered for this event.", true);
            return;
        }

        const registrationId = "GNR-" + Date.now().toString().slice(-8);
        const registration = {
            id: Date.now(),
            ticketCode: registrationId,
            name: name,
            email: email,
            phone: phone,
            eventId: eventId,
            eventName: event.name,
            day: event.day,
            time: event.time,
            venue: event.venue,
            date: new Date().toLocaleDateString()
        };

        registrations.push(registration);
        saveRegistrations(registrations);

        const plan = getPlan();
        if (!plan.includes(eventId)) {
            plan.push(eventId);
            savePlan(plan);
        }

        showMessage(message, "You're on the list! Your digital pass is ready below.", false);
        if (preview) preview.innerHTML = createTicket(registration);
        form.reset();
    });
}

function showMessage(element, message, error) {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("error", error);
}

function createTicket(item) {
    return `
        <div class="digital-ticket">
            <div class="digital-ticket-head"><span>genero.</span><span>ADMIT ONE</span></div>
            <p class="eyebrow">YOUR OFFICIAL EVENT PASS</p>
            <h3>${escapeHTML(item.eventName)}</h3>
            <p class="ticket-person">${escapeHTML(item.name)}</p>
            <div class="digital-ticket-details">
                <span><small>DAY</small><strong>${escapeHTML(item.day || "Festival")}</strong></span>
                <span><small>TIME</small><strong>${escapeHTML(item.time || "As scheduled")}</strong></span>
                <span><small>PASS ID</small><strong>${escapeHTML(item.ticketCode || String(item.id))}</strong></span>
            </div>
            <p class="ticket-footnote">Keep this pass handy. Registration is saved in this browser.</p>
            <button class="btn print-ticket" type="button" onclick="window.print()">Print pass</button>
        </div>
    `;
}

function setupSchedule() {
    const list = document.getElementById("scheduleList");
    const filters = document.getElementById("dayFilters");
    if (!list || !filters) return;

    let selectedDay = "all";
    const planCount = document.getElementById("planCount");
    const clearButton = document.getElementById("clearPlan");

    function renderSchedule() {
        const plan = getPlan();
        if (planCount) planCount.textContent = plan.length;

        const visibleEvents = events.filter(event => selectedDay === "all" || event.day === selectedDay);

        list.innerHTML = visibleEvents.map(function (event) {
            const isSaved = plan.includes(event.id);
            return `
                <article class="schedule-item">
                    <div class="schedule-main">
                        <span class="schedule-day">${event.day}</span>
                        <h3>${event.icon} ${event.name}</h3>
                        <p>${event.venue} · ${event.category}</p>
                    </div>
                    <div class="schedule-side">
                        <strong>${event.time}</strong>
                        <button class="plan-button ${isSaved ? "added" : ""}" data-plan-id="${event.id}" type="button">
                            ${isSaved ? "✓ Added to my plan" : "+ Add to my plan"}
                        </button>
                    </div>
                </article>
            `;
        }).join("");
    }

    filters.addEventListener("click", function (e) {
        const button = e.target.closest("button[data-day]");
        if (!button) return;
        selectedDay = button.dataset.day;
        filters.querySelectorAll("button").forEach(item => item.classList.remove("selected"));
        button.classList.add("selected");
        renderSchedule();
    });

    list.addEventListener("click", function (e) {
        const button = e.target.closest("button[data-plan-id]");
        if (!button) return;

        const id = Number(button.dataset.planId);
        let plan = getPlan();

        if (plan.includes(id)) {
            plan = plan.filter(item => item !== id);
        } else {
            plan.push(id);
        }

        savePlan(plan);
        renderSchedule();
    });

    if (clearButton) {
        clearButton.addEventListener("click", function () {
            savePlan([]);
            renderSchedule();
        });
    }

    renderSchedule();
}

function setupGallery() {
    const grid = document.getElementById("galleryGrid");
    const box = document.getElementById("lightbox");
    if (!grid || !box) return;

    const image = document.getElementById("lightboxImage");
    const closeButton = document.getElementById("closeLightbox");
    if (!image || !closeButton) return;

    grid.addEventListener("click", function (e) {
        if (e.target.tagName !== "IMG") return;
        image.src = e.target.src;
        image.alt = e.target.alt;
        box.classList.add("show");
    });

    closeButton.addEventListener("click", function () {
        box.classList.remove("show");
    });

    box.addEventListener("click", function (e) {
        if (e.target === box) box.classList.remove("show");
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") box.classList.remove("show");
    });
}

function setupContact() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        showMessage(
            document.getElementById("contactMessage"),
            "Thank you! Your message has been recorded for this demo.",
            false
        );
        form.reset();
    });
}

function setupMyRegistrations() {
    const area = document.getElementById("myRegistrations");
    const stamps = document.getElementById("passportStamps");
    if (!area) return;

    function renderRegistrations() {
        const data = getRegistrations();

        if (stamps) {
            const registeredIds = [...new Set(data.map(item => item.eventId))];
            const count = document.getElementById("passportCount");
            if (count) count.textContent = registeredIds.length;

            stamps.innerHTML = events.map(function (event) {
                const earned = registeredIds.includes(event.id);
                return `
                    <div class="stamp ${earned ? "earned" : ""}">
                        <span>${earned ? "✓" : event.icon}</span>
                        <strong>${event.name}</strong>
                        <small>${earned ? "STAMP COLLECTED" : "NOT YET COLLECTED"}</small>
                    </div>
                `;
            }).join("");
        }

        if (data.length === 0) {
            area.innerHTML = `
                <div class="empty">
                    <h3>Your passport is waiting for its first stamp.</h3>
                    <p>Explore the events and register for the ones you love.</p>
                    <a class="btn" href="events.html">Browse events</a>
                </div>
            `;
            return;
        }

        area.innerHTML = data.map(function (item) {
            return `
                <article class="registration-item">
                    <div class="registration-info">
                        <span class="tag">${escapeHTML(item.day || "Genero 2027")}</span>
                        <h3>${escapeHTML(item.eventName)}</h3>
                        <p>${escapeHTML(item.name)} · ${escapeHTML(item.email)}</p>
                        <small>Registered ${escapeHTML(item.date)} · Pass ${escapeHTML(item.ticketCode || item.id)}</small>
                        <div class="registration-actions">${createTicketLink(item)}</div>
                    </div>
                    <button class="cancel-button" data-id="${item.id}" type="button">Cancel</button>
                </article>
            `;
        }).join("");
    }

    area.addEventListener("click", function (e) {
        const button = e.target.closest("button.cancel-button");
        if (!button) return;

        const id = Number(button.dataset.id);
        if (!id) return;

        if (confirm("Cancel this registration?")) {
            const updated = getRegistrations().filter(item => item.id !== id);
            saveRegistrations(updated);
            renderRegistrations();
        }
    });

    renderRegistrations();
}

function createTicketLink(item) {
    return `<button class="text-button show-pass" data-pass-id="${item.id}" type="button">View digital pass →</button>`;
}

function setupMyRegistrationsPasses() {
    const area = document.getElementById("myRegistrations");
    if (!area) return;

    area.addEventListener("click", function (e) {
        const button = e.target.closest("button.show-pass");
        if (!button) return;

        const id = Number(button.dataset.passId);
        const item = getRegistrations().find(registration => registration.id === id);
        if (!item) return;

        const oldPass = area.querySelector(".pass-expanded");
        if (oldPass) oldPass.remove();

        const wrapper = document.createElement("div");
        wrapper.className = "pass-expanded";
        wrapper.innerHTML = createTicket(item);
        button.closest(".registration-item").appendChild(wrapper);
    });
}

function setupCountdown() {
    const countdownBox = document.getElementById("countdown");
    if (!countdownBox) return;

    const festivalDate = new Date("2027-02-15T09:00:00");
    const days = document.getElementById("days");
    const hours = document.getElementById("hours");
    const minutes = document.getElementById("minutes");
    const seconds = document.getElementById("seconds");

    if (!days || !hours || !minutes || !seconds) return;

    function updateCountdown() {
        const distance = Math.max(0, festivalDate.getTime() - new Date().getTime());

        days.textContent = String(Math.floor(distance / 86400000)).padStart(2, "0");
        hours.textContent = String(Math.floor((distance / 3600000) % 24)).padStart(2, "0");
        minutes.textContent = String(Math.floor((distance / 60000) % 60)).padStart(2, "0");
        seconds.textContent = String(Math.floor((distance / 1000) % 60)).padStart(2, "0");

        if (distance === 0) {
            const label = countdownBox.querySelector(":scope > small");
            if (label) label.textContent = "THE FESTIVAL HAS STARTED!";
        }
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

document.addEventListener("DOMContentLoaded", setupMyRegistrationsPasses);

function setupFestivalQuest() {
    const questItems = document.querySelectorAll(".quest-item");
    const progressBar = document.getElementById("questProgressBar");
    const progressText = document.getElementById("questProgressText");
    const reward = document.getElementById("questReward");

    if (!questItems.length || !progressBar || !progressText || !reward) return;

    questItems.forEach(function (item) {
        item.addEventListener("click", function () {
            item.classList.toggle("completed");

            const star = item.querySelector(".quest-star");
            star.textContent = item.classList.contains("completed") ? "★" : "☆";

            const completed = document.querySelectorAll(".quest-item.completed").length;
            const total = questItems.length;

            progressText.textContent = completed + " / " + total;
            progressBar.style.width = (completed / total * 100) + "%";

            if (completed === total) {
                reward.innerHTML = "<span>🏆</span> Amazing! You completed every festival quest!";
            } else if (completed > 0) {
                reward.innerHTML = "<span>✦</span> Lovely! Keep collecting your festival stars!";
            } else {
                reward.innerHTML = "<span>✦</span> Your festival adventure starts here!";
            }
        });
    });
}
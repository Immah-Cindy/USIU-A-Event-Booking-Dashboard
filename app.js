// External JS file (app.js) 
//5 sample events
const events = [
    {
        id: 1,
        name: "The Half Marathon",
        date: "2025-09-12",
        venue: "Meeting at parking lot B",
        slots: 9,
    },
    {
        id: 2,
        name: "2025 Movie Night",
        date: "2025-09-10",
        venue: "Auditorium",
        slots: 5,
    },
    {
        id: 3,
        name: "E-Learning Initiative Experience Sharing",
        date: "2025-09-15",
        venue: "SSSH",
        slots: 8,
    },
    {
        id: 4,
        name: "Culture Night",
        date: "2025-09-20",
        venue: "Parking lot A",
        slots: 7,
    },
    {
        id: 5,
        name: "Tree growing",
        date: "2025-09-25",
        venue: "Field",
        slots: 12,
    }
];

// •	Implement data persistence using localStorage so that if the page is refreshed, updated slot counts and bookings remain. 
const slotsKey = 'eventSlots';
const bookingsKey = 'registrations';

function loadSlots() {
    const slots = JSON.parse(localStorage.getItem(slotsKey));
    return slots ? slots : events.reduce((acc, event) => {
        acc[event.id] = event.slots;
        return acc;
    }, {});
}

function saveSlots(slots) {
    localStorage.setItem(slotsKey, JSON.stringify(slots));
}

function loadBookings() {
    return JSON.parse(localStorage.getItem(bookingsKey)) || [];
}

function saveBookings(bookings) {
    localStorage.setItem(bookingsKey, JSON.stringify(bookings));
}

// Render event table rows dynamically
function renderEvents() {
    const slots = loadSlots();
    const tbody = document.querySelector("#eventsTable tbody");
    tbody.innerHTML = '';

    events.forEach(event => {
        const availableSlots = slots[event.id] ?? 0;
        const tr = document.createElement('tr');
//If slots are 0, disable the button and show “Fully Booked”:
        tr.innerHTML = `
            <td>${event.name}</td>
            <td>${event.date}</td>
            <td>${event.venue}</td>
            <td class="slots">${availableSlots}</td>
            <td><button class="register-btn" data-id="${event.id}" ${availableSlots <= 0 ? 'disabled' : ''}>${availableSlots > 0 ? 'Register' : 'Fully Booked'}</button></td>
        `;

        tbody.appendChild(tr);
    });

    attachButtonListeners();
}

// Attach click listeners to registration buttons in event rows
function attachButtonListeners() {
    const buttons = document.querySelectorAll('.register-btn');
    buttons.forEach(button => {
        button.onclick = () => {
            const eventId = parseInt(button.dataset.id);
            handleRegisterClick(eventId);
        };
    });
}
//Reduce available slots by 1 (if slots > 0):
function handleRegisterClick(eventId) {
    const slots = loadSlots();
    if (slots[eventId] > 0) {
        slots[eventId]--;
        saveSlots(slots);
        renderEvents();
        displayTempMessage("Registration successful for the event!");
        updateEventDropdown();
    }
}
//Display a success message dynamically without refreshing the page:
function displayTempMessage(message) {
    const msgEl = document.createElement('div');
    msgEl.classList.add('form-message');
    msgEl.textContent = message;
    document.querySelector('.events-section').appendChild(msgEl);

    setTimeout(() => {
        msgEl.remove();
    }, 3000);
}

function updateEventDropdown() {
    const slots = loadSlots();
    const eventSelect = document.getElementById('eventSelect');
    eventSelect.innerHTML = '';
    events.forEach(event => {
        if ((slots[event.id] ?? 0) > 0) {
            const option = document.createElement('option');
            option.value = event.id;
            option.textContent = `${event.name} (${event.date})`;
            eventSelect.appendChild(option);
        }
    });
}

// Validate Student ID format
function isValidStudentId(id) {
    return /^[0-9]{4,10}$/.test(id); // Numbers only
}

// Validate all fields (no empty fields, valid Student ID format):
document.getElementById('registrationForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const name = this.name.value.trim();
    const studentId = this.studentId.value.trim();
    const eventId = parseInt(this.eventSelect.value);

    if (!name || !studentId || isNaN(eventId)) {
        showFormMessage("Please fill in all fields correctly.", 'error');
        return;
    }

    if (!isValidStudentId(studentId)) {
        showFormMessage("Invalid Student ID format. Use 6 numbers.", 'error');
        return;
    }

    const slots = loadSlots();
    if (slots[eventId] <= 0) {
        showFormMessage("Selected event is fully booked.", 'error');
        updateEventDropdown();
        renderEvents();
        return;
    }

    // Reduce available slots by 1
    slots[eventId]--;
    saveSlots(slots);

    // Save booking
    const bookings = loadBookings();
    const eventObj = events.find(ev => ev.id === eventId);
    bookings.push({
        name,
        studentId,
        eventName: eventObj.name,
        date: eventObj.date,
    });
    saveBookings(bookings);

    // Display a confirmation message below the form showing the user’s name, ID, and selected event:
    renderEvents();
    updateEventDropdown();
    showFormMessage(`Thank you ${name}!🤗 You have successfully registered for '${eventObj.name}' on ${eventObj.date}.`, 'success');
    this.reset();
});

// Show messages below form
function showFormMessage(message, type) {
    const msgEl = document.getElementById('formMessage');
    msgEl.textContent = message;
    if (type === 'success') {
        msgEl.style.color = 'var';
    } else {
        msgEl.style.color = '#cc0000';
    }
}

// On page load, slots and bookings are loaded and UI rendered:
window.onload = function () {
    renderEvents();
    updateEventDropdown();
};

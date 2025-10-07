// Organizer/admin USNs (always uppercase)
const organizerUSNs = [
    "2HN24CS404", "2HN23CS047", "2HN23CS028", "2HN23CS059"
].map(u => u.toUpperCase());
const adminPassword = "Drsn@028";

// Sample events (replace with backend fetch in production)
const events = [
    { name: "Freshers Party", date: "2025-10-20", desc: "Welcome to all new freshers! Join us for a fun-filled evening with music, dance, and games." },
    { name: "Chess Competition", date: "2025-10-25", desc: "Show off your strategic skills! Open to all students. Prizes for top 3." },
    { name: "Cricket Tournament", date: "2025-11-02", desc: "College-wide cricket tournament. Register your team or join as a player!" },
    { name: "Carrom Championship", date: "2025-11-05", desc: "Compete in singles or doubles. Who will be the carrom master?" },
    { name: "Tech Symposium", date: "2025-11-10", desc: "Annual tech event with workshops, talks, and project displays." },
    { name: "Art Fest", date: "2025-11-15", desc: "Showcase your creativity through painting, sculpture, and more." }
];

// Updates/Notifications (from localStorage or default)
let updates = JSON.parse(localStorage.getItem('updates')) || [
    { type: "Guest Arrival", msg: "Dr. S. R. Patil (Alumnus, IIT Bombay) will visit campus on 2025-10-15 for Tech Symposium.", date: "2025-10-10" },
    { type: "Event Reschedule", msg: "Cricket Tournament has been rescheduled to 2025-11-05 due to weather conditions.", date: "2025-10-09" },
    { type: "Special Announcement", msg: "Chess Competition registrations close on 2025-10-18. Hurry up!", date: "2025-10-07" }
];

// Registrations (eventIndex => [ array of registrations ])
let eventRegistrations = JSON.parse(localStorage.getItem('eventRegistrations')) || {};
let currentUser = null;

// Remove all user data except updates/eventRegistrations (fresh start for users)
// (Comment this block out after first use if you don't want to keep clearing users on reload)
Object.keys(localStorage)
    .filter(k => !['updates', 'eventRegistrations'].includes(k))
    .forEach(k => localStorage.removeItem(k));

// Secure navigation: checks login before showing restricted sections
function secureShowSection(section) {
    const restrictedSections = ['updates', 'events', 'eventDetail', 'adminDashboard'];
    if (restrictedSections.includes(section) && !currentUser) {
        alert("Please login to view this section.");
        showSection('login');
        return;
    }
    showSection(section);
}

// Password validation for volunteers (not organizers)
function isValidPassword(password) {
    const minLength = password.length >= 6;
    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return minLength && hasCapital && hasSpecial;
}

// Registration form logic
document.getElementById('registerForm').onsubmit = function (e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const usnRaw = document.getElementById('registerUSN').value.trim();
    const usn = usnRaw.toUpperCase();
    let password = document.getElementById('registerPassword').value;
    const branch = document.getElementById('registerBranch').value;
    const mobile = document.getElementById('registerMobile').value.trim();
    if (organizerUSNs.includes(usn)) {
        password = adminPassword;
    } else {
        if (!isValidPassword(password)) {
            alert('Password must be at least 6 characters, include one capital letter, and one special character.');
            return;
        }
    }
    if (!name || !usn || !password || !branch || !mobile) {
        alert('All fields are required!');
        return;
    }
    if (!/^\d{10}$/.test(mobile)) {
        alert('Please enter a valid 10-digit mobile number!');
        return;
    }
    if (localStorage.getItem(usn)) {
        alert('User already exists. Please login.');
        secureShowSection('login');
        return;
    }
    localStorage.setItem(usn, JSON.stringify({
        name, usn, password, branch, mobile
    }));
    alert('Registration successful. Please login.');
    secureShowSection('login');
};

// Login form logic
document.getElementById('loginForm').onsubmit = function (e) {
    e.preventDefault();
    const usnRaw = document.getElementById('loginUSN').value.trim();
    const usn = usnRaw.toUpperCase();
    const password = document.getElementById('loginPassword').value;
    const user = localStorage.getItem(usn);
    if (!user) {
        alert('User not found. Please register.');
        secureShowSection('register');
        return;
    }
    const userObj = JSON.parse(user);
    const isOrganizer = organizerUSNs.includes(usn);
    if (isOrganizer) {
        if (password !== adminPassword) {
            alert('Admins must use the group password!');
            return;
        }
    } else {
        if (userObj.password !== password) {
            alert('Wrong password!');
            return;
        }
    }
    currentUser = { ...userObj, isOrganizer };
    document.getElementById("adminNav").style.display = isOrganizer ? "inline-block" : "none";
    showWelcomeDetailsPage();
};

// Show welcome details page after login
function showWelcomeDetailsPage() {
    document.querySelectorAll('section').forEach(sec => { sec.classList.remove('active'); sec.style.display = "none"; });
    const welcomeSection = document.getElementById('welcomeDetails');
    welcomeSection.classList.add('active');
    welcomeSection.style.display = 'flex';
    const user = currentUser;
    welcomeSection.innerHTML = `
        <div class="welcome-details-box">
            <h2>Welcome, ${user.name}!</h2>
            <div class="welcome-details-info">
                <div><span class="welcome-details-label">USN:</span><span class="welcome-details-value">${user.usn}</span></div>
                <div><span class="welcome-details-label">Branch:</span><span class="welcome-details-value">${user.branch}</span></div>
            </div>
            <button id="welcomeOkBtn" class="fancy-btn">OK</button>
        </div>
    `;
    document.getElementById("welcomeOkBtn").onclick = function () {
        secureShowSection('home');
    };
}

// Logout logic
function logout() {
    currentUser = null;
    document.getElementById("adminNav").style.display = "none";
    document.getElementById('logoutBtn').style.display = "none";
    showSection('home');
}

// Clear all registration data (admin)
function clearAllRegistrationData() {
    localStorage.removeItem('eventRegistrations');
    eventRegistrations = {};
    alert("All registration data cleared!");
    loadAdminDashboard();
}

// On page load
window.onload = function () {
    showSection('home');
    document.getElementById("adminNav").style.display = "none";
    document.getElementById('logoutBtn').onclick = logout;
    const clearBtn = document.getElementById('clearAllDataBtn');
    if (clearBtn) clearBtn.onclick = clearAllRegistrationData;
};

// Section navigation display logic
function showSection(section) {
    document.querySelectorAll('section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('section').forEach(sec => sec.style.display = "none");
    document.getElementById(section).classList.add('active');
    document.getElementById(section).style.display = "";
    document.getElementById('collegeBanner').style.display = (section === 'home') ? 'block' : 'none';

    // Handle home buttons and logout button visibility
    if (section === 'home') {
        if (currentUser) {
            document.getElementById('homeBtns').style.display = 'none';
            document.getElementById('logoutBtn').style.display = 'block';
        } else {
            document.getElementById('homeBtns').style.display = '';
            document.getElementById('logoutBtn').style.display = 'none';
        }
        // Hide register button if admin is logged in
        if (currentUser && currentUser.isOrganizer) {
            document.getElementById('registerBtn').style.display = 'none';
        } else {
            document.getElementById('registerBtn').style.display = '';
        }
    } else {
        document.getElementById('logoutBtn').style.display = currentUser ? 'block' : 'none';
    }

    if (section === 'events' && currentUser && currentUser.isOrganizer) {
        document.getElementById('organizerPanel').style.display = 'block';
    } else if (section === 'events') {
        document.getElementById('organizerPanel').style.display = 'none';
    }
    if (section === 'dashboard') {
        loadDashboard();
    }
    if (section === 'events' && currentUser) {
        renderEvents();
    }
    if (section === 'updates' && currentUser) {
        renderUpdates();
    }
    if (section === 'adminDashboard') {
        loadAdminDashboard();
    }
}

// Render events list
function renderEvents() {
    const eventList = document.getElementById('eventList');
    eventList.innerHTML = '';
    events.forEach((ev, idx) => {
        eventList.innerHTML += `
            <div class="event">
                <h4>${ev.name}</h4>
                <p>${ev.desc}</p>
                <p><b>Date:</b> ${ev.date}</p>
                ${currentUser && currentUser.isOrganizer ?
                `<button class="fancy-btn" onclick="secureShowSection('adminDashboard'); showEventVolunteers(${idx})">Show Volunteers</button>`
                : `<button class="fancy-btn" onclick="secureShowSection('eventDetail'); openEventDetail(${idx})">Register/Details</button>`
            }
            </div>
            <hr>
        `;
    });
}

// Event detail and registration
function openEventDetail(idx) {
    const ev = events[idx];
    const userObj = currentUser;
    const eventDetail = document.getElementById("eventDetail");
    eventDetail.innerHTML = `
        <h2>${ev.name}</h2>
        <p><b>Date:</b> ${ev.date}</p>
        <p><b>Description:</b> ${ev.desc}</p>
        <h3>Your Details</h3>
        <div style="margin-bottom:1em;">
            <b>Name:</b> ${userObj.name}<br>
            <b>USN:</b> ${userObj.usn}<br>
            <b>Branch:</b> ${userObj.branch}<br>
            <b>Mobile:</b> ${userObj.mobile}<br>
        </div>
        <h3>Register for this Event</h3>
        <form id="eventRegForm">
            <textarea id="eventRegInterest" placeholder="Your interest / What task do you want to do?" required></textarea><br>
            <button class="fancy-btn" type="submit" id="eventRegSubmitBtn">Submit Registration</button>
        </form>
        <div id="eventRegMsg"></div>
        <button class="fancy-btn" onclick="secureShowSection('events')">Back to Events</button>
    `;
    const regForm = document.getElementById("eventRegForm");
    const regBtn = document.getElementById("eventRegSubmitBtn");
    regForm.onsubmit = function (e) {
        e.preventDefault();
        regBtn.disabled = true;
        const usn = userObj.usn;
        const interest = document.getElementById("eventRegInterest").value.trim();
        if (!interest) {
            showBigSuccess("Please enter your interest/task!", false);
            regBtn.disabled = false;
            return;
        }
        if (!eventRegistrations[idx]) eventRegistrations[idx] = [];
        if (eventRegistrations[idx].some(r => r.usn === usn)) {
            showBigSuccess("You have already registered for this event!", false);
            regBtn.disabled = false;
            return;
        }
        eventRegistrations[idx].push({
            usn,
            name: userObj.name,
            branch: userObj.branch,
            mobile: userObj.mobile,
            interest
        });
        localStorage.setItem('eventRegistrations', JSON.stringify(eventRegistrations));
        showBigSuccess("Registration Successful!", true);
        regForm.reset();
        regBtn.disabled = false;
    };
}

function showBigSuccess(msg, success = true) {
    const div = document.getElementById("eventRegMsg");
    div.innerHTML = `<div class="big-success">${msg}</div>`;
    if (success) {
        setTimeout(() => {
            secureShowSection('events');
        }, 1800);
    }
}

// Admin view: Show volunteers for a given event, grouped by branch (students only)
function showEventVolunteers(idx) {
    const admin = document.getElementById('adminContent');
    const volunteers = (eventRegistrations[idx] || []).filter(v => !organizerUSNs.includes(v.usn));
    if (!volunteers.length) {
        admin.innerHTML = `<h3>Volunteers for ${events[idx].name}</h3><i>No volunteers registered yet for this event.</i>
            <button class="fancy-btn" onclick="secureShowSection('events')">Back to Events</button>`;
        return;
    }
    // Group by branch
    const branchMap = {};
    volunteers.forEach(v => {
        if (!branchMap[v.branch]) branchMap[v.branch] = [];
        branchMap[v.branch].push(v);
    });
    let html = `<h3>Volunteers for ${events[idx].name}</h3>`;
    for (const branch of Object.keys(branchMap)) {
        html += `<div class="branch-table-title">${branch}</div>
        <table class="volunteer-table">
            <tr>
                <th>Serial No.</th>
                <th>Name</th>
                <th>USN</th>
                <th>Mobile</th>
                <th>Interest / Task</th>
            </tr>
            ${branchMap[branch].map((v, i) => `
                <tr>
                    <td>${i + 1}</td>
                    <td>${v.name}</td>
                    <td>${v.usn}</td>
                    <td>${v.mobile}</td>
                    <td>${v.interest}</td>
                </tr>
            `).join('')}
        </table>`;
    }
    html += `<button class="fancy-btn" onclick="secureShowSection('events')">Back to Events</button>`;
    admin.innerHTML = html;
}

// Volunteer dashboard
function loadDashboard() {
    const dash = document.getElementById('dashboardContent');
    if (!currentUser) {
        dash.innerHTML = "Please login to view your dashboard.";
        return;
    }
    dash.innerHTML = `<h3>Volunteer Dashboard</h3>
        <p>Welcome, ${currentUser.name}!</p>
        <p>Branch: ${currentUser.branch}</p>
        <p>Mobile: ${currentUser.mobile}</p>
        <p>Browse and sign up for events.</p>
        <button class="fancy-btn" onclick="secureShowSection('events')">View Events</button>`;
}

// Admin dashboard: add update, see instructions for volunteers
function loadAdminDashboard() {
    const admin = document.getElementById('adminContent');
    admin.innerHTML = `
        <h3>Add Update/Notification</h3>
        <form id="adminUpdateForm">
            <input type="text" id="updateType" placeholder="Type (e.g., Announcement)" required><br>
            <textarea id="updateMsg" placeholder="Notification Message" required></textarea><br>
            <button class="fancy-btn" type="submit">Add Update</button>
        </form>
        <p>Click "Show Volunteers" for any event to see detailed records of <b>student</b> volunteers for that event here, grouped by branch. (Admins are not shown in tables.)</p>
    `;
    document.getElementById('adminUpdateForm').onsubmit = function (e) {
        e.preventDefault();
        const type = document.getElementById('updateType').value.trim();
        const msg = document.getElementById('updateMsg').value.trim();
        const today = new Date();
        const date = today.toISOString().split('T')[0];
        if (!type || !msg) {
            alert('Type and message required.');
            return;
        }
        updates.unshift({ type, msg, date });
        localStorage.setItem('updates', JSON.stringify(updates));
        alert('Update/Notification added!');
        document.getElementById('updateType').value = '';
        document.getElementById('updateMsg').value = '';
        renderUpdates();
    };
    // Setup clear all data button
    const clearBtn = document.getElementById('clearAllDataBtn');
    if (clearBtn) clearBtn.onclick = clearAllRegistrationData;
}

// Render updates/notifications for users
function renderUpdates() {
    if (!currentUser) return;
    const updatesList = document.getElementById('updatesList');
    updatesList.innerHTML = '';
    updates.forEach(up => {
        updatesList.innerHTML += `
            <div class="update-card">
                <b>${up.type}:</b> <span>${up.msg}</span>
                <div class="update-date">${up.date}</div>
            </div>
        `;
    });
}
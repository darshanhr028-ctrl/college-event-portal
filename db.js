// Example backend stub for MySQL connection (Node.js style)
const mysql = require('mysql');
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'yourusername',     // <- change to your MySQL username
    password: 'yourpassword', // <- change to your MySQL password
    database: 'eventdb'
});

connection.connect(err => {
    if (err) throw err;
    console.log('Connected to MySQL database!');
});

// Users table: USN is PRIMARY KEY, always stored uppercase; Mobile is required at registration
const userTable = `
CREATE TABLE IF NOT EXISTS users (
    usn VARCHAR(20) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    branch VARCHAR(50),
    mobile VARCHAR(15) NOT NULL,
    type ENUM('organizer','volunteer') NOT NULL
);
`;

connection.query(userTable, (err, result) => {
    if (err) throw err;
    console.log('User table ready.');
});

// Events table
const eventTable = `
CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    \`desc\` TEXT
);
`;

connection.query(eventTable, (err, result) => {
    if (err) throw err;
    console.log('Event table ready.');
});

// Event registrations table: USN references users(usn)
const registrationTable = `
CREATE TABLE IF NOT EXISTS event_registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    usn VARCHAR(20) NOT NULL,
    interest TEXT NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (usn) REFERENCES users(usn)
);
`;

connection.query(registrationTable, (err, result) => {
    if (err) throw err;
    console.log('Event registrations table ready.');
});

/*
Insert student (always store USN uppercase):
connection.query(
    "INSERT INTO users (usn, name, password, branch, mobile, type) VALUES (?, ?, ?, ?, ?, ?)",
    [usn.toUpperCase(), name, password, branch, mobile, type],
    (err, result) => { ... }
);

Register for event:
connection.query(
    "INSERT INTO event_registrations (event_id, usn, interest) VALUES (?, ?, ?)",
    [eventId, usn.toUpperCase(), interest],
    (err, result) => { ... }
);

Get volunteers (admin view) for event, grouped by branch:
connection.query(
    "SELECT u.branch, r.usn, u.name, u.mobile, r.interest " +
    "FROM event_registrations r " +
    "JOIN users u ON r.usn = u.usn " +
    "WHERE r.event_id = ? " +
    "ORDER BY u.branch, u.name",
    [eventId],
    (err, results) => { ... }
);

Prevent duplicate registration:
connection.query(
    "SELECT id FROM event_registrations WHERE event_id = ? AND usn = ?",
    [eventId, usn.toUpperCase()],
    (err, results) => { ... }
);
*/

module.exports = connection;
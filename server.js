const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Set up MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'your_db_user',
    password: 'your_db_password',
    database: 'eventdb'
});
db.connect(err => {
    if (err) throw err;
    console.log('Connected to MySQL!');
});

// Registration endpoint
app.post('/api/register', (req, res) => {
    const { name, usn, password, branch, mobile } = req.body;
    db.query("SELECT usn FROM users WHERE usn=?", [usn], (err, rows) => {
        if (err) return res.status(500).send('DB error');
        if (rows.length) return res.status(400).send('User already exists');
        db.query(
            "INSERT INTO users (usn, name, password, branch, mobile, type) VALUES (?, ?, ?, ?, ?, 'volunteer')",
            [usn, name, password, branch, mobile],
            (err) => {
                if (err) return res.status(500).send('DB error');
                res.status(201).send('Registered');
            }
        );
    });
});

// Login endpoint
app.post('/api/login', (req, res) => {
    const { usn, password } = req.body;
    db.query("SELECT * FROM users WHERE usn=?", [usn], (err, rows) => {
        if (err) return res.status(500).send('DB error');
        if (!rows.length) return res.status(400).send('User not found');
        const user = rows[0];
        if (user.password !== password) return res.status(400).send('Wrong password');
        res.json({ name: user.name, usn: user.usn, branch: user.branch, mobile: user.mobile, type: user.type });
    });
});

// Add more endpoints for event creation, registration, fetching volunteers, etc...

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
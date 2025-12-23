const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();
const PORT = 5002;

app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'membership_db'
});

db.connect(err => {
  if (err) throw err;
  console.log("Membership Service connected to MySQL!");
});

app.get('/plans', (req, res) => {
  db.query('SELECT * FROM membership_plans', (err, results) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(results);
  });
});

app.post('/members', (req, res) => {
  const { name, email, price, phone, join_date, plan } = req.body;

  const insertMember = `
    INSERT INTO membership_members (name, email, price, phone, join_date, plan)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(insertMember, [name, email, price, phone, join_date, plan], (err) => {
    if (err) return res.status(500).json({ error: 'DB error inserting member' });

    const updateAvailability = `
      UPDATE membership_plans
      SET available = available - 1
      WHERE name = ? AND available > 0
    `;

    db.query(updateAvailability, [plan], (err2) => {
      if (err2) return res.status(500).json({ error: 'DB error updating plan availability' });
      res.json({ success: true });
    });
  });
});

app.post('/plans', (req, res) => {
  const { name, validity, amount, available } = req.body;
  db.query(
    'INSERT INTO membership_plans (name, validity, amount, available) VALUES (?, ?, ?, ?)',
    [name, validity, amount, available],
    (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json({ success: true });
    }
  );
});

app.put('/plans/:id', (req, res) => {
  const { id } = req.params;
  const { name, validity, amount, available } = req.body;
  db.query(
    'UPDATE membership_plans SET name = ?, validity = ?, amount = ?, available = ? WHERE id = ?',
    [name, validity, amount, available, id],
    (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json({ success: true });
    }
  );
});

app.delete('/plans/:id', (req, res) => {
  const { id } = req.params;
  db.query(
    'DELETE FROM membership_plans WHERE id = ?',
    [id],
    (err) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      res.json({ success: true });
    }
  );
});

app.get('/members', (req, res) => {
  db.query('SELECT * FROM membership_members', (err, results) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(results);
  });
});

app.listen(PORT, () => console.log(`Membership Service running on port ${PORT}`));

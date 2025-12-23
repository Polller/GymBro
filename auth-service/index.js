const express = require('express');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const mysql = require('mysql2');

const app = express();
const PORT = 5001;

app.use(cors({
  origin: 'http://localhost:5500',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: 'secret',
  resave: false,
  saveUninitialized: true
}));
app.use(passport.initialize());
app.use(passport.session());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'auth_db'
});

db.connect(err => {
  if (err) throw err;
  console.log("✅ Connected to auth_db");
});

passport.use(new GoogleStrategy({
    clientID: "",
    clientSecret: "",
    callbackURL: "http://localhost:5001/auth/google/callback"
  },
  function(accessToken, refreshToken, profile, done) {
    const username = profile.displayName;
    const email = profile.emails[0].value;
    const password = 'GOOGLE'; 

    db.query(
      'INSERT IGNORE INTO auth_users (username, email, password) VALUES (?, ?, ?)',
      [username, email, password],
      err => {
        if (err) console.error("❌ Error saving user:", err);
        return done(null, profile);
      }
    );
  }
));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('http://localhost:5500/dashboard.html');
  }
);

app.listen(PORT, () => {
  console.log(`🔐 Auth Service running on port ${PORT}`);
});

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

function createToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });
}

exports.signup = async (req, res, next) => {
  try {
    const { name, email, address, password } = req.body;
    const [existing] = await pool.execute("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length) return res.status(409).json({ message: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, address, password_hash, role) VALUES (?, ?, ?, ?, 'USER')",
      [name, email, address, passwordHash]
    );
    const user = { id: result.insertId, name, email, address, role: "USER" };
    res.status(201).json({ message: "Registration successful.", token: createToken(user), user });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.execute(
      "SELECT id, name, email, address, role, password_hash FROM users WHERE email = ?",
      [email]
    );
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    const { password_hash, ...user } = rows[0];
    res.json({ message: "Login successful.", token: createToken(user), user });
  } catch (error) {
    next(error);
  }
};

exports.me = (req, res) => res.json({ user: req.user });

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const [rows] = await pool.execute("SELECT password_hash FROM users WHERE id = ?", [req.user.id]);
    const valid = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!valid) return res.status(400).json({ message: "Current password is incorrect." });

    const hash = await bcrypt.hash(newPassword, 12);
    await pool.execute("UPDATE users SET password_hash = ? WHERE id = ?", [hash, req.user.id]);
    res.json({ message: "Password updated successfully." });
  } catch (error) {
    next(error);
  }
};

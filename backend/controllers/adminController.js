const bcrypt = require("bcryptjs");
const pool = require("../config/db");

exports.dashboard = async (req, res, next) => {
  try {
    const [[users]] = await pool.query("SELECT COUNT(*) AS total FROM users");
    const [[stores]] = await pool.query("SELECT COUNT(*) AS total FROM stores");
    const [[ratings]] = await pool.query("SELECT COUNT(*) AS total FROM ratings");
    res.json({
      totalUsers: users.total,
      totalStores: stores.total,
      totalRatings: ratings.total
    });
  } catch (error) { next(error); }
};

exports.createUser = async (req, res, next) => {
  try {
    const { name, email, address, password, role } = req.body;
    if (!["ADMIN", "USER", "OWNER"].includes(role)) {
      return res.status(400).json({ message: "Role must be ADMIN, USER, or OWNER." });
    }
    const [existing] = await pool.execute("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length) return res.status(409).json({ message: "Email is already registered." });

    const hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, address, password_hash, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, address, hash, role]
    );
    res.status(201).json({
      message: "User created successfully.",
      user: { id: result.insertId, name, email, address, role }
    });
  } catch (error) { next(error); }
};

exports.createStore = async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;
    const [owner] = await pool.execute("SELECT id FROM users WHERE id = ? AND role = 'OWNER'", [ownerId]);
    if (!owner.length) return res.status(400).json({ message: "Select a valid store owner account." });

    const [result] = await pool.execute(
      "INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)",
      [name, email, address, ownerId]
    );
    res.status(201).json({ message: "Store created successfully.", storeId: result.insertId });
  } catch (error) { next(error); }
};

exports.listUsers = async (req, res, next) => {
  try {
    const { search = "", role = "", sortBy = "name", order = "asc" } = req.query;
    const allowedSort = { name: "u.name", email: "u.email", address: "u.address", role: "u.role" };
    const sort = allowedSort[sortBy] || "u.name";
    const direction = order.toLowerCase() === "desc" ? "DESC" : "ASC";
    const like = `%${search}%`;
    let sql = `SELECT u.id, u.name, u.email, u.address, u.role,
      CASE WHEN u.role = 'OWNER' THEN COALESCE(ROUND(AVG(r.rating), 2), 0) ELSE NULL END AS storeRating
      FROM users u LEFT JOIN stores s ON s.owner_id = u.id
      LEFT JOIN ratings r ON r.store_id = s.id
      WHERE (u.name LIKE ? OR u.email LIKE ? OR u.address LIKE ?)`;
    const params = [like, like, like];
    if (role && ["ADMIN", "USER", "OWNER"].includes(role)) {
      sql += " AND u.role = ?";
      params.push(role);
    }
    sql += ` GROUP BY u.id ORDER BY ${sort} ${direction}`;
    const [rows] = await pool.execute(sql, params);
    res.json({ users: rows });
  } catch (error) { next(error); }
};

exports.listStores = async (req, res, next) => {
  try {
    const { search = "", sortBy = "name", order = "asc" } = req.query;
    const allowedSort = { name: "s.name", email: "s.email", address: "s.address", rating: "averageRating" };
    const sort = allowedSort[sortBy] || "s.name";
    const direction = order.toLowerCase() === "desc" ? "DESC" : "ASC";
    const like = `%${search}%`;
    const [stores] = await pool.execute(
      `SELECT s.id, s.name, s.email, s.address, u.name AS ownerName,
       COALESCE(ROUND(AVG(r.rating), 2), 0) AS averageRating,
       COUNT(r.id) AS ratingCount
       FROM stores s JOIN users u ON u.id = s.owner_id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?
       GROUP BY s.id ORDER BY ${sort} ${direction}`,
      [like, like, like]
    );
    res.json({ stores });
  } catch (error) { next(error); }
};

exports.userDetails = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT u.id, u.name, u.email, u.address, u.role,
       CASE WHEN u.role = 'OWNER' THEN COALESCE(ROUND(AVG(r.rating), 2), 0) ELSE NULL END AS storeRating
       FROM users u LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = ? GROUP BY u.id`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: "User not found." });
    res.json({ user: rows[0] });
  } catch (error) { next(error); }
};

const pool = require("../config/db");

exports.listStoresForUser = async (req, res, next) => {
  try {
    const { search = "", sortBy = "name", order = "asc" } = req.query;
    const allowedSort = { name: "s.name", address: "s.address", rating: "averageRating" };
    const sort = allowedSort[sortBy] || "s.name";
    const direction = order.toLowerCase() === "desc" ? "DESC" : "ASC";
    const like = `%${search}%`;
    const [stores] = await pool.execute(
      `SELECT s.id, s.name, s.address,
       COALESCE(ROUND(AVG(all_ratings.rating), 2), 0) AS averageRating,
       COUNT(all_ratings.id) AS ratingCount,
       my_rating.rating AS userRating
       FROM stores s
       LEFT JOIN ratings all_ratings ON all_ratings.store_id = s.id
       LEFT JOIN ratings my_rating ON my_rating.store_id = s.id AND my_rating.user_id = ?
       WHERE s.name LIKE ? OR s.address LIKE ?
       GROUP BY s.id, my_rating.rating
       ORDER BY ${sort} ${direction}`,
      [req.user.id, like, like]
    );
    res.json({ stores });
  } catch (error) { next(error); }
};

exports.submitRating = async (req, res, next) => {
  try {
    const storeId = Number(req.params.storeId);
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be a whole number from 1 to 5." });
    }
    const [stores] = await pool.execute("SELECT id, owner_id FROM stores WHERE id = ?", [storeId]);
    if (!stores.length) return res.status(404).json({ message: "Store not found." });
    if (stores[0].owner_id === req.user.id) {
      return res.status(403).json({ message: "Store owners cannot rate their own stores." });
    }
    await pool.execute(
      `INSERT INTO ratings (store_id, user_id, rating) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), updated_at = CURRENT_TIMESTAMP`,
      [storeId, req.user.id, rating]
    );
    res.json({ message: "Your rating has been saved." });
  } catch (error) { next(error); }
};

exports.ownerDashboard = async (req, res, next) => {
  try {
    const [stores] = await pool.execute(
      `SELECT s.id, s.name, COALESCE(ROUND(AVG(r.rating), 2), 0) AS averageRating,
       COUNT(r.id) AS ratingCount
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = ? GROUP BY s.id`,
      [req.user.id]
    );
    const [ratings] = await pool.execute(
      `SELECT s.id AS storeId, s.name AS storeName, u.name AS userName,
       u.email AS userEmail, r.rating, r.created_at AS submittedAt, r.updated_at AS updatedAt
       FROM stores s JOIN ratings r ON r.store_id = s.id
       JOIN users u ON u.id = r.user_id
       WHERE s.owner_id = ? ORDER BY r.updated_at DESC`,
      [req.user.id]
    );
    res.json({ stores, ratings });
  } catch (error) { next(error); }
};

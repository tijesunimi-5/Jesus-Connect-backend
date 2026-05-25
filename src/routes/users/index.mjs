import { request, response, Router } from "express";
import pool from "../../utils/DbConnect.mjs";

const router = Router()

router.get('/users', async (request, response) => {
  const query = 'SELECT * FROM users'
  const result = await pool.query(query)
  console.log(result.rows[0])

  return response.status(200).send({ data: result})
})

router.post("/register", async (req, res) => {
  const { email, full_name, alias, is_anonymous, role } = req.body;

  try {
    const query = `
      INSERT INTO users (email, full_name, alias, is_anonymous, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [
      email,
      full_name || null,
      alias || null,
      is_anonymous ?? true,
      role || "seeker",
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      success: true,
      message: "Welcome to the sanctuary.",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Registration Error:", error);
    if (error.code === "23505") {
      // Unique violation
      return res
        .status(400)
        .json({ success: false, message: "Email already exists." });
    }
    res.status(500).json({ success: true, message: "Internal server error." });
  }
});

export default router;
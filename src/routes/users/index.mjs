import { request, response, Router } from "express";
import pool from "../../utils/DbConnect.mjs";

const router = Router()

router.get('/users', async (request, response) => {
  const query = 'SELECT * FROM users'
  const result = await pool.query(query)
  console.log(result.rows[0])

  return response.status(200).send({ data: result})
})

router.post('/users', async (request, response) => {
  const {name } = request.body
})

export default router;
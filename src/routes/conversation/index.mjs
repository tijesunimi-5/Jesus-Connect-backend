import express from "express";
import pool from "../utils/DbConnect.mjs";

const router = express.Router();

// 1. Create a new conversation (The Handshake)
router.post("/conversations", async (req, res) => {
  const { seeker_id, counselor_id, category } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO conversations (seeker_id, counselor_id, category) 
       VALUES ($1, $2, $3) RETURNING *`,
      [seeker_id, counselor_id, category],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Send a message
router.post("/messages", async (req, res) => {
  const { conversation_id, sender_id, content } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO messages (conversation_id, sender_id, content) 
       VALUES ($1, $2, $3) RETURNING *`,
      [conversation_id, sender_id, content],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get message history
router.get("/conversations/:id/messages", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC`,
      [req.params.id],
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 4. Update Conversation Status (The "Resolve" or "Flag" action)
 * Use this to close a chat or report it to admin.
 */
router.put("/conversations/:id", async (req, res) => {
  const { status } = req.body; // e.g., 'resolved' or 'flagged'
  try {
    const result = await pool.query(
      `UPDATE conversations SET status = $1 WHERE id = $2 RETURNING *`,
      [status, req.params.id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    res.json({ message: "Status updated successfully", data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 5. Mark Messages as Read
 * Trigger this when a user opens the chat to clear the unread badges.
 */
router.put("/conversations/:id/read", async (req, res) => {
  try {
    await pool.query(
      `UPDATE messages SET is_read = true WHERE conversation_id = $1 AND is_read = false`,
      [req.params.id],
    );
    res.json({ success: true, message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 6. Delete a Message
 * Allows a user or counselor to remove a specific message.
 */
router.delete("/messages/:messageId", async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM messages WHERE id = $1`, [
      req.params.messageId,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Message not found" });
    }

    res.json({ success: true, message: "Message deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 7. End Sanctuary Session (Delete Conversation)
 * Use this when a seeker wants to permanently wipe the chat.
 * Note: messages table has ON DELETE CASCADE in your schema, so this wipes history too.
 */
router.delete("/conversations/:id", async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM conversations WHERE id = $1`, [
      req.params.id,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    res.json({
      success: true,
      message: "Conversation and history deleted permanently.",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

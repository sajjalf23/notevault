const express = require("express");
const db = require("./db");

const router = express.Router();

router.get("/", (req, res) => {
  const tags = db
    .prepare(
      `SELECT t.id, t.name, COUNT(nt.note_id) as count
       FROM tags t
       LEFT JOIN note_tags nt ON nt.tag_id = t.id
       GROUP BY t.id
       ORDER BY count DESC, t.name`
    )
    .all();
  res.json(tags);
});

module.exports = router;

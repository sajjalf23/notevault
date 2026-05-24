const fs   = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "notevault.json");

const EMPTY = { notes: {}, tags: {}, note_tags: {} };

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return JSON.parse(JSON.stringify(EMPTY));
  }
}

function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf8");
}

module.exports = { load, save };

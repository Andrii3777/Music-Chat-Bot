const fs = require("fs");
const path = require("path");

// Helper function to read and execute SQL files
const runSQLFile = (pgm, filePath) => {
  const fullPath = path.join(__dirname + "/sql", filePath);
  const sql = fs.readFileSync(fullPath, { encoding: "utf-8" });
  pgm.sql(sql);
};

exports.up = async (pgm) => {
  runSQLFile(pgm, "tables.sql");
};

exports.down = (pgm) => {
  runSQLFile(pgm, "drop.sql");
};

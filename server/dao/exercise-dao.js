const fs = require("fs");
const path = require("path");

const exerciseFolderPath = path.join(__dirname, "storage", "exerciseList");

function get(exerciseId) {
  if (!/^[a-f0-9]{32}$/.test(exerciseId)) return null;

  try {
    const filePath = path.join(exerciseFolderPath, `${exerciseId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function list() {
  const files = fs
    .readdirSync(exerciseFolderPath)
    .filter((file) => file.endsWith(".json"))
    .sort();

  return files.map((file) => {
    const filePath = path.join(exerciseFolderPath, file);
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  });
}

module.exports = {
  get,
  list,
};

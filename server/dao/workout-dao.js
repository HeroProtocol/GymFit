const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const workoutFolderPath = path.join(__dirname, "storage", "workoutList");

function get(workoutId) {
  try {
    const filePath = path.join(workoutFolderPath, `${workoutId}.json`);
    const fileData = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileData);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function create(workout) {
  fs.mkdirSync(workoutFolderPath, { recursive: true });

  const createdWorkout = {
    id: crypto.randomBytes(16).toString("hex"),
    ...workout,
  };
  const filePath = path.join(workoutFolderPath, `${createdWorkout.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(createdWorkout), "utf8");
  return createdWorkout;
}

function update(workout) {
  const currentWorkout = get(workout.id);
  if (!currentWorkout) return null;

  const updatedWorkout = { ...currentWorkout, ...workout };
  const filePath = path.join(workoutFolderPath, `${workout.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(updatedWorkout), "utf8");
  return updatedWorkout;
}

function remove(workoutId) {
  try {
    const filePath = path.join(workoutFolderPath, `${workoutId}.json`);
    fs.unlinkSync(filePath);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function list() {
  fs.mkdirSync(workoutFolderPath, { recursive: true });

  return fs
    .readdirSync(workoutFolderPath)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const filePath = path.join(workoutFolderPath, file);
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

module.exports = {
  get,
  create,
  update,
  remove,
  list,
};

const Ajv = require("ajv");
const exerciseDao = require("../../dao/exercise-dao");
const workoutDao = require("../../dao/workout-dao");
const { updateSchema } = require("./schemas");

const ajv = new Ajv();
const validate = ajv.compile(updateSchema);

function UpdateAbl(req, res) {
  const workout = { ...req.body };
  for (const field of ["title", "schedule", "difficulty"]) {
    if (typeof workout[field] === "string") {
      workout[field] = workout[field].trim();
    }
  }

  if (!validate(workout)) {
    return res.status(400).json({
      code: "dtoInIsNotValid",
      message: "dtoIn is not valid",
      validationError: validate.errors,
    });
  }

  if (workout.exercises) {
    const unknownExercise = workout.exercises.find(
      (item) => !exerciseDao.get(item.exerciseId)
    );
    if (unknownExercise) {
      return res.status(400).json({
        code: "exerciseDoesNotExist",
        message: `Exercise with id ${unknownExercise.exerciseId} does not exist`,
      });
    }
  }

  try {
    const updatedWorkout = workoutDao.update(workout);
    if (!updatedWorkout) {
      return res.status(404).json({
        code: "workoutNotFound",
        message: `Workout with id ${workout.id} not found`,
      });
    }
    return res.json(updatedWorkout);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "failedToUpdateWorkout",
      message: error.message,
    });
  }
}

module.exports = UpdateAbl;

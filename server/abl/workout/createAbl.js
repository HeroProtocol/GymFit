const Ajv = require("ajv");
const exerciseDao = require("../../dao/exercise-dao");
const workoutDao = require("../../dao/workout-dao");
const { createSchema } = require("./schemas");

const ajv = new Ajv();
const validate = ajv.compile(createSchema);

function CreateAbl(req, res) {
  const workout = {
    ...req.body,
    title: req.body?.title?.trim(),
    schedule: req.body?.schedule?.trim(),
    difficulty: req.body?.difficulty?.trim(),
    exercises: req.body?.exercises ?? [],
  };

  if (!validate(workout)) {
    return res.status(400).json({
      code: "dtoInIsNotValid",
      message: "dtoIn is not valid",
      validationError: validate.errors,
    });
  }

  const unknownExercise = workout.exercises.find(
    (item) => !exerciseDao.get(item.exerciseId)
  );
  if (unknownExercise) {
    return res.status(400).json({
      code: "exerciseDoesNotExist",
      message: `Exercise with id ${unknownExercise.exerciseId} does not exist`,
    });
  }

  try {
    return res.status(201).json(workoutDao.create(workout));
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "failedToCreateWorkout",
      message: error.message,
    });
  }
}

module.exports = CreateAbl;

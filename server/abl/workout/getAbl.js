const Ajv = require("ajv");
const workoutDao = require("../../dao/workout-dao");
const { idSchema } = require("./schemas");

const ajv = new Ajv();
const validate = ajv.compile(idSchema);

function GetAbl(req, res) {
  if (!validate(req.query)) {
    return res.status(400).json({
      code: "dtoInIsNotValid",
      message: "dtoIn is not valid",
      validationError: validate.errors,
    });
  }

  try {
    const workout = workoutDao.get(req.query.id);
    if (!workout) {
      return res.status(404).json({
        code: "workoutNotFound",
        message: `Workout with id ${req.query.id} not found`,
      });
    }
    return res.json(workout);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "failedToGetWorkout",
      message: error.message,
    });
  }
}

module.exports = GetAbl;

const Ajv = require("ajv");
const workoutDao = require("../../dao/workout-dao");
const { idSchema } = require("./schemas");

const ajv = new Ajv();
const validate = ajv.compile(idSchema);

function DeleteAbl(req, res) {
  if (!validate(req.body)) {
    return res.status(400).json({
      code: "dtoInIsNotValid",
      message: "dtoIn is not valid",
      validationError: validate.errors,
    });
  }

  try {
    const removed = workoutDao.remove(req.body.id);
    if (!removed) {
      return res.status(404).json({
        code: "workoutNotFound",
        message: `Workout with id ${req.body.id} not found`,
      });
    }
    return res.json({});
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "failedToDeleteWorkout",
      message: error.message,
    });
  }
}

module.exports = DeleteAbl;

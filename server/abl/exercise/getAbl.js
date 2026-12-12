const Ajv = require("ajv");
const exerciseDao = require("../../dao/exercise-dao");

const ajv = new Ajv();
const validate = ajv.compile({
  type: "object",
  properties: {
    id: { type: "string", pattern: "^[a-f0-9]{32}$" },
  },
  required: ["id"],
  additionalProperties: false,
});

function GetAbl(req, res) {
  const params = req.query;
  if (!validate(params)) {
    return res.status(400).json({
      code: "dtoInIsNotValid",
      message: "dtoIn is not valid",
      validationError: validate.errors,
    });
  }

  try {
    const exercise = exerciseDao.get(params.id);
    if (!exercise) {
      return res.status(404).json({
        code: "exerciseNotFound",
        message: `Exercise with id ${params.id} not found`,
      });
    }

    return res.json(exercise);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "failedToGetExercise",
      message: error.message,
    });
  }
}

module.exports = GetAbl;

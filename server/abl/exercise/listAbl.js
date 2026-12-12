const exerciseDao = require("../../dao/exercise-dao");

function ListAbl(req, res) {
  try {
    return res.json({ itemList: exerciseDao.list() });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "failedToListExercises",
      message: error.message,
    });
  }
}

module.exports = ListAbl;

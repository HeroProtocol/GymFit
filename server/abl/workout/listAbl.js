const workoutDao = require("../../dao/workout-dao");

function ListAbl(req, res) {
  try {
    return res.json({ itemList: workoutDao.list() });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "failedToListWorkouts",
      message: error.message,
    });
  }
}

module.exports = ListAbl;

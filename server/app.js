const express = require("express");

const exerciseController = require("./controller/exercise");
const workoutController = require("./controller/workout");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("GymFit API");
});

app.use("/exercise", exerciseController);
app.use("/workout", workoutController);

if (require.main === module) {
  const port = process.env.PORT || 8888;
  app.listen(port, () => {
    console.log(`GymFit API listening on port ${port}`);
  });
}

module.exports = app;

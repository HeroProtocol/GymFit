const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const app = require("../app");

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  return {
    status: response.status,
    body: contentType.includes("application/json")
      ? await response.json()
      : await response.text(),
  };
}

function jsonPost(body) {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

test("exercise catalog is readable and has no write routes", async () => {
  const { status, body } = await request("/exercise/list");
  assert.equal(status, 200);
  assert.deepEqual(
    body.itemList.map(({ name }) => name),
    ["Barbell squat", "Romanian deadlift", "Leg press"]
  );
  const fetchedExercise = await request(
    `/exercise/get?id=${body.itemList[0].id}`
  );
  assert.equal(fetchedExercise.status, 200);
  assert.deepEqual(fetchedExercise.body, body.itemList[0]);

  const createResponse = await request("/exercise/create", jsonPost({}));
  assert.equal(createResponse.status, 404);
});

test("sample workouts are stored with valid exercise references", async () => {
  const workouts = await request("/workout/list");
  assert.equal(workouts.status, 200);
  assert.ok(
    workouts.body.itemList.some((workout) => workout.title === "Leg Workout")
  );
  assert.ok(
    workouts.body.itemList.some(
      (workout) => workout.title === "Posterior Chain"
    )
  );
  assert.ok(
    workouts.body.itemList.some(
      (workout) => workout.title === "Lower Body Basics"
    )
  );

  const catalog = await request("/exercise/list");
  const exerciseIds = new Set(catalog.body.itemList.map(({ id }) => id));
  for (const workout of workouts.body.itemList) {
    for (const exercise of workout.exercises) {
      assert.ok(exerciseIds.has(exercise.exerciseId));
    }
  }
});

test("workout CRUD validates catalog references and stores exercise details", async () => {
  const catalog = await request("/exercise/list");
  const squatId = catalog.body.itemList[0].id;
  const workoutInput = {
    title: "Leg Workout",
    schedule: "Monday",
    difficulty: "Hard",
    description: "Leg workout to start out the week",
    exercises: [{ exerciseId: squatId, sets: 4, reps: 8 }],
  };

  const invalidResponse = await request(
    "/workout/create",
    jsonPost({
      ...workoutInput,
      exercises: [
        {
          exerciseId: "00000000000000000000000000000000",
          sets: 4,
          reps: 8,
        },
      ],
    })
  );
  assert.equal(invalidResponse.status, 400);
  assert.equal(invalidResponse.body.code, "exerciseDoesNotExist");

  const created = await request("/workout/create", jsonPost(workoutInput));
  assert.equal(created.status, 201);
  assert.match(created.body.id, /^[a-f0-9]{32}$/);
  assert.deepEqual(created.body.exercises, workoutInput.exercises);

  try {
    const listed = await request("/workout/list");
    assert.ok(listed.body.itemList.some((item) => item.id === created.body.id));

    const emptyUpdate = await request(
      "/workout/update",
      jsonPost({ id: created.body.id })
    );
    assert.equal(emptyUpdate.status, 400);
    assert.equal(emptyUpdate.body.code, "dtoInIsNotValid");

    const updated = await request(
      "/workout/update",
      jsonPost({
        id: created.body.id,
        exercises: [{ exerciseId: squatId, sets: 5, reps: 5 }],
      })
    );
    assert.equal(updated.status, 200);
    assert.equal(updated.body.title, workoutInput.title);
    assert.deepEqual(updated.body.exercises, [
      { exerciseId: squatId, sets: 5, reps: 5 },
    ]);

    const fetched = await request(`/workout/get?id=${created.body.id}`);
    assert.equal(fetched.status, 200);
    assert.deepEqual(fetched.body.exercises, updated.body.exercises);

    const deleted = await request(
      "/workout/delete",
      jsonPost({ id: created.body.id })
    );
    assert.equal(deleted.status, 200);

    const missing = await request(`/workout/get?id=${created.body.id}`);
    assert.equal(missing.status, 404);
  } finally {
    await request("/workout/delete", jsonPost({ id: created.body.id }));
  }
});

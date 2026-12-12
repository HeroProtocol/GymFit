const exerciseEntrySchema = {
  type: "object",
  properties: {
    exerciseId: { type: "string", pattern: "^[a-f0-9]{32}$" },
    sets: { type: "integer", minimum: 1 },
    reps: { type: "integer", minimum: 1 },
  },
  required: ["exerciseId", "sets", "reps"],
  additionalProperties: false,
};

const idValueSchema = {
  type: "string",
  pattern: "^[a-f0-9]{32}$",
};

const workoutProperties = {
  title: { type: "string", minLength: 1 },
  schedule: { type: "string", minLength: 1 },
  difficulty: { type: "string", minLength: 1 },
  description: { type: "string" },
  exercises: {
    type: "array",
    items: exerciseEntrySchema,
  },
};

const createSchema = {
  type: "object",
  properties: workoutProperties,
  required: ["title", "schedule", "difficulty", "description"],
  additionalProperties: false,
};

const updateSchema = {
  type: "object",
  properties: {
    id: idValueSchema,
    ...workoutProperties,
  },
  required: ["id"],
  minProperties: 2,
  additionalProperties: false,
};

const idSchema = {
  type: "object",
  properties: {
    id: idValueSchema,
  },
  required: ["id"],
  additionalProperties: false,
};

module.exports = {
  createSchema,
  updateSchema,
  idSchema,
};

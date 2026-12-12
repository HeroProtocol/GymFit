const express = require("express");
const router = express.Router();

const GetAbl = require("../abl/workout/getAbl");
const ListAbl = require("../abl/workout/listAbl");
const CreateAbl = require("../abl/workout/createAbl");
const UpdateAbl = require("../abl/workout/updateAbl");
const DeleteAbl = require("../abl/workout/deleteAbl");

router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/create", CreateAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;

const express = require("express");
const router = express.Router();

const GetAbl = require("../abl/exercise/getAbl");
const ListAbl = require("../abl/exercise/listAbl");

router.get("/get", GetAbl);
router.get("/list", ListAbl);

module.exports = router;

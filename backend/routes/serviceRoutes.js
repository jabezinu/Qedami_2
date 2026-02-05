const express = require('express');
const router = express.Router();
const { getServiceLocations } = require('../controllers/serviceController');

router.get('/services/:serviceId/offices', getServiceLocations);

module.exports = router;

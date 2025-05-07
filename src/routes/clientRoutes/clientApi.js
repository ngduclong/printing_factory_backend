const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();
const device = require('@/controllers/clientControllers/device');

router.route('/device').post(catchErrors(device));

module.exports = router;

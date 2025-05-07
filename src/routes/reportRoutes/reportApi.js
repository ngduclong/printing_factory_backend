const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();

const employee = require('@/controllers/reportControllers/employee');
const task = require('@/controllers/reportControllers/task');

router.route('/employee/list/:code').post(catchErrors(employee));
router.route('/task').post(catchErrors(task));

module.exports = router;

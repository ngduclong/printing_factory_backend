const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();

const {
  EmployeePagingedList,
  EmployeeExportList,
} = require('@/controllers/reportControllers/employee');
// const task = require('@/controllers/reportControllers/task');

router.route('/employee/list/:code').post(catchErrors(EmployeePagingedList));
router.route('/employee/exportList/:code').post(catchErrors(EmployeeExportList));
// router.route('/task').post(catchErrors(task));

module.exports = router;

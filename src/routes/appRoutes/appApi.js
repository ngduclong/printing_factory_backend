const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();

const appControllers = require('@/controllers/appControllers');
const { routesList } = require('@/models/utils');

const routerApp = (entity, controller) => {
  router.route(`/${entity}/create/:code`).patch(catchErrors(controller['create']));
  router.route(`/${entity}/update/:code/:id`).patch(catchErrors(controller['update']));
  router.route(`/${entity}/delete/:code`).delete(catchErrors(controller['delete']));
  router.route(`/${entity}/list/:code`).post(catchErrors(controller['list']));
  router.route(`/${entity}/listAll/:code`).post(catchErrors(controller['listAll']));
  router.route(`/${entity}/action/:code`).post(catchErrors(controller['action']));
};

routesList.forEach(({ entity, controllerName }) => {
  const controller = appControllers[controllerName];
  routerApp(entity, controller);
});

module.exports = router;

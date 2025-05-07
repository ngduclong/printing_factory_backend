const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();

const { singleStorageUpload } = require('@/middlewares/uploadMiddleware');
const adminControllers = require('@/controllers/adminControllers');
const { routesAdminList } = require('@/models/utils');

const routerApp = (entity, controller) => {
  router.route(`/${entity}/delete/:code`).delete(catchErrors(controller['delete']));
  router.route(`/${entity}/list/:code`).post(catchErrors(controller['list']));
  router.route(`/${entity}/listAll/:code`).post(catchErrors(controller['listAll']));

  router
    .route(`/${entity}/create/:code`)
    .patch(
      singleStorageUpload({ entity: `${entity}`, fieldName: 'file', fileType: 'file' }),
      catchErrors(controller['create'])
    );

  router
    .route(`/${entity}/update/:code/:id`)
    .patch(
      singleStorageUpload({ entity: `${entity}`, fieldName: 'file', fileType: 'file' }),
      catchErrors(controller['update'])
    );
};

routesAdminList.forEach(({ entity, controllerName }) => {
  const controller = adminControllers[controllerName];
  routerApp(entity, controller);
});

module.exports = router;

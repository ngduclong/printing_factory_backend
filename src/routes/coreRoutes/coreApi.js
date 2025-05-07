const express = require('express');

const { catchErrors } = require('@/handlers/errorHandlers');

const router = express.Router();

const adminController = require('@/controllers/coreControllers/adminController');

const { singleStorageUpload } = require('@/middlewares/uploadMiddleware');

// //_______________________________ Admin management_______________________________

router.route('/me').patch(catchErrors(adminController.myProfile));

router.route('/password-update/:id').patch(catchErrors(adminController.updatePassword));

//_______________________________ Admin Profile _______________________________

router
  .route('/update')
  .patch(
    singleStorageUpload({ entity: 'user', fieldName: 'photo', fileType: 'image' }),
    catchErrors(adminController.updateProfile)
  );

module.exports = router;

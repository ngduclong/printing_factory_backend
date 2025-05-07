const mongoose = require('mongoose');

const updateProfile = async (userModel, req, res) => {
  const User = mongoose.model(userModel);

  const userProfile = req.user;
  let updates = req.body.photo
    ? {
        email: req.body.email,
        name: req.body.name,
        photo: req.body.photo,
      }
    : {
        email: req.body.email,
        name: req.body.name,
      };
  // Find document by id and updates with the required fields
  const result = await User.findOneAndUpdate(
    { _id: userProfile.id, removed: false },
    { $set: updates },
    {
      new: true, // return the new result instead of the old one
    }
  ).exec();

  if (!result) {
    return res.status(404).json({
      success: false,
      result: null,
      message: 'No profile found by this id: ' + userProfile.id,
    });
  }
  return res.status(200).json({
    success: true,
    result: {
      name: result?.name,
      photo: result?.photo,
    },
    message: 'we update this profile by this id: ' + userProfile.id,
  });
};

module.exports = updateProfile;

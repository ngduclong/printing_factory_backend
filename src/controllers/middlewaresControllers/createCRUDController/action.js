const action = async (Model, req, res) => {
  return res.status(200).json({
    success: true,
    result: null,
    message: 'non handle!',
  });
};

module.exports = update;

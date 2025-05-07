const useDate = ({ settings }) => {
  const { fhs_app_date_format } = settings;

  const dateFormat = fhs_app_date_format;

  return {
    dateFormat,
  };
};

module.exports = useDate;

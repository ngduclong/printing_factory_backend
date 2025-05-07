const useAppSettings = () => {
  let settings = {};
  settings['fhs_app_email'] = 'noreply@fahasa.com.vn';
  settings['fhs_base_url'] = 'http://localhost';
  return settings;
};

module.exports = useAppSettings;

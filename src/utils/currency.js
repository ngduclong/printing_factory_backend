const currencyList = ['USD', 'VND'];

exports.checkCurrency = (code) => {
  return currencyList.includes(code.toUpperCase());
};

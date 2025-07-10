const { PriceService } = require('@/services/priceService');

exports.migrate = (result, isFlowEnabledChild = false, isLimit = false) => {
  return PriceService.parse(result, isFlowEnabledChild, false, isLimit);
};

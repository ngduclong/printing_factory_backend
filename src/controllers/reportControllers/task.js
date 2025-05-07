// const mongoose = require('mongoose');
const { Reponses, Texts, Logger } = require('@/helpers');
const { Devices } = require('@/handlers/deviceHandle');

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const api = async (req, res) => {
  let { data, deviceInfo } = req.body;

  let rs = null;

  if (data) {
    try {
      const dataEncoded = Buffer.from(data, 'base64').toString('utf-8');
      Logger.log(`[${deviceInfo?.deviceName}][${deviceInfo?.devEui}][RECEIVE] ${dataEncoded}`);

      rs = await Devices.action(deviceInfo, Texts.parseJson(dataEncoded));
    } catch (error) {
      Logger.error(`[${deviceInfo?.deviceName}][${deviceInfo?.devEui}] ${error}`);
    }

    // Logger.log(`[${deviceInfo?.deviceName}][${deviceInfo?.devEui}][RESULT] ${JSON.stringify(rs)}`);
  }

  return res.status(200).json(Reponses.success(rs));
};

module.exports = api;

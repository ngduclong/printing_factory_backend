const { EmployeeUtils } = require('@/models/utils/employeeUtils');
const { TaskUtils } = require('@/models/utils/taskUtils');

const { Logger } = require('@/helpers');

const axios = require('axios');

exports.Devices = {
  action: async function (deviceInfo, data) {
    if (!data?.a) return null;

    let rs = {
      a: data.a,
      r: 0,
    };

    switch (parseInt(data.a)) {
      case 1: // Login
        const userCode = await EmployeeUtils.getUserCode(data.UID, data.code, data.password);
        if (userCode) {
          rs.userCode = userCode;
          rs.r = 1;
        }

        await this.send(deviceInfo, rs);
        break;
      case 2: // ValidateTask
        if (await TaskUtils.isExistByCode(data.taskCode)) rs.r = 1;

        await this.send(deviceInfo, rs);
        break;
      case 3: // Counting
        if (
          await TaskUtils.countingIncrementTask(
            data.taskCode,
            deviceInfo?.devEui,
            data.userCode,
            data.total,
            false
          )
        )
          rs.r = 1;

        await this.send(deviceInfo, rs);
        break;
      case 4: // Counting - Logout
        if (
          await TaskUtils.countingIncrementTask(
            data.taskCode,
            deviceInfo?.devEui,
            data.userCode,
            data.total,
            true
          )
        )
          rs.r = 1;

        await this.send(deviceInfo, rs);
        break;
    }

    return rs;
  },

  send: async function (deviceInfo, data) {
    try {
      if (!deviceInfo?.devEui) return;

      const base64Data = Buffer.from(JSON.stringify(data)).toString('base64');

      let body = JSON.stringify({
        queueItem: {
          confirmed: false,
          data: base64Data,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          fCntDown: 0,
          fPort: 1,
          id: 'string',
          isEncrypted: true,
          isPending: true,
        },
      });

      // console.log(`[body][${deviceInfo?.devEui}] ${JSON.stringify(body) || body}`);

      let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: `${process.env.CHIRPSTACK_HOST}/api/devices/${deviceInfo?.devEui}/queue`,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.CHIRPSTACK_API_KEY}`,
        },
        data: body,
      };

      await axios
        .request(config)
        .then((response) => {
          Logger.log(
            `[${deviceInfo?.deviceName}][${deviceInfo?.devEui}][SENT] ${
              JSON.stringify(data) || data
            } response: ${JSON.stringify(response.data)}`
          );
        })
        .catch((error) => {
          Logger.error(
            `[${deviceInfo?.deviceName}][${deviceInfo?.devEui}][SEND] ${
              JSON.stringify(data) || data
            } error: ${error}`
          );
        });
    } catch (error) {}
  },
};

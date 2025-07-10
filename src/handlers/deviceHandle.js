const { EmployeeService } = require('@/services/employeeService');
const { TaskService } = require('@/services/taskService');
const { PriceService } = require('@/services/priceService');

const { Logger, Texts } = require('@/helpers');

const axios = require('axios');

exports.Devices = {
  action: async function (deviceInfo, data) {
    if (!data?.a) return null;

    let rs = {
      a: data.a,
      r: 0,
    };
    let item = null;

    switch (parseInt(data.a)) {
      case 1: // Login
        const userCode = await EmployeeService.getUserCode(data.UID, data.code, data.password);
        if (userCode) {
          rs.userCode = userCode;
          rs.r = 1;
        }

        await this.send(deviceInfo, rs);
        break;
      case 2: // ValidateTask
        item = await TaskService.getItemCanRunningByCode(data.taskCode);
        if (item) {
          rs.n = '';
          rs.r = 1;

          if (item?.productName) {
            rs.n = Texts.ellipsis(Texts.normalize(item.productName, false), 20);
          }
        }

        await this.send(deviceInfo, rs);
        break;
      case 3: // Counting
        if (
          await TaskService.countingIncrementTask(
            data.taskCode,
            deviceInfo?.devEui,
            data.userCode,
            data.priceCode,
            data.total,
            false
          )
        )
          rs.r = 1;

        await this.send(deviceInfo, rs);
        break;
      case 4: // Counting - Logout
        if (
          await TaskService.countingIncrementTask(
            data.taskCode,
            deviceInfo?.devEui,
            data.userCode,
            data.priceCode,
            data.total,
            true
          )
        )
          rs.r = 1;

        await this.send(deviceInfo, rs);
        break;
      case 5: // Validate Price
        item = await PriceService.getItemCanRunningByCode(data.priceCode);
        if (item) {
          rs.n = '';
          rs.r = 1;

          if (item?.code) {
            rs.n = Texts.ellipsis(Texts.normalize(item.name, false), 20);
          }
        }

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
            `[SENT][${deviceInfo?.deviceName}][${deviceInfo?.devEui}] ${
              JSON.stringify(data) || data
            } response: ${JSON.stringify(response.data)}`
          );
        })
        .catch((error) => {
          Logger.error(
            `[SENT][${deviceInfo?.deviceName}][${deviceInfo?.devEui}] ${
              JSON.stringify(data) || data
            } error: ${error}`
          );
        });
    } catch (error) {}
  },
};

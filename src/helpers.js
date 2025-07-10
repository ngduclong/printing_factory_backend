/*
  This is a file of data and helper functions that we can expose and use in our templating function
*/

// FS is a built in module to node that let's us read files from the system we're running on
const fs = require('fs');
const currency = require('currency.js');

// moment.js is a handy library for displaying dates. We need this in our templates to display things like "Posted 5 minutes ago"
exports.moment = require('moment');

// Making a static map is really long - this is a handy helper function to make one

// inserting an SVG
exports.icon = (name) => {
  try {
    return fs.readFileSync(`./public/images/icons/${name}.svg`);
  } catch (error) {
    return null;
  }
};

exports.image = (name) => fs.readFileSync(`./public/images/photos/${name}.jpg`);

// Some details about the site
exports.siteName = `Express.js / MongoBD / Rest Api`;

exports.timeRange = (start, end, format, interval) => {
  if (format == undefined) {
    format = 'HH:mm';
  }

  if (interval == undefined) {
    interval = 60;
  }
  interval = interval > 0 ? interval : 60;

  const range = [];
  while (moment(start).isBefore(moment(end))) {
    range.push(moment(start).format(format));
    start = moment(start).add(interval, 'minutes');
  }
  return range;
};

exports.calculate = {
  add: (firstValue, secondValue) => {
    return currency(firstValue).add(secondValue).value;
  },
  sub: (firstValue, secondValue) => {
    return currency(firstValue).subtract(secondValue).value;
  },
  multiply: (firstValue, secondValue) => {
    return currency(firstValue).multiply(secondValue).value;
  },
  divide: (firstValue, secondValue) => {
    return currency(firstValue).divide(secondValue).value;
  },
};

exports.Validates = {
  isEmail: function (data) {
    const regex =
      /^([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/;
    return regex.test(data);
  },

  isTaskCode: function (data) {
    const regex = /^\d{4}\/\d{2}$/;
    return regex.test(data);
  },
};

exports.Reponses = {
  success: function (data) {
    return {
      success: true,
      result: data,
      message: 'Successfully',
    };
  },

  success: function (data, pagination) {
    return {
      success: true,
      result: data,
      pagination,
      message: 'Successfully',
    };
  },

  warning: function (msg) {
    return {
      success: true,
      result: null,
      message: msg,
    };
  },

  error: function (msg) {
    return {
      success: false,
      result: null,
      message: msg,
    };
  },
};

exports.Texts = {
  mapVnText: (string = {
    à: 'a',
    á: 'a',
    ả: 'a',
    ã: 'a',
    ạ: 'a',
    ằ: 'a',
    ắ: 'a',
    ẳ: 'a',
    ẵ: 'a',
    ặ: 'a',
    ầ: 'a',
    ấ: 'a',
    ẩ: 'a',
    ẫ: 'a',
    ậ: 'a',
    è: 'e',
    é: 'e',
    ẻ: 'e',
    ẽ: 'e',
    ẹ: 'e',
    ề: 'e',
    ế: 'e',
    ể: 'e',
    ễ: 'e',
    ệ: 'e',
    ì: 'i',
    í: 'i',
    ỉ: 'i',
    ĩ: 'i',
    ị: 'i',
    ò: 'o',
    ó: 'o',
    ỏ: 'o',
    õ: 'o',
    ọ: 'o',
    ồ: 'o',
    ố: 'o',
    ổ: 'o',
    ỗ: 'o',
    ộ: 'o',
    ờ: 'o',
    ớ: 'o',
    ở: 'o',
    ỡ: 'o',
    ợ: 'o',
    ù: 'u',
    ú: 'u',
    ủ: 'u',
    ũ: 'u',
    ụ: 'u',
    ừ: 'u',
    ứ: 'u',
    ử: 'u',
    ữ: 'u',
    ự: 'u',
    ỳ: 'y',
    ý: 'y',
    ỷ: 'y',
    ỹ: 'y',
    ỵ: 'y',
    đ: 'd',
    ô: 'o',
    â: 'a',
    ă: 'a',
    ư: 'u',
    ê: 'e',
    ơ: 'o',
    À: 'A',
    Á: 'A',
    Ả: 'A',
    Ã: 'A',
    Ạ: 'A',
    Ằ: 'A',
    Ắ: 'A',
    Ẳ: 'A',
    Ẵ: 'A',
    Ặ: 'A',
    Ầ: 'A',
    Ấ: 'A',
    Ẩ: 'A',
    Ẫ: 'A',
    Ậ: 'A',
    È: 'E',
    É: 'E',
    Ẻ: 'E',
    Ẽ: 'E',
    Ẹ: 'E',
    Ề: 'E',
    Ế: 'E',
    Ể: 'E',
    Ễ: 'E',
    Ệ: 'E',
    Ì: 'I',
    Í: 'I',
    Ỉ: 'I',
    Ĩ: 'I',
    Ị: 'I',
    Ò: 'O',
    Ó: 'O',
    Ỏ: 'O',
    Õ: 'O',
    Ọ: 'O',
    Ồ: 'O',
    Ố: 'O',
    Ổ: 'O',
    Ỗ: 'O',
    Ộ: 'O',
    Ờ: 'O',
    Ớ: 'O',
    Ở: 'O',
    Ỡ: 'O',
    Ợ: 'O',
    Ù: 'U',
    Ú: 'U',
    Ủ: 'U',
    Ũ: 'U',
    Ụ: 'U',
    Ừ: 'U',
    Ứ: 'U',
    Ử: 'U',
    Ữ: 'U',
    Ự: 'U',
    Ỳ: 'Y',
    Ý: 'Y',
    Ỷ: 'Y',
    Ỹ: 'Y',
    Ỵ: 'Y',
    Đ: 'D',
    Ô: 'O',
    Â: 'A',
    Ă: 'A',
    Ư: 'U',
    Ê: 'E',
    Ơ: 'O',
    0: '0',
    1: '1',
    2: '2',
    3: '3',
    4: '4',
    5: '5',
    6: '6',
    7: '7',
    8: '8',
    9: '9',
  }),

  parser(str) {
    rs = '';
    try {
      str = str.trim();
    } catch (ex) {}

    return str;
  },

  parsePassword(str) {
    if (typeof str != 'string') return Math.random().toString(36).substr(2, 12);

    if (!str.trim()) return Math.random().toString(36).substr(2, 12);

    return str;
  },

  parseCode: function (value = '') {
    return value
      .toUpperCase()
      .trim()
      .split('')
      .map((char) => this.mapVnText[char] ?? char)
      .join('')
      .replace(/[^A-Z0-9]/g, ' ')
      .trim()
      .replace(/\s+/g, '_');
  },

  parseBSCode: function (value = '') {
    return value
      .trim()
      .split('')
      .map((char) => this.mapVnText[char] ?? char)
      .join('')
      .replace(/[^A-Za-z0-9]/g, ' ')
      .trim()
      .replace(/\s+/g, '_');
  },

  parseJson: function (value, toStringAll) {
    try {
      if (value) {
        let valueParsed = value
          .replace(/=/g, ':')
          .replace(/[{ }]/g, '')
          .replace(/\n/g, ', ')
          .replace(/(\w+):/g, '"$1":')
          .replace(/:([^",\n\r]+)/g, ':"$1"');

        let jsonObj = JSON.parse(`{${valueParsed}}`);

        if (!toStringAll) {
          for (const key in jsonObj) {
            if (jsonObj[key].toLowerCase() == 'true') {
              jsonObj[key] = true;
            } else if (jsonObj[key].toLowerCase() == 'false') {
              jsonObj[key] = false;
            } else if (!isNaN(parseInt(jsonObj[key]))) {
              let nums = jsonObj[key].split('.');
              if (nums.length == 2) {
                jsonObj[key] = parseFloat(jsonObj[key]);
              } else if (nums.length == 1) {
                jsonObj[key] = parseInt(jsonObj[key]);
              }
            }
          }
        }

        return jsonObj;
      }
    } catch (ex) {
      try {
        return JSON.parse(value);
      } catch (err) {}
    }

    return {};
  },

  parseJson: function (value) {
    try {
      return JSON.parse(value);
    } catch (err) {}
    return {};
  },

  normalizePassword: function (value = '') {
    return value
      .trim()
      .split('')
      .map((char) => this.mapVnText[char] ?? char)
      .join('')
      .replace(/\s+/g, '');
  },

  normalize: function (value = '', isLowerCase = true) {
    if (isLowerCase) {
      value = value.toLowerCase();
    }
    return value
      .trim()
      .split('')
      .map((char) => this.mapVnText[char] ?? char)
      .join('')
      .replace(/[^a-zA-Z0-9]/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  },

  normalizes: function (values = []) {
    return values
      .filter((value) => value) // Filter out falsy values
      .map((value) =>
        value
          .toLowerCase()
          .trim()
          .split('')
          .map((char) => this.mapVnText[char] ?? char)
          .join('')
          .replace(/[^a-z0-9]/g, ' ')
      )
      .join(' ')
      .trim()
      .replace(/\s+/g, ' '); // Join all normalized values with a space
  },

  join: function (values = []) {
    return values.join(' ');
  },

  isNumber: function (value = '') {
    return !isNaN(parseFloat(value)) && isFinite(value);
  },

  parseInt: function (value, defaultValue = 0) {
    if (typeof value == 'number') return value;

    if (typeof value == 'string' && value.trim()) {
      return parseInt(value.trim().replace(/[^0-9]/g, ''));
    }
    if (typeof value == 'object') {
      if (value instanceof Date) return value.getTime();
      if (Array.isArray(value)) return value.length;
    }
    if (typeof value == 'boolean') return value ? 1 : 0;

    return defaultValue;
  },

  parseFloat: function (value, defaultValue = 0) {
    if (typeof value == 'number') return value;

    if (typeof value == 'string' && value.trim()) {
      return parseFloat(value.trim().replace(/[^0-9]/g, ''));
    }
    if (typeof value == 'object') {
      if (value instanceof Date) return value.getTime();
      if (Array.isArray(value)) return value.length;
    }
    if (typeof value == 'boolean') return value ? 1 : 0;

    return defaultValue;
  },

  parseOnlyNumber: function (value = '') {
    return value.trim().replace(/[^0-9]/g, '');
  },

  ellipsis: function (str, maxLength) {
    if (str.length > maxLength) {
      return str.substring(0, maxLength - 3) + '...';
    }
    return str;
  },
};

exports.Networks = {
  isOnline(online) {
    let rs = false;
    if (!online) {
      return rs;
    }
    const onlineTime = new Date(new Date().getTime() - process.env.ONLINE_SECOND * 1000);

    if (online > onlineTime) {
      rs = true;
    }
    return rs;
  },

  onlineDate() {
    return new Date(new Date().getTime() - process.env.ONLINE_SECOND * 1000);
  },
};

const Dates = {
  parse(date, isFirstDay = false, isEndDay = false) {
    if (!date) {
      return null;
    }

    date = this.ensureDate(date);

    if (isFirstDay) {
      date.setHours(0, 0, 0, 0);
    } else if (isEndDay) {
      date.setHours(23, 59, 59, 999);
    }

    return date;
  },

  format(date, showTime) {
    if (!date) {
      return '';
    }

    date = this.ensureDate(date);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return showTime ? `${day}/${month}/${year} ${hours}:${minutes}` : `${day}/${month}/${year}`;
  },

  ensureDate(date) {
    if (!(date instanceof Date)) {
      // Attempt to parse date if it's not already a Date object
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        // Handle invalid date here, if necessary
        throw new Error('Invalid date');
      }
      return parsedDate;
    }
    return date;
  },

  toString(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${second}`;
  },
};
exports.Dates = Dates;

exports.Files = {
  remove(filePath) {
    if (!filePath) return;

    if (filePath.startsWith('/api/')) filePath = filePath.replace('/api/', 'src/');

    if (fs.existsSync(filePath))
      fs.unlink(filePath, (err) => {
        if (err) console.error(`Error deleting file ${filePath}:`, err);
        else console.log(`Deleted file: ${filePath}`);
      });
  },
};

exports.Excels = {
  replacePlaceholder: (value, placeholder, replacement) => {
    if (!value || typeof value == 'undefined') return value;

    if (typeof value === 'string')
      if (value.includes(placeholder)) return value.replace(placeholder, replacement);

    if (typeof value === 'object')
      if (value.richText && value.richText?.length)
        value.richText.forEach((item) => {
          if (typeof item.text === 'string')
            if (item.text.includes(placeholder))
              item.text = item.text.replace(placeholder, replacement);
        });

    return value;
  },
};

exports.Logger = {
  log: function (message) {
    console.log(`[${Dates.toString(new Date())}] ${message}`);
  },

  error: function (message) {
    console.error(`[${Dates.toString(new Date())}] ERROR: ${message}`);
  },
};

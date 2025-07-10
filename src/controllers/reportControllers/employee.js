const { ReportEmployeeService } = require('@/services/reports/reportEmployeeService');

const ExcelJS = require('exceljs');
const path = require('path');

const { Reponses, Dates, Excels } = require('@/helpers');
const { VALUE_TYPE } = require('@/constants');

const EmployeePagingedList = async (req, res) => {
  let { page, limit, items, sortBy = 'startDate', sortValue = 1, filter, q, fields } = req.body;

  const aggregationResult = await ReportEmployeeService.getPaginatedList(
    page,
    limit,
    items,
    sortBy,
    sortValue,
    filter,
    q,
    fields
  );

  const result = aggregationResult[0].result;
  const count = aggregationResult[0].count[0]?.totalCount ?? 0;

  // Calculating total pages
  const pages = Math.ceil(count / limit);
  const pagination = { page, pages, count };

  return res.status(200).json(
    Reponses.success(
      result.map((x) => ReportEmployeeService.parse(x)),
      pagination
    )
  );
};

const EmployeeExportList = async (req, res) => {
  let { page, limit, items, sortBy = 'startDate', sortValue = 1, filter, q, fields } = req.body;

  const aggregationResult = await ReportEmployeeService.getPaginatedList(
    page,
    limit,
    items,
    sortBy,
    sortValue,
    filter,
    q,
    fields
  );

  const result = aggregationResult[0].result;

  const workerDate = filter?.find((x) => x.id === 'workerDate');
  const startDate = workerDate.value[0] || null;
  const endDate = workerDate.value[1] || null;
  const department = req.user.department || '';
  const fullName = req.user.name || '';

  // 2. Load template
  const templatePath = path.join(__dirname, '../../templates/report_employee.xlsx');
  const workbook = new ExcelJS.Workbook();

  await workbook.xlsx.readFile(templatePath);
  const worksheet = workbook.getWorksheet(1);
  const startRow = 10;
  const HeadersType = [
    {
      id: '[StartDate]',
      value: Dates.format(startDate, false),
    },
    {
      id: '[EndDate]',
      value: Dates.format(endDate, false),
    },
    {
      id: '[Department]',
      value: department,
    },
    {
      id: '[FullName]',
      value: fullName,
    },
    {
      id: '[ExportDatetime]',
      value: Dates.format(new Date(), true),
    },
  ];

  const columnsType = [
    {
      id: 'STT',
      type: VALUE_TYPE.Number,
    },
    {
      id: 'workerDate',
      type: VALUE_TYPE.DateTime,
    },
    {
      id: 'employeeName',
      type: VALUE_TYPE.String,
    },
    {
      id: 'employeeCode',
      type: VALUE_TYPE.String,
    },
    {
      id: 'departmentName',
      type: VALUE_TYPE.String,
    },
    {
      id: 'taskName',
      type: VALUE_TYPE.String,
    },
    {
      id: 'taskProductName',
      type: VALUE_TYPE.String,
    },
    // {
    //   id: 'taskDocDate',
    //   type: VALUE_TYPE.Date,
    // },
    {
      id: 'priceName',
      type: VALUE_TYPE.String,
    },
    {
      id: 'workerTotal',
      type: VALUE_TYPE.Number,
    },
    {
      id: 'deviceName',
      type: VALUE_TYPE.String,
    },
    {
      id: 'CNTime',
      type: VALUE_TYPE.String,
    },
    {
      id: 'workTime',
      type: VALUE_TYPE.String,
    },
    {
      id: 'overtimeRate',
      type: VALUE_TYPE.String,
    },
  ];

  // replace HEADER
  for (let row = 1; row <= startRow; row++) {
    let cell = worksheet.getRow(row).getCell(1);
    let value = cell.value;
    if (value && typeof value === 'undefined') continue;

    for (let i = 0; i < HeadersType.length; i++) {
      const headerType = HeadersType[i];
      value = Excels.replacePlaceholder(value, headerType.id, headerType.value);

      if (JSON.stringify(cell.value) != JSON.stringify(value)) cell.value = value;
    }
  }

  const columnStyles = [];
  for (let col = 0; col < Object.keys(columnsType).length; col++) {
    const templateCell = worksheet.getRow(startRow).getCell(col + 1);
    columnStyles[col] = templateCell.style;
  }

  // Add new data
  result.forEach((item, index) => {
    const row = worksheet.getRow(startRow + index);

    for (let col = 0; col < Object.keys(columnsType).length; col++) {
      let cell = row.getCell(col + 1);
      const columnType = columnsType[col];

      if (columnType.id == 'STT') cell.value = index + 1;
      else
        switch (columnType.type) {
          case VALUE_TYPE.DateTime:
            cell.value = Dates.format(item[columnType.id], true);
            break;
          case VALUE_TYPE.Date:
            cell.value = Dates.format(item[columnType.id], false);
            break;
          default:
            cell.value = item[columnType.id];
        }

      cell.style = { ...columnStyles[col] };
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
  );
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=bao_cao_nang_suat_nhan_vien_${new Date().getTime()}.xlsx`
  );
  res.send(buffer);
};

module.exports = { EmployeePagingedList, EmployeeExportList };

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export const generateSaleExcel = async (
  data,
  reportRangeString,
  filenamePrefix,
  totalAmount
) => {
  if (!data || data.length === 0) {
    console.warn("No hay datos para generar el Excel de ventas.");
    return;
  }

  const worksheetData = [...data];
  const nombreColumnaMonto = "Total";

  if (worksheetData.length > 0) {
    const totalRow = {};
    const columnKeys = Object.keys(worksheetData[0]);
    columnKeys.forEach((key) => {
      totalRow[key] = "";
    });

    const montoColumnIndex = columnKeys.indexOf(nombreColumnaMonto);
    let labelTotalKey = "";
    const descripcionKey = "Descripción";
    const estadoKey = "Estado";

    if (
      columnKeys.includes(descripcionKey) &&
      columnKeys.indexOf(descripcionKey) < montoColumnIndex
    ) {
      labelTotalKey = descripcionKey;
    } else if (
      columnKeys.includes(estadoKey) &&
      columnKeys.indexOf(estadoKey) < montoColumnIndex
    ) {
      labelTotalKey = estadoKey;
    } else if (montoColumnIndex > 0) {
      labelTotalKey = columnKeys[montoColumnIndex - 1];
    } else if (columnKeys.length > 1) {
      labelTotalKey = columnKeys[Math.max(0, columnKeys.length - 2)];
    }

    if (
      labelTotalKey &&
      Object.prototype.hasOwnProperty.call(totalRow, labelTotalKey)
    ) {
      totalRow[labelTotalKey] = "TOTAL GENERAL:";
    }
    if (Object.prototype.hasOwnProperty.call(totalRow, nombreColumnaMonto)) {
      totalRow[nombreColumnaMonto] = totalAmount;
    } else {
      totalRow[nombreColumnaMonto] = totalAmount;
      if (labelTotalKey === nombreColumnaMonto && columnKeys.length > 0) {
        totalRow[columnKeys[columnKeys.length - 1]] = "TOTAL GENERAL:";
      }
    }
    worksheetData.push(totalRow);
  }

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const columnKeys = Object.keys(worksheetData[0] || {});
  const wscols = columnKeys.map((key) => {
    let maxLength = String(key).length;
    worksheetData.forEach((row) => {
      const value = String(
        row[key] === null || row[key] === undefined ? "" : row[key]
      );
      if (value.length > maxLength) maxLength = value.length;
    });
    if (key === "Productos")
      return { wch: Math.min(Math.max(maxLength, 30), 70) };
    if (key === "Descripción")
      return { wch: Math.min(Math.max(maxLength, 25), 60) };
    if (key === "Pago") return { wch: Math.min(Math.max(maxLength, 20), 50) };
    return { wch: Math.min(Math.max(maxLength, 10), 45) };
  });
  worksheet["!cols"] = wscols;

  const montoColIdx = columnKeys.indexOf(nombreColumnaMonto);
  if (montoColIdx !== -1) {
    const montoColumnLetter = XLSX.utils.encode_col(montoColIdx);
    for (let i = 2; i <= worksheetData.length + 1; i++) {
      const cellAddress = `${montoColumnLetter}${i}`;
      if (
        worksheet[cellAddress] &&
        typeof worksheet[cellAddress].v === "number"
      ) {
        worksheet[cellAddress].z = "$#,##0.00";
      }
    }
  }

  const workbook = XLSX.utils.book_new();
  const sheetName = `Ventas ${reportRangeString.replace(/[/\s-]/g, "_")}`.slice(
    0,
    30
  );
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
  });
  saveAs(blob, `${filenamePrefix}.xlsx`);
};

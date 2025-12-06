import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export const generateExpenseExcel = async (
  data,
  reportRangeString,
  filenamePrefix,
  totalAmount
) => {
  if (!data || data.length === 0) {
    console.warn("No hay datos para generar el Excel.");
    return;
  }

  const worksheetData = data.map((item) => ({
    Fecha: item.Fecha,
    Hora: item.Hora,
    Nombre: item.Nombre,
    Detalle: item.Detalle,
    Monto: item.Monto,
  }));

  if (worksheetData.length > 0) {
    const totalRow = {};
    Object.keys(worksheetData[0]).forEach((key, index, arr) => {
      if (key === "Monto") {
        totalRow[key] = totalAmount;
      } else if (index === arr.length - 2) {
        totalRow[key] = "TOTAL:";
      } else {
        totalRow[key] = "";
      }
    });
    worksheetData.push(totalRow);
  }

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);

  const columnKeys = Object.keys(worksheetData[0] || {});
  const wscols = columnKeys.map((key) => {
    let maxLength = key.length;
    worksheetData.forEach((row) => {
      const value = String(row[key] || "");
      if (value.length > maxLength) {
        maxLength = value.length;
      }
    });
    return { wch: Math.min(Math.max(maxLength, 10), 40) };
  });
  worksheet["!cols"] = wscols;

  const montoColumnLetter = XLSX.utils.encode_col(columnKeys.indexOf("Monto"));
  if (montoColumnLetter) {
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
  const sheetName = `Gastos ${reportRangeString.replace(/[/\s-]/g, "_")}`.slice(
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

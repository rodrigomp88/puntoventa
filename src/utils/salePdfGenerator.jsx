import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateSalePdf = async (
  data,
  reportRangeString,
  filename,
  totalAmount
) => {
  if (!data || data.length === 0) {
    console.warn("No hay datos para generar el PDF de ventas.");
    return;
  }

  const orientation = "portrait";

  const doc = new jsPDF({ orientation, unit: "pt", format: "a4" });
  const logoUrl = "/logo.png";
  const logoWidth = 60;
  let actualLogoHeight = 0;
  const margin = 35;
  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = margin;

  if (logoUrl) {
    try {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      await new Promise((resolve) => {
        img.onload = () => {
          const aspectRatio = img.width / img.height;
          actualLogoHeight = logoWidth / aspectRatio;
          const imageFormat = logoUrl
            .substring(logoUrl.lastIndexOf(".") + 1)
            .toUpperCase();
          try {
            doc.addImage(
              img,
              imageFormat === "JPG" ? "JPEG" : imageFormat,
              margin,
              currentY,
              logoWidth,
              actualLogoHeight
            );
          } catch (e) {
            console.error("Error al añadir imagen al PDF:", e);
          }
          resolve();
        };
        img.onerror = () => {
          actualLogoHeight = 0;
          resolve();
        };
        img.src = logoUrl;
      });
    } catch {
      actualLogoHeight = 0;
    }
  }

  const reportTitle = "Reporte de Ventas";
  const companyName = "Sabinnabis Grow shop";
  let headerTextY =
    currentY + (actualLogoHeight > 0 ? actualLogoHeight / 4 : 10);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(reportTitle, pageWidth - margin, headerTextY, {
    align: "right",
  });
  headerTextY += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(40);
  doc.text(companyName, pageWidth - margin, headerTextY, {
    align: "right",
  });
  headerTextY += 12;

  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(`Periodo: ${reportRangeString}`, pageWidth - margin, headerTextY, {
    align: "right",
  });

  currentY = Math.max(
    currentY + (actualLogoHeight > 0 ? actualLogoHeight : 0) + 10,
    headerTextY + 20
  );

  const tableStartYPosition = currentY;
  const headers = [Object.keys(data[0] || {})];
  const nombreColumnaMonto = "Total";

  const body = data.map((row) =>
    headers[0].map((headerKey) => {
      const value = row[headerKey];
      if (headerKey === nombreColumnaMonto && typeof value === "number") {
        return value.toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
        });
      }
      return value !== null && value !== undefined ? String(value) : "";
    })
  );

  if (headers[0].length > 0) {
    const totalRowConfig = new Array(headers[0].length).fill("");
    const montoColumnIndex = headers[0].indexOf(nombreColumnaMonto);
    let labelTotalColumnIndex = -1;

    const preferredLabelColumns = ["Estado", "Pago", "Productos"];
    for (const colName of preferredLabelColumns) {
      const colIndex = headers[0].indexOf(colName);
      if (colIndex !== -1 && colIndex < montoColumnIndex) {
        labelTotalColumnIndex = colIndex;
        break;
      }
    }
    if (labelTotalColumnIndex === -1) {
      if (montoColumnIndex > 0) {
        labelTotalColumnIndex = montoColumnIndex - 1;
      } else if (headers[0].length > 1) {
        labelTotalColumnIndex = Math.max(0, headers[0].length - 2);
      }
    }

    if (
      labelTotalColumnIndex !== -1 &&
      labelTotalColumnIndex < headers[0].length
    ) {
      totalRowConfig[labelTotalColumnIndex] = {
        content: "TOTAL GRAL:",
        styles: { fontStyle: "bold", halign: "right" },
      };
    }
    if (montoColumnIndex !== -1) {
      totalRowConfig[montoColumnIndex] = {
        content: totalAmount.toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
        }),
        styles: { fontStyle: "bold", halign: "right" },
      };
    }
    body.push(totalRowConfig);
  }

  const columnStylesConfig = {};
  headers[0].forEach((header, index) => {
    if (header === "Nº Orden")
      columnStylesConfig[index] = {
        cellWidth: 50,
        halign: "center",
        fontSize: 7,
      };
    else if (header === "Fecha")
      columnStylesConfig[index] = {
        cellWidth: 50,
        halign: "center",
        fontSize: 7,
      };
    else if (header === "Hora")
      columnStylesConfig[index] = {
        cellWidth: 35,
        halign: "center",
        fontSize: 7,
      };
    else if (header === "Productos")
      columnStylesConfig[index] = { cellWidth: "auto", fontSize: 6 };
    else if (header === "Pago")
      columnStylesConfig[index] = {
        cellWidth: "wrap",
        minCellWidth: 65,
        fontSize: 7,
      };
    else if (header === "Estado")
      columnStylesConfig[index] = {
        halign: "center",
        cellWidth: 55,
        fontSize: 7,
      };
    else if (header === nombreColumnaMonto)
      columnStylesConfig[index] = { halign: "right", fontSize: 7 };
    else {
      columnStylesConfig[index] = { fontSize: 7 };
    }
  });

  const autoTableFunction =
    typeof doc.autoTable === "function" ? doc.autoTable.bind(doc) : autoTable;

  if (typeof autoTableFunction !== "function") {
    console.error("autoTableFunction no es una función.");
    return;
  }

  autoTableFunction(doc, {
    head: headers,
    body: body,
    startY: tableStartYPosition,
    theme: "grid",
    headStyles: {
      fillColor: [30, 130, 76],
      textColor: 255,
      fontStyle: "bold",
      halign: "center",
      fontSize: 7,
      cellPadding: 3,
    },
    bodyStyles: {
      cellPadding: 2,
    },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    columnStyles: columnStylesConfig,
    margin: { top: margin, right: margin, bottom: 30, left: margin },
    tableWidth: "auto",
    didParseCell: function (data) {
      if (
        data.section === "body" &&
        columnStylesConfig[data.column.index]?.fontSize
      ) {
        data.cell.styles.fontSize =
          columnStylesConfig[data.column.index].fontSize;
      } else if (data.section === "body") {
        data.cell.styles.fontSize = 7;
      }
    },
  });

  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150);

    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth - margin,
      doc.internal.pageSize.getHeight() - 15,
      { align: "right" }
    );
  }

  doc.save(`${filename}.pdf`);
};

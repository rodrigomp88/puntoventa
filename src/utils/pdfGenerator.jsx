import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateExpensePdf = async (
  data,
  reportRangeString,
  filename,
  totalAmount
) => {
  if (!data || data.length === 0) {
    console.warn("No hay datos para generar el PDF de gastos.");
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

  const reportTitle = "Reporte de Gastos";
  const companyName = "Sabinnabis Grow shop";
  let headerTextY =
    currentY + (actualLogoHeight > 0 ? actualLogoHeight / 4 : 10);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(reportTitle, pageWidth - margin, headerTextY, { align: "right" });
  headerTextY += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(40);
  doc.text(companyName, pageWidth - margin, headerTextY, { align: "right" });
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
  const nombreColumnaMonto = "Monto";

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
    let labelTotalColumnIndex = headers[0].indexOf("Detalle");

    if (labelTotalColumnIndex === -1 && montoColumnIndex > 0) {
      labelTotalColumnIndex = montoColumnIndex - 1;
    } else if (labelTotalColumnIndex === -1 && headers[0].length > 1) {
      labelTotalColumnIndex = Math.max(0, headers[0].length - 2);
    }

    if (labelTotalColumnIndex !== -1) {
      totalRowConfig[labelTotalColumnIndex] = {
        content: "TOTAL GASTOS:",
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
    if (header === "Fecha")
      columnStylesConfig[index] = { cellWidth: 55, halign: "center" };
    else if (header === "Hora")
      columnStylesConfig[index] = { cellWidth: 45, halign: "center" };
    else if (header === "Nombre")
      columnStylesConfig[index] = { cellWidth: "auto" };
    else if (header === "Detalle")
      columnStylesConfig[index] = { cellWidth: "auto" };
    else if (header === nombreColumnaMonto)
      columnStylesConfig[index] = { cellWidth: 80, halign: "right" };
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
      fillColor: [205, 92, 92], // Rojo Indio
      textColor: 255,
      fontStyle: "bold",
      halign: "center",
      fontSize: 9,
      cellPadding: 4,
    },
    bodyStyles: {
      cellPadding: 3,
      fontSize: 8,
    },
    alternateRowStyles: { fillColor: [255, 240, 240] },
    columnStyles: columnStylesConfig,
    margin: { top: margin, right: margin, bottom: 30, left: margin },
    tableWidth: "auto",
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

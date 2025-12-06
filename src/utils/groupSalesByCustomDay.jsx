export const groupSalesByCustomDay = (sales) => {
  const grouped = {};

  sales.forEach((sale) => {
    if (!sale || !sale.date) {
      console.warn("Venta sin fecha o inválida:", sale);
      return;
    }
    const itemDate = new Date(sale.date);
    if (isNaN(itemDate.getTime())) {
      console.warn(
        "Venta con fecha inválida después de new Date():",
        sale,
        sale.date
      );
      return;
    }
    const itemHours = itemDate.getHours();

    let groupDate = new Date(itemDate);
    if (itemHours < 3) {
      groupDate.setDate(groupDate.getDate() - 1);
    }
    groupDate.setHours(10, 0, 0, 0);

    const key = groupDate.toISOString();

    if (!grouped[key]) {
      grouped[key] = {
        sales: [],
        total: 0,
        startDate: new Date(groupDate),
      };
    }

    grouped[key].sales.push(sale);
    grouped[key].total += parseFloat(sale.total) || 0;
  });

  return grouped;
};

export const groupExpensesByCustomDay = (expenses) => {
  const grouped = {};

  expenses.forEach((expense) => {
    if (!expense || !expense.date) {
      return;
    }

    const itemDate = expense.date;

    if (!(itemDate instanceof Date) || isNaN(itemDate.getTime())) {
      console.warn(
        "Gasto omitido en groupExpensesByCustomDay: 'expense.date' no es un objeto Date válido. Gasto:",
        expense,
        "Valor de date:",
        expense.date
      );
      return;
    }

    const itemHours = itemDate.getHours();
    let groupDate = new Date(itemDate);

    if (itemHours < 3) {
      groupDate.setDate(groupDate.getDate() - 1);
    }
    groupDate.setHours(10, 0, 0, 0);

    const key = groupDate.toISOString();

    if (!grouped[key]) {
      grouped[key] = {
        expenses: [],
        total: 0,
        startDate: new Date(groupDate),
      };
    }

    grouped[key].expenses.push(expense);
    grouped[key].total += parseFloat(expense.amount) || 0;
  });

  return grouped;
};

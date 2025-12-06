import { useState } from "react";
import { toast } from "react-toastify";
import FullScreenModal from "../UI/FullScreenModal";

function ExpenseAddForm({ showModal, setShowModal, onAddExpense }) {
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setName("");
    setDetail("");
    setAmount("");
    setDate(new Date().toISOString().slice(0, 10));
    setIsLoading(false);
  };

  const handleAdd = async () => {
    if (!name || !date || !amount) {
      toast.error("El nombre, la fecha y el monto son obligatorios.");
      return;
    }
    if (parseFloat(amount) <= 0) {
      toast.error("El monto debe ser un número positivo.");
      return;
    }

    try {
      setIsLoading(true);

      const finalDate = new Date();
      const [year, month, day] = date.split("-").map(Number);
      finalDate.setFullYear(year, month - 1, day);

      await onAddExpense({
        name,
        detail,
        amount: parseFloat(amount),
        date: finalDate,
      });

      toast.success("Gasto agregado exitosamente.");
      resetForm();
      setShowModal(false);
    } catch (error) {
      toast.error("Error al agregar el gasto: " + error.message);
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    setShowModal(false);
  };

  const footerContent = (
    <div className="flex justify-end space-x-3">
      <button
        type="button"
        className="btn-outline"
        onClick={handleClose}
        disabled={isLoading}
      >
        Cancelar
      </button>
      <button
        type="button"
        className="btn-primary"
        onClick={handleAdd}
        disabled={isLoading || !name || !date || !amount}
      >
        {isLoading ? "Agregando..." : "Agregar Gasto"}
      </button>
    </div>
  );

  return (
    <FullScreenModal
      isOpen={showModal}
      onClose={handleClose}
      title="Registrar Nuevo Gasto"
      footerContent={footerContent}
    >
      <div className="max-w-lg mx-auto p-4 space-y-4">
        <div>
          <label
            htmlFor="expense-name"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Nombre del Gasto
          </label>
          <input
            type="text"
            id="expense-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-form w-full"
            placeholder="Ej: Compra de insumos"
          />
        </div>
        <div>
          <label
            htmlFor="expense-detail"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Detalle (Opcional)
          </label>
          <textarea
            id="expense-detail"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            rows="3"
            className="input-form w-full"
            placeholder="Ej: Factura #1234, proveedor X"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Monto
            </label>
            <input
              type="number"
              id="expense-amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-form w-full"
              placeholder="0.00"
              min="0"
              step="0.01"
            />
          </div>
          <div>
            <label
              htmlFor="expense-date"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Fecha
            </label>
            <input
              type="date"
              id="expense-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-form w-full"
            />
          </div>
        </div>
      </div>
    </FullScreenModal>
  );
}

export default ExpenseAddForm;

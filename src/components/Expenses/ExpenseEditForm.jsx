import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import FullScreenModal from "../UI/FullScreenModal";

function ExpenseEditForm({
  showModal,
  setShowModal,
  expense,
  onUpdateExpense,
}) {
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    detail: "",
    amount: "",
    date: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (expense) {
      setFormData({
        id: expense.id,
        name: expense.name || "",
        detail: expense.detail || "",
        amount: expense.amount?.toString() || "",
        date: expense.date
          ? new Date(expense.date).toISOString().slice(0, 10)
          : "",
      });
    }
  }, [expense]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    if (!formData.name || !formData.date || !formData.amount) {
      toast.error("El nombre, la fecha y el monto son obligatorios.");
      return;
    }
    if (parseFloat(formData.amount) <= 0) {
      toast.error("El monto debe ser un número positivo.");
      return;
    }

    try {
      setIsLoading(true);

      const finalDate = new Date(expense.date);
      const [year, month, day] = formData.date.split("-").map(Number);
      finalDate.setFullYear(year, month - 1, day);

      const dataToUpdate = {
        name: formData.name,
        detail: formData.detail,
        amount: parseFloat(formData.amount),
        date: finalDate,
      };

      await onUpdateExpense(formData.id, dataToUpdate);
      toast.success("Gasto actualizado exitosamente.");
      setShowModal(false);
    } catch (error) {
      toast.error("Error al actualizar el gasto: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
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
        onClick={handleUpdate}
        disabled={
          isLoading || !formData.name || !formData.date || !formData.amount
        }
      >
        {isLoading ? "Actualizando..." : "Actualizar Gasto"}
      </button>
    </div>
  );

  return (
    <FullScreenModal
      isOpen={showModal}
      onClose={handleClose}
      title={`Editar Gasto #${formData.id.substring(0, 6)}`}
      footerContent={footerContent}
    >
      <div className="max-w-lg mx-auto p-4 space-y-4">
        <div>
          <label
            htmlFor="edit-expense-name"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Nombre del Gasto
          </label>
          <input
            type="text"
            id="edit-expense-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="input-form w-full"
          />
        </div>
        <div>
          <label
            htmlFor="edit-expense-detail"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Detalle (Opcional)
          </label>
          <textarea
            id="edit-expense-detail"
            name="detail"
            value={formData.detail}
            onChange={handleChange}
            rows="3"
            className="input-form w-full"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="edit-expense-amount"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Monto
            </label>
            <input
              type="number"
              id="edit-expense-amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              className="input-form w-full"
              min="0"
              step="0.01"
            />
          </div>
          <div>
            <label
              htmlFor="edit-expense-date"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Fecha
            </label>
            <input
              type="date"
              id="edit-expense-date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="input-form w-full"
            />
          </div>
        </div>
      </div>
    </FullScreenModal>
  );
}

export default ExpenseEditForm;

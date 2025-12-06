import { useContext, useState } from "react";
import SaleItem from "./SaleItem";
import EditSaleForm from "./SaleEditForm";
import SaleDetailModal from "./SaleDetailModa";
import { SaleContext } from "../../context/saleContext";
import { FaExclamationTriangle } from "react-icons/fa";

function SaleList({ dayGroups = [] }) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [saleToEdit, setSaleToEdit] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSaleIdForDetail, setSelectedSaleIdForDetail] = useState(null);

  const { updateSale } = useContext(SaleContext);

  const handleEditSaleClick = (sale) => {
    setSaleToEdit(sale);
    setShowEditModal(true);
  };

  const handleOpenDetailModal = (saleId) => {
    setSelectedSaleIdForDetail(saleId);
    setShowDetailModal(true);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedSaleIdForDetail(null);
  };

  const handleActualUpdateSale = async (id, data) => {
    await updateSale(id, data);
  };

  return (
    <>
      <div className="mt-4">
        <div className="shadow-md rounded-lg border border-slate-200 dark:border-slate-700">
          {dayGroups.length > 0 ? (
            dayGroups.map(([groupKey, group]) => {
              const startDate = new Date(group.startDate);

              let totalNetoPagadasDelGrupo = 0;
              let totalPendientesDelGrupo = 0;
              let totalDiarioCanceladoDelGrupo = 0;

              let ventasPagadasDelDiaEnGrupo = 0;
              let ventasPendientesDelDiaEnGrupo = 0;
              let ventasCanceladasDelDiaEnGrupo = 0;

              group.sales.forEach((sale) => {
                const saleTotal = parseFloat(sale.total || 0);
                if (sale.status === "pagada") {
                  totalNetoPagadasDelGrupo += saleTotal;
                  ventasPagadasDelDiaEnGrupo++;
                } else if (sale.status === "pendiente") {
                  totalPendientesDelGrupo += saleTotal;
                  ventasPendientesDelDiaEnGrupo++;
                } else if (sale.status === "cancelada") {
                  totalDiarioCanceladoDelGrupo += saleTotal;
                  ventasCanceladasDelDiaEnGrupo++;
                }
              });

              const totalPrincipalDelDia = totalNetoPagadasDelGrupo;

              return (
                <div key={groupKey} className="mb-8 last:mb-0">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700">
                    <div className="mb-2 md:mb-0">
                      <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">
                        {startDate.toLocaleDateString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span>
                          Pagadas:{" "}
                          <span className="font-medium text-green-600 dark:text-green-400">
                            {ventasPagadasDelDiaEnGrupo}
                          </span>
                        </span>
                        {ventasPendientesDelDiaEnGrupo > 0 && (
                          <>
                            <span className="mx-1.5 text-slate-400 dark:text-slate-500">
                              |
                            </span>
                            <span>
                              Pendientes:{" "}
                              <span className="font-medium text-orange-500 dark:text-orange-400">
                                {ventasPendientesDelDiaEnGrupo}
                              </span>
                            </span>
                          </>
                        )}
                        {ventasCanceladasDelDiaEnGrupo > 0 && (
                          <>
                            <span className="mx-1.5 text-slate-400 dark:text-slate-500">
                              |
                            </span>
                            <span>
                              Canceladas:{" "}
                              <span className="font-medium text-red-500 dark:text-red-400">
                                {ventasCanceladasDelDiaEnGrupo}
                              </span>
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-col items-end space-y-1 w-full md:w-auto">
                      <div className="text-right">
                        <span className="text-sm text-slate-600 dark:text-slate-300">
                          Total Pagado (Día):{" "}
                        </span>
                        <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                          {totalPrincipalDelDia.toLocaleString("es-AR", {
                            style: "currency",
                            currency: "ARS",
                          })}
                        </span>
                      </div>
                      {totalPendientesDelGrupo > 0 && (
                        <div className="text-right p-1 rounded-md bg-yellow-100 dark:bg-yellow-700/30">
                          <span className="text-sm text-yellow-700 dark:text-yellow-400 flex items-center">
                            <FaExclamationTriangle className="mr-1 text-yellow-500 dark:text-yellow-300" />
                            Pendiente (Día):{" "}
                          </span>
                          <span className="text-base font-medium text-yellow-600 dark:text-yellow-300">
                            {totalPendientesDelGrupo.toLocaleString("es-AR", {
                              style: "currency",
                              currency: "ARS",
                            })}
                          </span>
                        </div>
                      )}
                      {totalDiarioCanceladoDelGrupo > 0 && (
                        <div className="text-right mt-0.5">
                          {" "}
                          <span className="text-sm text-slate-500 dark:text-slate-400">
                            Cancelado (Día):{" "}
                          </span>
                          <span className="text-base font-medium text-red-500 dark:text-red-400">
                            {totalDiarioCanceladoDelGrupo.toLocaleString(
                              "es-AR",
                              { style: "currency", currency: "ARS" }
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full table-responsive-stack md:bg-white md:dark:bg-gray-800">
                      <thead className="hidden md:table-header-group md:bg-gray-100 md:dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider whitespace-nowrap">
                            Orden / Hora
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Producto
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Pago / Estado
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Total
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className="block md:table-row-group md:bg-white md:dark:bg-gray-800 md:divide-y md:divide-gray-200 md:dark:divide-gray-700">
                        {group.sales.map((sale) => (
                          <SaleItem
                            key={sale.id}
                            sale={sale}
                            handleEditSale={handleEditSaleClick}
                            handleOpenDetailModal={handleOpenDetailModal}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No hay ventas registradas para los filtros seleccionados.
            </div>
          )}
        </div>
      </div>
      {showEditModal && saleToEdit && (
        <EditSaleForm
          sale={saleToEdit}
          showModal={showEditModal}
          setShowModal={setShowEditModal}
          onUpdateSale={handleActualUpdateSale}
        />
      )}
      {showDetailModal && selectedSaleIdForDetail && (
        <SaleDetailModal
          isOpen={showDetailModal}
          onClose={handleCloseDetailModal}
          saleId={selectedSaleIdForDetail}
        />
      )}
    </>
  );
}

export default SaleList;

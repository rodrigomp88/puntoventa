import { useState, useMemo, useEffect } from "react";
import { toast } from "react-toastify";
import MenuList from "./MenuList";
import MenuAddForm from "./MenuAddForm";
import MenuEditForm from "./MenuEditForm";
import { useMenu } from "../../context/menuContext";
import { FaUtensils, FaPlus } from "react-icons/fa";
import PaginationControls from "../UI/PaginationsControl";

const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

function MenuSection() {
  const { menus, loading: loadingMenus, addMenu, updateMenu } = useMenu();

  const [showAddModal, setShowAddModal] = useState(false);
  const [menuSearchTerm, setMenuSearchTerm] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [menuToEdit, setMenuToEdit] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE_OPTIONS[0]);

  const handleEditMenuClick = (menu) => {
    setMenuToEdit(menu);
    setShowEditModal(true);
  };

  const handleAddMenuSubmit = async (menuData, files) => {
    try {
      await addMenu(menuData, files);
      setShowAddModal(false);
      toast.success("Ítem del menú creado exitosamente!");
    } catch (error) {
      toast.error("Error al crear el ítem del menú (desde Section):", error);
      toast.error(
        `Error al crear el ítem: ${error.message || "Error desconocido"}`
      );
    }
  };

  const handleUpdateMenuSubmit = async (
    updatedMenuData,
    newFiles,
    imagesToDelete
  ) => {
    try {
      await updateMenu(updatedMenuData, newFiles, imagesToDelete);
      setShowEditModal(false);
      setMenuToEdit(null);
      toast.success("Ítem del menú actualizado exitosamente!");
    } catch (error) {
      toast.error(
        "Error al actualizar el ítem del menú (desde Section):",
        error
      );
      toast.error(
        `Error al actualizar el ítem: ${error.message || "Error desconocido"}`
      );
    }
  };

  const filteredAndSortedMenus = useMemo(() => {
    return (menus || [])
      .filter((menu) => {
        if (!menu) return false;
        const searchTermLower = menuSearchTerm.toLowerCase();
        const nameMatch =
          menu.nombre?.toLowerCase().includes(searchTermLower) || false;
        const descriptionMatch =
          menu.descripcion?.toLowerCase().includes(searchTermLower) || false;
        return nameMatch || descriptionMatch;
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [menus, menuSearchTerm]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  const isOverallLoading = loadingMenus;

  const totalPagesForEffect = Math.max(
    Math.ceil(filteredAndSortedMenus.length / itemsPerPage),
    1
  );
  useEffect(() => {
    if (currentPage > totalPagesForEffect && totalPagesForEffect > 0) {
      setCurrentPage(totalPagesForEffect);
    } else if (totalPagesForEffect === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [
    filteredAndSortedMenus.length,
    itemsPerPage,
    currentPage,
    totalPagesForEffect,
  ]);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 flex items-center space-x-3">
        <FaUtensils />
        <span>Menús</span>
      </h1>
      <div className="w-full flex flex-wrap items-center justify-between mb-4 gap-2">
        <button
          className="w-full sm:w-auto bg-lime-500 hover:bg-lime-700 font-bold py-2 px-4 rounded md:mr-4 mb-2 sm:mb-0 order-1 sm:order-none"
          onClick={() => setShowAddModal(true)}
          disabled={isOverallLoading}
        >
          <div className="flex items-center justify-center space-x-3">
            <FaPlus />
            <span>Nuevo menú</span>
          </div>
        </button>
        <input
          type="search"
          name="searchMenu"
          id="searchMenu"
          autoComplete="off"
          placeholder="Buscar menú por nombre o descripción"
          value={menuSearchTerm}
          onChange={(e) => setMenuSearchTerm(e.target.value)}
          className="w-full sm:w-auto border border-gray-300 text-black rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 flex-grow order-2 sm:order-none"
          disabled={isOverallLoading}
        />
      </div>

      {isOverallLoading ? (
        <p className="text-center p-4">Cargando menús...</p>
      ) : (
        <>
          <MenuList
            menus={filteredAndSortedMenus}
            searchTerm={menuSearchTerm}
            handleEditMenu={handleEditMenuClick}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            totalItems={filteredAndSortedMenus.length}
          />
          {filteredAndSortedMenus.length > 0 && (
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPagesForEffect}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={handleItemsPerPageChange}
              totalItems={filteredAndSortedMenus.length}
              itemsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
            />
          )}
        </>
      )}

      <MenuAddForm
        showModal={showAddModal}
        setShowModal={setShowAddModal}
        handleAddMenu={handleAddMenuSubmit}
      />

      {showEditModal && menuToEdit && (
        <MenuEditForm
          showEditModal={showEditModal}
          setShowEditModal={setShowEditModal}
          menu={menuToEdit}
          handleUpdateMenu={handleUpdateMenuSubmit}
        />
      )}
    </div>
  );
}

export default MenuSection;

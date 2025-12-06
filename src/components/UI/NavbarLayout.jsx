import { signOut } from "firebase/auth";
import { useContext, useState, useEffect, useRef } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  FaAlignJustify,
  FaBong,
  FaCashRegister,
  FaCreativeCommonsNc,
  FaHouseChimneyUser,
  FaUserLargeSlash,
  FaFileLines,
  FaChevronLeft,
  FaChevronRight,
  FaCalendarDay,
  FaClock,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa6";
import { auth } from "../../firebase-config";
import { ThemeContext } from "../../context/themecontext";
import ThemeSelector from "./ThemeSelector";

const navItems = [
  { to: "/inicio", icon: FaHouseChimneyUser, text: "Inicio" },
  { to: "/ventas", icon: FaCashRegister, text: "Ventas" },
  { to: "/productos", icon: FaBong, text: "Productos" },
  { to: "/gastos", icon: FaCreativeCommonsNc, text: "Gastos" },
  {
    icon: FaFileLines,
    text: "Página",
    subItems: [
      { to: "/menus", text: "Menú" },
      { to: "/copa-de-la-amistad", text: "Copa" },
    ],
  },
];

const SIDEBAR_WIDTH_EXPANDED = "w-56";
const SIDEBAR_WIDTH_COLLAPSED = "w-20";
const MAIN_CONTENT_MARGIN_EXPANDED = "md:ml-56";
const MAIN_CONTENT_MARGIN_COLLAPSED = "md:ml-20";

const NavbarLayout = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { effectiveTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarManuallyCollapsed, setIsSidebarManuallyCollapsed] =
    useState(false);
  const [isPageMenuOpen, setIsPageMenuOpen] = useState(false);
  const pageMenuRef = useRef(null);
  const [currentSidebarWidth, setCurrentSidebarWidth] = useState(
    SIDEBAR_WIDTH_EXPANDED
  );
  const [currentMainContentMargin, setCurrentMainContentMargin] = useState(
    MAIN_CONTENT_MARGIN_EXPANDED
  );
  const [isTextInSidebarVisible, setIsTextInSidebarVisible] = useState(true);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const closeMobileMenu = (callback) => {
    if (callback && typeof callback === "function") {
      callback();
    }
    setTimeout(() => {
      setIsMobileMenuOpen(false);
    }, 100);
  };

  const togglePageMenu = () => setIsPageMenuOpen(!isPageMenuOpen);

  const toggleSidebarCollapse = () => {
    setIsSidebarManuallyCollapsed(!isSidebarManuallyCollapsed);
    if (!isSidebarManuallyCollapsed) {
      setIsPageMenuOpen(false);
    }
  };

  useEffect(() => {
    const isSubItemActive = navItems
      .find((item) => item.subItems)
      ?.subItems.some((sub) => location.pathname.startsWith(sub.to));
    if (isSubItemActive && !isSidebarManuallyCollapsed) {
      setIsPageMenuOpen(true);
    }
  }, [location.pathname, isSidebarManuallyCollapsed]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isPageMenuOpen &&
        pageMenuRef.current &&
        !pageMenuRef.current.contains(event.target)
      ) {
        setIsPageMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isPageMenuOpen]);

  useEffect(() => {
    const updateLayout = () => {
      const screenWidth = window.innerWidth;
      if (screenWidth >= 768) {
        if (isSidebarManuallyCollapsed) {
          setCurrentSidebarWidth(SIDEBAR_WIDTH_COLLAPSED);
          setCurrentMainContentMargin(MAIN_CONTENT_MARGIN_COLLAPSED);
          setIsTextInSidebarVisible(false);
        } else {
          setCurrentSidebarWidth(SIDEBAR_WIDTH_EXPANDED);
          setCurrentMainContentMargin(MAIN_CONTENT_MARGIN_EXPANDED);
          setIsTextInSidebarVisible(true);
        }
      } else {
        setCurrentSidebarWidth("");
        setCurrentMainContentMargin("");
        setIsTextInSidebarVisible(false);
      }
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, [isSidebarManuallyCollapsed]);

  useEffect(() => {
    const timerId = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => {
      clearInterval(timerId);
    };
  }, []);

  const formatDateFull = (date) => {
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTimeFull = (date) => {
    return date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatShortDate = (date) => {
    return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
  };

  const formatShortTime = (date) => {
    return date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen md:flex">
      <aside
        className={`
          hidden md:flex md:flex-col
          bg-white dark:bg-gray-800
          text-gray-700 dark:text-gray-200
          p-3 md:p-4
          fixed top-0 left-0 h-full z-40
          shadow-lg border-r border-gray-200 dark:border-gray-700
          transition-all duration-300 ease-in-out
          ${currentSidebarWidth}
        `}
      >
        <div
          className={`flex items-center mb-4 md:mb-6 
                        ${
                          isTextInSidebarVisible
                            ? "justify-between"
                            : "justify-center"
                        }`}
        >
          <NavLink
            to="/inicio"
            className={`py-1 flex items-center ${
              !isTextInSidebarVisible ? "w-full justify-center" : ""
            }`}
            title="Inicio"
          >
            <img
              src="/logo.gif"
              alt="Sabinnabis"
              className={`w-auto transition-all duration-300 ease-in-out
                          ${
                            isTextInSidebarVisible
                              ? "h-10 md:h-12"
                              : "h-8 md:h-10"
                          }`}
            />
          </NavLink>
          {isTextInSidebarVisible && (
            <button
              onClick={toggleSidebarCollapse}
              className="hidden md:block p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
              aria-label="Colapsar menú"
            >
              <FaChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
          )}
          {!isTextInSidebarVisible && (
            <button
              onClick={toggleSidebarCollapse}
              className="hidden md:block absolute top-4 right-[-12px] p-1.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-full shadow-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
              aria-label="Expandir menú"
            >
              <FaChevronRight className="h-4 w-4 text-gray-600 dark:text-gray-400" />
            </button>
          )}
        </div>

        <div className="flex-grow space-y-1.5 md:space-y-2">
          {navItems.map((item) => {
            if (item.subItems) {
              const isParentActive = item.subItems.some((sub) =>
                location.pathname.startsWith(sub.to)
              );
              return (
                <div key={item.text} ref={pageMenuRef} className="relative">
                  <button
                    onClick={togglePageMenu}
                    className={`
                      relative w-full flex items-center justify-between py-2.5 rounded-md transition-all duration-200 group
                      ${isTextInSidebarVisible ? "px-4" : "px-3 justify-center"}
                      ${
                        isParentActive
                          ? "bg-lime-500 text-white font-semibold"
                          : `${
                              effectiveTheme === "light"
                                ? "text-gray-700"
                                : "text-gray-300"
                            } hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-lime-600 dark:hover:text-lime-400`
                      }
                    `}
                    title={!isTextInSidebarVisible ? item.text : undefined}
                  >
                    <div className="flex items-center justify-center w-full">
                      <item.icon
                        className={`text-xl md:text-2xl shrink-0 ${
                          isTextInSidebarVisible ? "mr-3" : ""
                        }`}
                      />
                      {isTextInSidebarVisible && (
                        <span className="whitespace-nowrap flex-1 text-left">
                          {item.text}
                        </span>
                      )}
                    </div>

                    {isTextInSidebarVisible && (
                      <span className="transform transition-transform duration-200">
                        {isPageMenuOpen ? <FaChevronUp /> : <FaChevronDown />}
                      </span>
                    )}

                    {!isTextInSidebarVisible && (
                      <FaChevronRight
                        className={`
                          absolute top-1/2 -translate-y-1/2 right-4 
                          h-3 w-3 pointer-events-none 
                          transition-all duration-200 
                          ${
                            isPageMenuOpen
                              ? "rotate-90 text-lime-400"
                              : "text-gray-400"
                          }
                        `}
                      />
                    )}
                  </button>

                  {isPageMenuOpen && isTextInSidebarVisible && (
                    <div className="pl-5 mt-1 space-y-1">
                      {item.subItems.map((subItem) => (
                        <NavLink
                          key={subItem.to}
                          to={subItem.to}
                          className={({ isActive }) => `
                            flex items-center py-2 px-4 rounded-md text-sm transition-all duration-200 group
                            ${
                              isActive
                                ? "bg-lime-500 text-white font-semibold"
                                : `${
                                    effectiveTheme === "light"
                                      ? "text-gray-600"
                                      : "text-gray-400"
                                  } hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-lime-600 dark:hover:text-lime-400`
                            }
                          `}
                        >
                          <span className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full mr-3 group-hover:bg-lime-500"></span>
                          {subItem.text}
                        </NavLink>
                      ))}
                    </div>
                  )}

                  {isPageMenuOpen && !isTextInSidebarVisible && (
                    <div className="absolute left-20 top-0 z-50 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg p-2 border border-gray-200 dark:border-gray-600">
                      <div className="space-y-1">
                        {item.subItems.map((subItem) => (
                          <NavLink
                            key={subItem.to}
                            to={subItem.to}
                            onClick={() => setIsPageMenuOpen(false)}
                            className={({ isActive }) => `
                              flex w-full items-center py-2 px-3 rounded-md text-sm transition-all
                              ${
                                isActive
                                  ? "bg-lime-500 text-white"
                                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                              }`}
                          >
                            {subItem.text}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `
                  flex items-center py-2.5 rounded-md transition-all duration-200 group
                  ${isTextInSidebarVisible ? "px-4" : "px-3 justify-center"}
                  ${
                    isActive
                      ? "bg-lime-500 text-white font-semibold"
                      : `${
                          effectiveTheme === "light"
                            ? "text-gray-700"
                            : "text-gray-300"
                        } hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-lime-600 dark:hover:text-lime-400`
                  }
                `}
                title={!isTextInSidebarVisible ? item.text : undefined}
              >
                <item.icon
                  className={`text-xl md:text-2xl shrink-0 ${
                    isTextInSidebarVisible ? "mr-3" : ""
                  }`}
                />
                <span
                  className={`whitespace-nowrap transition-opacity duration-200 ${
                    isTextInSidebarVisible
                      ? "opacity-100 inline max-w-xs"
                      : "opacity-0 max-w-0 hidden"
                  }`}
                >
                  {item.text}
                </span>
              </NavLink>
            );
          })}
        </div>
        <div className="relative mt-auto pt-3 md:pt-4 border-t border-gray-300 dark:border-gray-600 space-y-2">
          <div
            className={`text-xs text-center ${
              isTextInSidebarVisible
                ? "px-2 py-1 rounded-md bg-gray-100 dark:bg-gray-700"
                : "space-y-0.5"
            } ${
              effectiveTheme === "light" ? "text-gray-700" : "text-gray-300"
            }`}
            title={
              !isTextInSidebarVisible
                ? `${formatShortDate(currentDateTime)}, ${formatShortTime(
                    currentDateTime
                  )}`
                : undefined
            }
          >
            {isTextInSidebarVisible ? (
              <>
                <div className="flex items-center justify-center">
                  <FaCalendarDay className="mr-1.5 shrink-0 text-blue-500 dark:text-blue-400" />
                  <span>{formatDateFull(currentDateTime)}</span>
                </div>
                <div className="flex items-center justify-center mt-0.5">
                  <FaClock className="mr-1.5 shrink-0 text-green-500 dark:text-green-400" />
                  <span>{formatTimeFull(currentDateTime)}</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-stretch font-medium">
                <span className="text-sm py-0.5 px-1 bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 rounded-t-md">
                  {formatShortDate(currentDateTime)}
                </span>
                <span className="text-base leading-tight py-0.5 px-1 bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-200 rounded-b-md">
                  {formatShortTime(currentDateTime)}
                </span>
              </div>
            )}
          </div>
          <div
            className={
              isTextInSidebarVisible
                ? "grid grid-cols-2 gap-2"
                : "flex flex-col space-y-2"
            }
          >
            <ThemeSelector isTextVisible={isTextInSidebarVisible} />
            <button
              onClick={handleLogout}
              className={`w-full flex items-center justify-center py-2 px-3 rounded-md transition-colors duration-200 focus:outline-none group bg-gray-100 dark:bg-gray-700/60 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400`}
              aria-label="Logout"
              title={!isTextInSidebarVisible ? "Salir" : undefined}
            >
              <FaUserLargeSlash className="text-lg shrink-0" />
              <span
                className={`ml-2 whitespace-nowrap transition-opacity duration-200 ${
                  isTextInSidebarVisible
                    ? "opacity-100 inline max-w-xs"
                    : "opacity-0 max-w-0 hidden"
                }`}
              >
                Salir
              </span>
            </button>
          </div>
        </div>
      </aside>

      <div
        className={`flex-1 flex flex-col bg-gray-50 dark:bg-gray-900 transition-all duration-300 ease-in-out ${currentMainContentMargin}`}
      >
        {isSidebarManuallyCollapsed && (
          <button
            onClick={toggleSidebarCollapse}
            className="hidden md:block fixed top-4 left-4 z-20 p-2 bg-gray-100 dark:bg-gray-700 rounded-full shadow-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label="Expandir menú"
          >
            <FaAlignJustify className="h-5 w-5 text-gray-700 dark:text-gray-200" />
          </button>
        )}

        <header className="md:hidden bg-white dark:bg-gray-800 dark:text-white border-b border-gray-200 dark:border-gray-700 p-4 sticky top-0 z-30">
          <div className="container mx-auto flex justify-between items-center">
            <div className="flex items-center flex-shrink-0">
              <NavLink
                to="/inicio"
                onClick={() => closeMobileMenu(() => navigate("/inicio"))}
              >
                <img src="/logo.gif" alt="Sabinnabis" className="h-10 w-auto" />
              </NavLink>
            </div>
            <button
              onClick={toggleMobileMenu}
              className="flex items-center px-3 py-2 border rounded text-gray-500 border-gray-600 hover:text-lime-500 hover:border-lime-500 dark:text-gray-400 dark:border-gray-400 dark:hover:text-white dark:hover:border-white"
              aria-label="Toggle navigation"
            >
              <FaAlignJustify />
            </button>
          </div>
          {isMobileMenuOpen && (
            <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-4 pb-3">
              <div className="flex flex-col items-stretch space-y-1 px-2">
                {navItems.map((item) => {
                  if (item.subItems) {
                    return (
                      <div key={item.text}>
                        <div className="flex items-center py-2.5 px-4 text-gray-400 dark:text-gray-500">
                          <item.icon className="mr-3 text-lg" />
                          <span className="font-semibold">{item.text}</span>
                        </div>
                        <div className="flex flex-col space-y-1 pl-8">
                          {item.subItems.map((subItem) => (
                            <NavLink
                              key={subItem.to}
                              to={subItem.to}
                              onClick={() =>
                                closeMobileMenu(() => navigate(subItem.to))
                              }
                              className={({ isActive }) =>
                                `flex items-center py-2 px-4 rounded-md text-sm ${
                                  isActive
                                    ? "bg-lime-500 text-white font-semibold"
                                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                                }`
                              }
                            >
                              {subItem.text}
                            </NavLink>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center py-2.5 px-4 rounded-md transition-all duration-200 group ${
                          isActive
                            ? "bg-lime-500 text-white font-semibold"
                            : `${
                                effectiveTheme === "light"
                                  ? "text-gray-700"
                                  : "text-gray-300"
                              } hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-lime-600 dark:hover:text-lime-400`
                        }`
                      }
                      onClick={() => closeMobileMenu(() => navigate(item.to))}
                    >
                      <item.icon className={`mr-3 text-lg`} />
                      <span>{item.text}</span>
                    </NavLink>
                  );
                })}
                <div className="px-2 pt-3 mt-2 border-t border-gray-200 dark:border-gray-600 text-xs text-gray-700 dark:text-gray-300">
                  <div className="flex items-center justify-center">
                    <FaCalendarDay className="mr-2 text-blue-500 dark:text-blue-400" />
                    <span>{formatDateFull(currentDateTime)}</span>
                  </div>
                  <div className="flex items-center justify-center mt-1">
                    <FaClock className="mr-2 text-green-500 dark:text-green-400" />
                    <span>{formatShortTime(currentDateTime)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-around space-x-4 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600 w-full">
                  <div className="flex-1 relative">
                    <ThemeSelector isTextVisible={false} />
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex-1 focus:outline-none p-2 border border-gray-400 dark:border-gray-500 rounded text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500 flex items-center justify-center"
                    aria-label="Logout"
                  >
                    <FaUserLargeSlash className="mr-2 sm:mr-0" />
                    <span className="sm:hidden ml-2">Salir</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default NavbarLayout;

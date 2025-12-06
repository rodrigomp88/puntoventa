import { useContext, useState, useEffect, useRef } from "react";
import { ThemeContext } from "../../context/themecontext";
import {
  FaSun,
  FaMoon,
  FaDesktop,
  FaClock,
  FaPalette,
  FaChevronDown,
} from "react-icons/fa";

const themeOptions = [
  { id: "light", label: "Claro", icon: <FaSun /> },
  { id: "dark", label: "Oscuro", icon: <FaMoon /> },
  { id: "system", label: "Sistema", icon: <FaDesktop /> },
  { id: "scheduled", label: "Programado", icon: <FaClock /> },
];

const ThemeSelector = ({ isTextVisible }) => {
  const { themeMode, setThemeMode } = useContext(ThemeContext);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const dropdownPositionClasses = isTextVisible
    ? "bottom-full mb-2 left-0 right-0 p-3"
    : "bottom-0 left-full ml-2 w-48";

  return (
    <div ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-center py-2 px-3 rounded-md transition-colors duration-200 focus:outline-none group bg-gray-100 dark:bg-gray-700/60 hover:bg-gray-200 dark:hover:bg-gray-700"
        aria-label="Seleccionar tema"
      >
        <FaPalette className="text-lg shrink-0 text-slate-700 dark:text-slate-300 group-hover:text-lime-600 dark:group-hover:text-lime-400" />
        {isTextVisible && (
          <>
            <span className="ml-2 text-sm whitespace-nowrap text-slate-700 dark:text-slate-300">
              Tema
            </span>
            <FaChevronDown className="ml-auto h-3 w-3 text-slate-500 dark:text-slate-400" />
          </>
        )}
      </button>

      {isOpen && (
        <div className={`absolute z-50 ${dropdownPositionClasses}`}>
          <div className="w-full bg-white dark:bg-gray-700 rounded-md shadow-lg p-2 border border-gray-200 dark:border-gray-600 space-y-1">
            {themeOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  setThemeMode(option.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center p-2 rounded-md text-sm transition-colors ${
                  themeMode === option.id
                    ? "bg-lime-500 text-white"
                    : "text-slate-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                }`}
              >
                <span className="mr-3 text-base">{option.icon}</span>
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeSelector;

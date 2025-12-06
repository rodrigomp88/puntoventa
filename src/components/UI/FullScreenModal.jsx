import { useEffect } from "react";
import ReactDOM from "react-dom";
import { FaTimes } from "react-icons/fa";

function FullScreenModal({
  isOpen,
  onClose,
  title,
  totalDisplay,
  footerContent,
  children,
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 p-4 pt-12 sm:pt-16 overflow-y-auto transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl mx-auto bg-slate-100 dark:bg-slate-900 rounded-lg shadow-2xl flex flex-col transform transition-all duration-300 scale-95 opacity-0 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          animationName: "scaleIn",
          animationDuration: "0.2s",
          animationFillMode: "forwards",
        }}
      >
        <header className="flex justify-between items-start p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div className="flex-grow">{title}</div>
          {totalDisplay && (
            <div className="ml-4 flex-shrink-0">{totalDisplay}</div>
          )}
          <button
            onClick={onClose}
            className="ml-4 p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
            aria-label="Cerrar"
          >
            <FaTimes />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>

        {footerContent && (
          <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
            {footerContent}
          </footer>
        )}
      </div>
      <style>{`
        @keyframes scaleIn {
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>,
    document.getElementById("modal-root")
  );
}

export default FullScreenModal;

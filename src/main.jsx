import App from "./App.jsx";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ProductProvider } from "./context/products/ProductProvider.jsx";
import { SaleProvider } from "./context/SaleProvider.jsx";
import { ExpenseProvider } from "./context/ExpenseProvider.jsx";
import { ToastContainer } from "react-toastify";
import { MenuProvider } from "./context/MenuProvider.jsx";
import { CategoryProvider } from "./context/CategoryProvider.jsx";
import { UIProvider } from "./context/UiProvider.jsx";
import { ThemeProvider } from "./context/themecontext.jsx";
import { CopaDeLaAmistadProvider } from "./context/CopaDeLaAmistad/CopaDeLaAmistadProvider.jsx";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <UIProvider>
        <ProductProvider>
          <CategoryProvider>
            <SaleProvider>
              <ExpenseProvider>
                <CopaDeLaAmistadProvider>
                  <MenuProvider>
                    <ToastContainer />
                    <App />
                  </MenuProvider>
                </CopaDeLaAmistadProvider>
              </ExpenseProvider>
            </SaleProvider>
          </CategoryProvider>
        </ProductProvider>
      </UIProvider>
    </ThemeProvider>
  </StrictMode>
);

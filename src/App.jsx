import { BrowserRouter, Routes, Route } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Sales from "./pages/Sales";
import Expenses from "./pages/Expenses";
import NotFound from "./pages/NotFound";
import Menu from "./pages/Menu";
import CopaDeLaAmistadPage from "./pages/CopaDeLaAmistadPage";

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<PrivateRoute />}>
          <Route path="/inicio" element={<Dashboard />} />
          <Route path="/productos" element={<Products />} />
          <Route path="/ventas" element={<Sales />} />
          <Route path="/gastos" element={<Expenses />} />
          <Route path="/menus" element={<Menu />} />
          <Route path="/copa-de-la-amistad" element={<CopaDeLaAmistadPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

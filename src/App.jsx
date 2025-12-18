import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";

// Páginas
import Login from "./pages/Login";

const Home = () => (
  <div className="p-10">
    <h1>Bem-vindo à Home!</h1>
    <p>Em breve: Votação</p>
  </div>
);
const Admin = () => (
  <div className="p-10">
    <h1>Painel Admin</h1>
    <p>Em breve: CRUD</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rota Pública */}
          <Route path="/login" element={<Login />} />

          {/* Rotas Privadas (Qualquer utilizador logado) */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />

          {/* Rota Exclusiva de Admin */}
          <Route
            path="/admin"
            element={
              <PrivateRoute adminOnly={true}>
                <Admin />
              </PrivateRoute>
            }
          />

          {/* Rota Padrão para 404 - redireciona para home */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

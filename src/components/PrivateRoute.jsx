import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ children, adminOnly }) => {
  const { signed, loading, user } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-500">
        A carregar...
      </div>
    );
  }

  // Se não estiver logado -> Manda para o Login
  if (!signed) {
    return <Navigate to="/login" />;
  }

  // Se a rota for só para Admin e o utilizador não for admin -> Manda para a Home
  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/" />;
  }

  return children;
};

export default PrivateRoute;

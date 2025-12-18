import { useState, useEffect } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import { Trash2, Edit, Plus, X } from "lucide-react";

const Admin = () => {
  const [activeTab, setActiveTab] = useState("users"); // 'users', 'categories', 'results'

  // --- Estados de Usuários ---
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    photo: null,
  });
  const [editingId, setEditingId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newCategoryTitle, setNewCategoryTitle] = useState("");
  const [selectedNominee, setSelectedNominee] = useState({});

  // Carregar dados ao montar
  useEffect(() => {
    if (activeTab === "categories") {
      fetchCategories();
      fetchUsers();
    } else if (activeTab === "users") {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      alert("Erro ao buscar usuários");
    }
  };
  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // --- Handlers de Usuário ---
  const handleUserSubmit = async (e) => {
    e.preventDefault();

    // Para enviar arquivos, usamos FormData em vez de JSON
    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("role", formData.role);
    if (formData.password) data.append("password", formData.password);
    if (formData.photo) data.append("photo", formData.photo);

    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, data);
      } else {
        await api.post("/users", data);
      }
      setShowUserModal(false);
      resetForm();
      fetchUsers(); // Recarrega a lista
    } catch (error) {
      alert(error.response?.data?.message || "Erro ao salvar");
    }
  };

  const handleDeleteUser = async (id) => {
    if (confirm("Tem certeza que deseja excluir este usuário?")) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert("Erro ao excluir");
      }
    }
  };

  const openEditUser = (user) => {
    setEditingId(user.id);
    setFormData({
      name: user.name,
      email: user.email,
      password: "", // Senha em branco na edição
      role: user.role,
      photo: null,
    });
    setShowUserModal(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "user",
      photo: null,
    });
  };

  // --- Handlers de Categoria ---
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryTitle) return;

    try {
      await api.post("/categories", { title: newCategoryTitle });
      setNewCategoryTitle("");
      fetchCategories();
    } catch (error) {
      alert("Erro ao criar categoria");
    }
  };

  const handleDeleteCategory = async (id) => {
    if (confirm("Tem certeza? Isso apagará também os votos desta categoria.")) {
      try {
        await api.delete(`/categories/${id}`);
        fetchCategories();
      } catch (error) {
        alert("Erro ao excluir categoria");
      }
    }
  };

  // --- Handlers de Nomeação (Indicar Usuário) ---
  const handleAddNominee = async (categoryId) => {
    const userId = selectedNominee[categoryId];
    if (!userId) return alert("Selecione um usuário primeiro");

    try {
      await api.post("/categories/nominee", { categoryId, userId });
      fetchCategories();
      // Limpa a seleção
      setSelectedNominee({ ...selectedNominee, [categoryId]: "" });
    } catch (error) {
      alert(error.response?.data?.message || "Erro ao indicar");
    }
  };

  const handleRemoveNominee = async (categoryId, userId) => {
    if (confirm("Remover este candidato?")) {
      try {
        await api.delete(`/categories/${categoryId}/nominee/${userId}`);
        fetchCategories();
      } catch (error) {
        alert("Erro ao remover candidato");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Navegação por Abas */}
        <div className="flex gap-4 border-b border-gray-300 mb-6">
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-2 px-4 font-medium ${
              activeTab === "users"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Usuários
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`pb-2 px-4 font-medium ${
              activeTab === "categories"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Categorias & Nomeados
          </button>
          <button
            onClick={() => setActiveTab("results")}
            className={`pb-2 px-4 font-medium ${
              activeTab === "results"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Resultados
          </button>
        </div>

        {/* --- CONTEÚDO DA ABA USUÁRIOS --- */}
        {activeTab === "users" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                Lista de Usuários
              </h2>
              <button
                onClick={() => {
                  resetForm();
                  setShowUserModal(true);
                }}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                <Plus size={20} /> Novo Usuário
              </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Foto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Nome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Perfil
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {u.photo_path ? (
                          <img
                            src={`http://localhost:3000${u.photo_path}`}
                            alt=""
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                            ?
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">{u.name}</td>
                      <td className="px-6 py-4">{u.email}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            u.role === "admin"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => openEditUser(u)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Placeholders para as próximas abas */}
        {/* --- CONTEÚDO DA ABA CATEGORIAS --- */}
        {activeTab === "categories" && (
          <div className="space-y-8">
            {/* Formulário de Criar Nova Categoria */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="text-lg font-bold text-gray-700 mb-4">
                Criar Nova Categoria
              </h3>
              <form onSubmit={handleCreateCategory} className="flex gap-4">
                <input
                  type="text"
                  placeholder="Ex: Melhor Colega, Rei do Café..."
                  className="flex-1 border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newCategoryTitle}
                  onChange={(e) => setNewCategoryTitle(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700 flex items-center gap-2"
                >
                  <Plus size={20} /> Criar
                </button>
              </form>
            </div>

            {/* Lista de Categorias (Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-lg shadow border border-gray-200 flex flex-col"
                >
                  {/* Cabeçalho da Categoria */}
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-lg">
                    <h4 className="font-bold text-lg text-gray-800">
                      {cat.title}
                    </h4>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="text-red-400 hover:text-red-600 p-1"
                      title="Excluir Categoria"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  {/* Lista de Candidatos */}
                  <div className="p-4 flex-1 space-y-3">
                    <p className="text-xs font-semibold text-gray-400 uppercase">
                      Candidatos ({cat.nominees?.length || 0})
                    </p>

                    {cat.nominees && cat.nominees.length > 0 ? (
                      <div className="space-y-2">
                        {cat.nominees.map((nominee) => (
                          <div
                            key={nominee.id}
                            className="flex items-center justify-between bg-gray-50 p-2 rounded"
                          >
                            <div className="flex items-center gap-3">
                              {nominee.photo ? (
                                <img
                                  src={`http://localhost:3000${nominee.photo}`}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-xs text-gray-600">
                                  ?
                                </div>
                              )}
                              <span className="text-sm font-medium text-gray-700">
                                {nominee.name}
                              </span>
                            </div>
                            <button
                              onClick={() =>
                                handleRemoveNominee(cat.id, nominee.user_id)
                              }
                              className="text-gray-400 hover:text-red-500"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 italic">
                        Nenhum candidato indicado ainda.
                      </p>
                    )}
                  </div>

                  {/* Rodapé: Adicionar Candidato */}
                  <div className="p-4 bg-gray-50 border-t border-gray-100 rounded-b-lg">
                    <div className="flex gap-2">
                      <select
                        className="flex-1 text-sm border p-2 rounded outline-none"
                        value={selectedNominee[cat.id] || ""}
                        onChange={(e) =>
                          setSelectedNominee({
                            ...selectedNominee,
                            [cat.id]: e.target.value,
                          })
                        }
                      >
                        <option value="">Indicar usuário...</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleAddNominee(cat.id)}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === "results" && (
          <div>Em breve: Resultados da Votação...</div>
        )}
      </main>

      {/* --- MODAL DE USUÁRIO --- */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">
                {editingId ? "Editar Usuário" : "Novo Usuário"}
              </h3>
              <button onClick={() => setShowUserModal(false)}>
                <X size={24} className="text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleUserSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Nome
                </label>
                <input
                  required
                  type="text"
                  className="w-full border p-2 rounded"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  required
                  type="email"
                  className="w-full border p-2 rounded"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Senha {editingId && "(Deixe em branco para manter)"}
                </label>
                <input
                  type="password"
                  className="w-full border p-2 rounded"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Perfil
                </label>
                <select
                  className="w-full border p-2 rounded"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                >
                  <option value="user">Usuário Comum</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Foto
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setFormData({ ...formData, photo: e.target.files[0] })
                  }
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition"
              >
                Salvar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;

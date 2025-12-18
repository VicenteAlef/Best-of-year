import { useState, useEffect, useContext } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import { AuthContext } from "../context/AuthContext";
import { Check, AlertCircle, Trophy } from "lucide-react";

const Home = () => {
  const { user, setUser } = useContext(AuthContext); // Precisamos do setUser para atualizar o status de 'voted'
  const [categories, setCategories] = useState([]);
  const [myVotes, setMyVotes] = useState({}); // Formato: { categoryId: nomineeId }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (error) {
      console.error("Erro ao buscar categorias", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (categoryId, nominee) => {
    // 1. Regra: Não pode votar em si mesmo
    if (nominee.user_id === user.id) {
      alert("Você não pode votar em si mesmo! Escolha outro colega.");
      return;
    }

    // Registra o voto no estado local
    setMyVotes((prev) => ({
      ...prev,
      [categoryId]: nominee.nominee_id, // Importante: enviamos o ID da indicação, não do usuário
    }));
  };

  const handleSubmitVotes = async () => {
    // Transforma o objeto myVotes em array para a API
    const votesArray = Object.keys(myVotes).map((catId) => ({
      categoryId: parseInt(catId),
      nomineeId: myVotes[catId],
    }));

    try {
      await api.post("/votes", { votes: votesArray });

      // Atualiza o estado global do usuário para "Já votou"
      const updatedUser = { ...user, voted: true };
      setUser(updatedUser); // Atualiza no Contexto
      localStorage.setItem("user", JSON.stringify(updatedUser)); // Atualiza no Storage

      alert("Votos confirmados com sucesso!");
      window.scrollTo(0, 0); // Sobe a tela
    } catch (error) {
      alert(error.response?.data?.message || "Erro ao computar votos.");
    }
  };

  // Verifica se votou em TODAS as categorias disponíveis
  const allCategoriesVoted =
    categories.length > 0 && categories.every((cat) => myVotes[cat.id]);

  // --- TELA DE "JÁ VOTOU" ---
  // Se o usuário já votou (verificado pelo Contexto), mostramos o agradecimento
  if (user?.voted) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-[80vh] px-4 text-center">
          <div className="bg-green-100 p-6 rounded-full mb-6">
            <Trophy size={64} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Votos Confirmados!
          </h1>
          <p className="text-gray-600 text-lg max-w-md">
            Obrigado por participar do <strong>Melhores do Ano</strong>. Seus
            votos já foram computados. Aguarde a revelação dos resultados!
          </p>
        </div>
      </div>
    );
  }

  // --- TELA DE CARREGAMENTO ---
  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        Carregando...
      </div>
    );

  // --- TELA DE VOTAÇÃO ---
  return (
    <div className="min-h-screen bg-gray-100 pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-blue-900">
            Melhores do Ano
          </h1>
          <p className="text-gray-500 mt-2">
            Escolha os seus favoritos em cada categoria abaixo
          </p>
        </div>

        {categories.map((category) => (
          <section
            key={category.id}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2 flex items-center gap-2">
              {myVotes[category.id] ? (
                <Check className="text-green-500" />
              ) : (
                <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
              )}
              {category.title}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {category.nominees &&
                category.nominees.map((nominee) => {
                  const isMe = nominee.user_id === user.id;
                  const isSelected =
                    myVotes[category.id] === nominee.nominee_id;

                  return (
                    <div
                      key={nominee.nominee_id}
                      onClick={() =>
                        !isMe && handleSelect(category.id, nominee)
                      }
                      className={`
                      relative group rounded-lg overflow-hidden cursor-pointer transition-all duration-200 border-2
                      ${
                        isSelected
                          ? "border-green-500 shadow-lg scale-[1.02]"
                          : "border-transparent hover:border-blue-200 hover:shadow-md"
                      }
                      ${
                        isMe
                          ? "opacity-50 cursor-not-allowed grayscale"
                          : "bg-white"
                      }
                    `}
                    >
                      {/* Imagem (Aspect Ratio 4:5 aprox) */}
                      <div className="aspect-[4/5] w-full overflow-hidden bg-gray-200">
                        {nominee.photo ? (
                          <img
                            src={`http://localhost:3000${nominee.photo}`}
                            alt={nominee.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            Sem Foto
                          </div>
                        )}
                      </div>

                      {/* Overlay de Nome */}
                      <div
                        className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white`}
                      >
                        <p className="font-bold text-lg truncate">
                          {nominee.name}
                        </p>
                        {isMe && (
                          <span className="text-xs bg-gray-700 px-2 py-0.5 rounded text-white inline-block mt-1">
                            Você
                          </span>
                        )}
                        {isSelected && (
                          <span className="text-xs bg-green-500 px-2 py-0.5 rounded text-white inline-block mt-1 ml-2">
                            Selecionado
                          </span>
                        )}
                      </div>

                      {/* Checkbox Visual no Topo */}
                      {isSelected && (
                        <div className="absolute top-3 right-3 bg-green-500 text-white p-1 rounded-full shadow-lg z-10">
                          <Check size={20} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
            {/* Aviso se a categoria estiver vazia */}
            {(!category.nominees || category.nominees.length === 0) && (
              <p className="text-gray-400 italic">
                Nenhum candidato nesta categoria.
              </p>
            )}
          </section>
        ))}
      </main>

      {/* Barra Fixa de Confirmação */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            {!allCategoriesVoted && (
              <span className="text-orange-600 flex items-center gap-1 text-sm font-medium">
                <AlertCircle size={18} />
                Vote em todas as categorias para finalizar.
              </span>
            )}
          </div>
          <button
            onClick={handleSubmitVotes}
            disabled={!allCategoriesVoted}
            className={`
              px-8 py-3 rounded-lg font-bold text-lg transition-all duration-200
              ${
                allCategoriesVoted
                  ? "bg-green-600 hover:bg-green-700 text-white shadow-lg transform hover:-translate-y-1"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }
            `}
          >
            Confirmar Votos
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;

import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./contexts/useAuth";

import MainLayout from "./components/layouts/MainLayout";

import LoginPage from "./components/pages/login/LoginPage";
import HomePage from "./components/pages/home/HomePage";
import Alunos from "./components/pages/alunolist/Alunos";
import CreateAlunoPage from "./components/pages/alunoform/CreateAlunoPage";
import EditAlunoPage from "./components/pages/alunoform/EditAlunoPage";
import AlunoViewPage from "./components/pages/alunoview/AlunoViewPage";

import NewEstudoCasoPage from "./components/pages/estudodecaso/NewEstudoCasoPage";
import AddEstudoCasoPage from "./components/pages/estudodecaso/AddEstudoCasoPage";
import EditEstudoCasoPage from "./components/pages/estudodecaso/EditEstudoCasoPage";

import PlanejamentoAlunosPage from "./components/pages/planejamento/PlanejamentoAlunosPage";
import AlunoPlanejamentoPage from "./components/pages/planejamento/AlunoPlanejamentoPage";

import PlanoAcaoCreatePage from "./components/pages/planoacao/PlanoAcaoCreatePage";
import PlanoAcaoEditPage from "./components/pages/planoacao/PlanoAcaoEditPage";

import AddPeiPage from "./components/pages/pei/AddPeiPage";
import EditPeiPage from "./components/pages/pei/EditPeiPage";
import NewPeiPage from "./components/pages/pei/NewPeiPage";

import AddPeaPage from "./components/pages/pea/AddPeaPage";
import AddRaiPage from "./components/pages/rai/AddRaiPage";
import EditRaiPage from "./components/pages/rai/EditRaiPage";

import Cursos from "./components/pages/dadosacademicos/Cursos";
import CursoViewPage from "./components/pages/dadosacademicos/CursoViewPage";

import CreateCursoPage from "./components/pages/cursoform/CreateCursoPage";
import EditCursoPage from "./components/pages/cursoform/EditCursoPage";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function LoginRoute() {
  const { isAuthenticated, signIn, authError } = useAuth();

  return isAuthenticated ? (
    <Navigate to="/" replace />
  ) : (
    <LoginPage
      onAuthenticate={signIn}
      messages={authError ? { unexpectedError: authError } : {}}
    />
  );
}

function App() {
  const { isRestoring } = useAuth();

  if (isRestoring) {
    return (
      <main className="login-page" role="status" aria-live="polite">
        Verificando sessão...
      </main>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage />} />

        {/* Rotas de alunos */}
        <Route path="alunos" element={<Alunos />} />
        <Route path="alunos/novo" element={<CreateAlunoPage />} />
        <Route path="alunos/:matricula/editar" element={<EditAlunoPage />} />
        <Route path="alunos/:matricula" element={<AlunoViewPage />} />

        {/* Rotas de planejamento */}
        <Route
          path="planejamento/alunos"
          element={<PlanejamentoAlunosPage />}
        />
        <Route
          path="planejamento/alunos/:matricula"
          element={<AlunoPlanejamentoPage />}
        />

        {/* Rotas de criação de estudo de caso */}
        <Route
          path="planejamento/estudos-de-caso/novo"
          element={<NewEstudoCasoPage modo="criar" />}
        />
        <Route
          path="alunos/:matricula/estudo-caso/novo"
          element={<AddEstudoCasoPage modo="adicionar" />}
        />

        {/* Rota de edição de estudo de caso */}
        <Route
          path="alunos/:matricula/estudo-caso/:id/editar"
          element={<EditEstudoCasoPage modo="editar" />}
        />

        {/* Rotas do Plano de Ação */}
        <Route path="plano-acao/novo" element={<PlanoAcaoCreatePage />} />
        <Route path="plano-acao/editar/:id" element={<PlanoAcaoEditPage />} />
        <Route path="plano-acao/:id/editar" element={<PlanoAcaoEditPage />} />

        {/* PEI */}
        <Route path="planejamento/pei/novo" element={<NewPeiPage />} />
        <Route
          path="planejamento/alunos/:matricula/pei/novo"
          element={<AddPeiPage />}
        />
        <Route
          path="planejamento/alunos/:matricula/pei/:id/editar"
          element={<EditPeiPage />}
        />

        {/* Rotas do PEA */}
        <Route
          path="planejamento/alunos/:matricula/pei/:peiId/pea/novo"
          element={<AddPeaPage />}
        />

        {/* Dados Acadêmicos - Cursos */}
        <Route path="dados-academicos/cursos" element={<Cursos />} />
        <Route
          path="dados-academicos/cursos/novo"
          element={<CreateCursoPage />}
        />
        <Route
          path="dados-academicos/cursos/:id/editar"
          element={<EditCursoPage />}
        />
        <Route path="dados-academicos/cursos/:id" element={<CursoViewPage />} />

        {/* Rotas do RAI */}
        <Route
          path="planejamento/alunos/:matricula/pei/:peiId/pea/:peaId/rai/novo"
          element={<AddRaiPage />}
        />
        <Route
          path="planejamento/alunos/:matricula/pei/:peiId/pea/:peaId/rai/:raiId/editar"
          element={<EditRaiPage />}
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

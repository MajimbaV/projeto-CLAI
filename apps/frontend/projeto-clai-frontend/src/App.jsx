import { Route, Routes } from "react-router-dom";

import MainLayout from "./components/layouts/MainLayout";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import UnauthorizedRedirect from "./components/auth/UnauthorizedRedirect";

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
import EditPeaPage from "./components/pages/pea/EditPeaPage";
import AddRaiPage from "./components/pages/rai/AddRaiPage";
import EditRaiPage from "./components/pages/rai/EditRaiPage";

import Cursos from "./components/pages/dadosacademicos/Cursos";
import CursoViewPage from "./components/pages/dadosacademicos/CursoViewPage";

import CreateCursoPage from "./components/pages/cursoform/CreateCursoPage";
import EditCursoPage from "./components/pages/cursoform/EditCursoPage";
import LoginPage from "./components/pages/login/LoginPage";
import NotFoundPage from "./components/pages/notfound/NotFoundPage";
import GestaoAcessoPage from "./components/pages/usuariolist/GestaoAcessoPage";
import CreateUsuarioPage from "./components/pages/usuarioform/CreateUsuarioPage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedRedirect />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />

          {/* Rotas de Visualização dos Alunos */}
          <Route element={<ProtectedRoute />}>
            <Route path="alunos" element={<Alunos />} />
            <Route path="alunos/:matricula" element={<AlunoViewPage />} />
          </Route>

          {/* Rotas de Criação/Edição de Alunos */}
          <Route element={<ProtectedRoute allowedRoles={["CLAI_ADMIN", "CLAI_USER"]} />}>
            <Route path="alunos/novo" element={<CreateAlunoPage />} />
            <Route path="alunos/:matricula/editar" element={<EditAlunoPage />} />
          </Route>

          {/* Rotas de planejamento */}
          
          <Route element={<ProtectedRoute />}>
            <Route path="planejamento/alunos" element={<PlanejamentoAlunosPage />} />
            <Route path="planejamento/alunos/:matricula" element={<AlunoPlanejamentoPage />} />
          </Route>


          {/* Rotas de Criação/Edição dos Documentos */}
          <Route element={<ProtectedRoute allowedRoles={["CLAI_ADMIN", "CLAI_USER"]} />}>
            {/* Rotas do Estudo de Caso */}
            <Route path="planejamento/estudos-de-caso/novo" element={<NewEstudoCasoPage modo="criar" />} />
            <Route path="alunos/:matricula/estudo-caso/novo" element={<AddEstudoCasoPage modo="adicionar" />} />
            <Route path="alunos/:matricula/estudo-caso/:id/editar" element={<EditEstudoCasoPage modo="editar" />} />

            {/* Rotas do Plano de Ação */}
            <Route path="plano-acao/novo" element={<PlanoAcaoCreatePage />} />
            <Route path="plano-acao/editar/:id" element={<PlanoAcaoEditPage />} />
            <Route path="plano-acao/:id/editar" element={<PlanoAcaoEditPage />} />

            {/* Rotas do PEI */}
            <Route path="planejamento/pei/novo" element={<NewPeiPage />} />
            <Route path="planejamento/alunos/:matricula/pei/novo" element={<AddPeiPage />} />
            <Route path="planejamento/alunos/:matricula/pei/:id/editar" element={<EditPeiPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["CLAI_ADMIN", "CLAI_USER", "PROFESSOR"]} />}>
          {/* Rotas do PEA */}
            <Route path="planejamento/alunos/:matricula/pei/:peiId/pea/novo" element={<AddPeaPage />} />
            <Route path="planejamento/alunos/:matricula/pei/:peiId/pea/:peaId/editar" element={<EditPeaPage />} />
            <Route path="planejamento/pea/:id/editar" element={<EditPeaPage />} />

            {/* Rotas do RAI */}
            <Route path="planejamento/alunos/:matricula/pei/:peiId/pea/:peaId/rai/novo" element={<AddRaiPage />} />
            <Route path="planejamento/alunos/:matricula/pei/:peiId/pea/:peaId/rai/:raiId/editar" element={<EditRaiPage />} />
            <Route path="planejamento/rai/:id/editar" element={<EditRaiPage />} />
          </Route>

          {/* Dados Acadêmicos - Cursos */}
          <Route element={<ProtectedRoute allowedRoles={["CLAI_ADMIN"]} />}>
            <Route path="dados-academicos/cursos" element={<Cursos />} />
            <Route path="dados-academicos/cursos/novo" element={<CreateCursoPage />} />
            <Route path="dados-academicos/cursos/:id/editar" element={<EditCursoPage />} />
            <Route path="dados-academicos/cursos/:id" element={<CursoViewPage />} />
          </Route>

          {/* Gestão de Acesso - Usuários */}
          <Route element={<ProtectedRoute allowedRoles={["CLAI_ADMIN"]} />}>
            <Route path="usuarios" element={<GestaoAcessoPage />} />
            <Route path="usuarios/novo" element={<CreateUsuarioPage />} />
          </Route>

        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;

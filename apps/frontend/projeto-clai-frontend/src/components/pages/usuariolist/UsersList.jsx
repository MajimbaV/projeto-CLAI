import { useState } from 'react';
import {
    HiChevronLeft,
    HiChevronRight,
    HiOutlineArchive,
    HiOutlineCheck,
    HiOutlineTrash
} from 'react-icons/hi';
import { USUARIO_ROLES } from '../../../constants/usuarioRoles';
import { useGetUsuarios } from '../../../hooks/usuario/useGetUsuarios';
import './UsersList.css';

const PAGE_SIZE = 20;
const FETCH_SIZE = 1000;
const DEFAULT_SORT = 'nome,asc';

const rolesByValue = new Map(
    USUARIO_ROLES.map((role) => [role.value, role])
);

function UsersList({ onAdd, onDesativar, onAtivar, onDelete }) {
    const [page, setPage] = useState(1);
    const [tabAtual, setTabAtual] = useState('ativos');
    const { data, isLoading, isError, isFetching } = useGetUsuarios({
        page: 1,
        size: FETCH_SIZE,
        sort: DEFAULT_SORT
    });

    const todosUsuarios = Array.isArray(data?.content) ? data.content : [];
    const usuariosFiltrados = todosUsuarios.filter((usuario) =>
        tabAtual === 'ativos'
            ? usuario.statusAtivo !== false
            : usuario.statusAtivo === false
    );
    const totalUsuarios = usuariosFiltrados.length;
    const totalPaginas = Math.ceil(totalUsuarios / PAGE_SIZE);
    const currentPage = totalPaginas > 0 ? Math.min(page, totalPaginas) : 1;
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const usuarios = usuariosFiltrados.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    function handleTabChange(tab) {
        if (tab === tabAtual) {
            return;
        }

        setTabAtual(tab);
        setPage(1);
    }

    function handlePageChange(nextPage) {
        if (
            nextPage < 1 ||
            nextPage > totalPaginas ||
            nextPage === currentPage
        ) {
            return;
        }

        setPage(nextPage);
    }

    function renderRoles(roles) {
        if (!Array.isArray(roles) || roles.length === 0) {
            return <span className="usuario-no-roles">Sem papéis informados</span>;
        }

        return (
            <div className="usuario-role-list">
                {roles.map((role, index) => {
                    const roleInfo = rolesByValue.get(role);

                    return (
                        <span
                            key={`${String(role)}-${index}`}
                            className="usuario-role-badge"
                            title={roleInfo?.description}
                        >
                            {roleInfo?.label ?? 'Papel não reconhecido'}
                        </span>
                    );
                })}
            </div>
        );
    }

    function renderStatus(statusAtivo) {
        if (typeof statusAtivo !== 'boolean') {
            return (
                <span className="usuario-status-unavailable">
                    Não informado
                </span>
            );
        }

        return (
            <span
                className={`usuario-status-badge ${
                    statusAtivo
                        ? 'usuario-status-active'
                        : 'usuario-status-inactive'
                }`}
            >
                <span className="usuario-status-dot" aria-hidden="true" />
                {statusAtivo ? 'Ativo' : 'Inativo'}
            </span>
        );
    }

    return (
        <section className="usuario-list" aria-labelledby="usuario-list-title">
            <div className="usuario-list-header">
                <h2 id="usuario-list-title" className="usuario-list-title">
                    Usuários
                </h2>
                <button
                    type="button"
                    className="usuario-btn-add"
                    onClick={onAdd}
                >
                    Adicionar usuário
                </button>
            </div>

            <div
                className="usuario-card"
                aria-busy={isLoading || isFetching}
            >
                {isLoading ? (
                    <p className="usuario-loading-message" role="status">
                        Carregando usuários...
                    </p>
                ) : isError ? (
                    <p className="usuario-error-message" role="alert">
                        Não foi possível carregar os usuários.
                    </p>
                ) : (
                    <>
                        <div
                            className="usuario-filters"
                            role="tablist"
                            aria-label="Filtrar usuários por status"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={tabAtual === 'ativos'}
                                onClick={() => handleTabChange('ativos')}
                                className={
                                    tabAtual === 'ativos' ? 'btn-ativo' : ''
                                }
                            >
                                Ativos
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={tabAtual === 'inativos'}
                                onClick={() => handleTabChange('inativos')}
                                className={
                                    tabAtual === 'inativos' ? 'btn-ativo' : ''
                                }
                            >
                                Inativos
                            </button>
                        </div>

                        <div className="usuario-table-scroll">
                            <table className="usuario-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Usuário</th>
                                        <th scope="col">Papéis</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usuarios.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="usuario-empty-message"
                                            >
                                                {tabAtual === 'ativos'
                                                    ? 'Nenhum usuário ativo encontrado.'
                                                    : 'Nenhum usuário inativo encontrado.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        usuarios.map((usuario) => (
                                            <tr key={usuario.id}>
                                                <td>
                                                    <div className="usuario-info">
                                                        <span className="usuario-name">
                                                            {usuario.usuarioNome ||
                                                                'Nome não informado'}
                                                        </span>
                                                        <span className="usuario-email">
                                                            {usuario.usuarioEmail ||
                                                                'E-mail não informado'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    {renderRoles(usuario.roles)}
                                                </td>
                                                <td>
                                                    {renderStatus(
                                                        usuario.statusAtivo
                                                    )}
                                                </td>
                                                <td>
                                                    <div className="usuario-action-buttons">
                                                        {tabAtual ===
                                                        'ativos' ? (
                                                            <button
                                                                type="button"
                                                                title="Desativar usuário"
                                                                aria-label={`Desativar ${usuario.usuarioNome || usuario.usuarioEmail || 'usuário'}`}
                                                                onClick={() =>
                                                                    onDesativar?.(
                                                                        usuario
                                                                    )
                                                                }
                                                            >
                                                                <HiOutlineArchive
                                                                    className="usuario-action-icon usuario-archive-icon"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    title="Ativar usuário"
                                                                    aria-label={`Ativar ${usuario.usuarioNome || usuario.usuarioEmail || 'usuário'}`}
                                                                    onClick={() =>
                                                                        onAtivar?.(
                                                                            usuario
                                                                        )
                                                                    }
                                                                >
                                                                    <HiOutlineCheck
                                                                        className="usuario-action-icon"
                                                                        aria-hidden="true"
                                                                    />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    title="Deletar usuário"
                                                                    aria-label={`Deletar ${usuario.usuarioNome || usuario.usuarioEmail || 'usuário'}`}
                                                                    onClick={() =>
                                                                        onDelete?.(
                                                                            usuario
                                                                        )
                                                                    }
                                                                >
                                                                    <HiOutlineTrash
                                                                        className="usuario-action-icon usuario-delete-icon"
                                                                        aria-hidden="true"
                                                                    />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="usuario-table-footer">
                            <span className="usuario-footer-info">
                                Total de usuários: {totalUsuarios}
                            </span>

                            {totalPaginas > 0 && (
                                <nav
                                    className="usuario-pagination"
                                    aria-label="Paginação de usuários"
                                >
                                    <button
                                        type="button"
                                        className="usuario-page-btn"
                                        onClick={() =>
                                            handlePageChange(currentPage - 1)
                                        }
                                        disabled={currentPage <= 1}
                                        aria-label="Página anterior"
                                    >
                                        <HiChevronLeft
                                            className="usuario-page-icon"
                                            aria-hidden="true"
                                        />
                                    </button>

                                    {Array.from(
                                        { length: totalPaginas },
                                        (_, index) => index + 1
                                    ).map((pageNumber) => (
                                        <button
                                            key={pageNumber}
                                            type="button"
                                            className={`usuario-page-btn ${
                                                currentPage === pageNumber
                                                    ? 'active'
                                                    : ''
                                            }`}
                                            onClick={() =>
                                                handlePageChange(pageNumber)
                                            }
                                            disabled={
                                                currentPage === pageNumber
                                            }
                                            aria-current={
                                                currentPage === pageNumber
                                                    ? 'page'
                                                    : undefined
                                            }
                                            aria-label={`Página ${pageNumber}`}
                                        >
                                            {pageNumber}
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        className="usuario-page-btn"
                                        onClick={() =>
                                            handlePageChange(currentPage + 1)
                                        }
                                        disabled={currentPage >= totalPaginas}
                                        aria-label="Próxima página"
                                    >
                                        <HiChevronRight
                                            className="usuario-page-icon"
                                            aria-hidden="true"
                                        />
                                    </button>
                                </nav>
                            )}
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}

export default UsersList;

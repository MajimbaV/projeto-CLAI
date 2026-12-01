import { useState } from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { USUARIO_ROLES } from '../../../constants/usuarioRoles';
import { useGetUsuarios } from '../../../hooks/usuario/useGetUsuarios';
import './UsersList.css';

const PAGE_SIZE = 20;
const DEFAULT_SORT = 'nome,asc';

const rolesByValue = new Map(
    USUARIO_ROLES.map((role) => [role.value, role])
);

function UsersList({ onAdd }) {
    const [page, setPage] = useState(1);
    const { data, isLoading, isError, isPlaceholderData } = useGetUsuarios({
        page,
        size: PAGE_SIZE,
        sort: DEFAULT_SORT
    });

    const usuarios = Array.isArray(data?.content) ? data.content : [];
    const totalUsuarios = data?.totalElements ?? 0;
    const totalPaginas = data?.totalPages ?? 0;
    const isChangingPage = isPlaceholderData;

    function handlePageChange(nextPage) {
        if (
            isChangingPage ||
            nextPage < 1 ||
            nextPage > totalPaginas ||
            nextPage === page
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
                aria-busy={isLoading || isChangingPage}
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
                        <div className="usuario-table-scroll">
                            <table className="usuario-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Usuário</th>
                                        <th scope="col">Papéis</th>
                                        <th scope="col">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isChangingPage ? (
                                        <tr>
                                            <td
                                                colSpan={3}
                                                className="usuario-loading-message"
                                            >
                                                <span role="status">
                                                    Carregando página {page}...
                                                </span>
                                            </td>
                                        </tr>
                                    ) : usuarios.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={3}
                                                className="usuario-empty-message"
                                            >
                                                Nenhum usuário foi cadastrado.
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
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="usuario-table-footer">
                            {!isChangingPage && (
                                <span className="usuario-footer-info">
                                    Total de usuários: {totalUsuarios}
                                </span>
                            )}

                            {totalPaginas > 0 && (
                                <nav
                                    className="usuario-pagination"
                                    aria-label="Paginação de usuários"
                                >
                                    <button
                                        type="button"
                                        className="usuario-page-btn"
                                        onClick={() =>
                                            handlePageChange(page - 1)
                                        }
                                        disabled={
                                            page <= 1 || isChangingPage
                                        }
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
                                                page === pageNumber
                                                    ? 'active'
                                                    : ''
                                            }`}
                                            onClick={() =>
                                                handlePageChange(pageNumber)
                                            }
                                            disabled={
                                                isChangingPage ||
                                                page === pageNumber
                                            }
                                            aria-current={
                                                page === pageNumber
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
                                            handlePageChange(page + 1)
                                        }
                                        disabled={
                                            page >= totalPaginas ||
                                            isChangingPage
                                        }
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

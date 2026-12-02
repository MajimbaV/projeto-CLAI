import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UsersList from './UsersList';
import { useDesativarUsuario } from '../../../hooks/usuario/useDesativarUsuario';
import { useAtivarUsuario } from '../../../hooks/usuario/useAtivarUsuario';
import { useDeleteUsuario } from '../../../hooks/usuario/useDeleteUsuario';
import { useToast } from '../../../hooks/useToast';
import { getApiErrorMessage } from '../../../utils/apiErrors';
import { ConfirmModal } from '../../modal/confirmationDialog/ConfirmModal';

function GestaoAcessoPage() {
    const navigate = useNavigate();
    const { mutate: desativarUsuario } = useDesativarUsuario();
    const { mutate: ativarUsuario } = useAtivarUsuario();
    const { mutate: deleteUsuario } = useDeleteUsuario();

    const [modalDesativacaoAberto, setModalDesativacaoAberto] = useState(false);
    const [modalAtivacaoAberto, setModalAtivacaoAberto] = useState(false);
    const [modalDelecaoAberto, setModalDelecaoAberto] = useState(false);
    const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);

    const { success: showSuccessToast, error: showErrorToast } = useToast();

    function handleSolicitarDesativacao(usuario) {
        setUsuarioSelecionado(usuario);
        setModalDesativacaoAberto(true);
    }

    function handleConfirmarDesativacao() {
        if (usuarioSelecionado?.usuarioEmail) {
            desativarUsuario(usuarioSelecionado.usuarioEmail, {
                onSuccess: () => {
                    showSuccessToast('Usuário desativado com sucesso!');
                },
                onError: (error) => {
                    showErrorToast(
                        `Erro ao desativar o usuário: ${getApiErrorMessage(error, {
                            fallback: 'Erro desconhecido.',
                            notFoundMessage: 'Usuário não encontrado.'
                        })}`
                    );
                }
            });
        } else {
            showErrorToast('E-mail do usuário não informado.');
        }

        setModalDesativacaoAberto(false);
        setUsuarioSelecionado(null);
    }

    function handleCancelarDesativacao() {
        setModalDesativacaoAberto(false);
        setUsuarioSelecionado(null);
    }

    function handleSolicitarAtivacao(usuario) {
        setUsuarioSelecionado(usuario);
        setModalAtivacaoAberto(true);
    }

    function handleConfirmarAtivacao() {
        if (usuarioSelecionado?.usuarioEmail) {
            ativarUsuario(usuarioSelecionado.usuarioEmail, {
                onSuccess: () => {
                    showSuccessToast('Usuário ativado com sucesso!');
                },
                onError: (error) => {
                    showErrorToast(
                        `Erro ao ativar o usuário: ${getApiErrorMessage(error, {
                            fallback: 'Erro desconhecido.',
                            notFoundMessage: 'Usuário não encontrado.'
                        })}`
                    );
                }
            });
        } else {
            showErrorToast('E-mail do usuário não informado.');
        }

        setModalAtivacaoAberto(false);
        setUsuarioSelecionado(null);
    }

    function handleCancelarAtivacao() {
        setModalAtivacaoAberto(false);
        setUsuarioSelecionado(null);
    }

    function handleSolicitarDelecao(usuario) {
        setUsuarioSelecionado(usuario);
        setModalDelecaoAberto(true);
    }

    function handleConfirmarDelecao() {
        if (usuarioSelecionado?.usuarioEmail) {
            deleteUsuario(usuarioSelecionado.usuarioEmail, {
                onSuccess: () => {
                    showSuccessToast('Usuário deletado com sucesso!');
                },
                onError: (error) => {
                    showErrorToast(
                        `Erro ao deletar o usuário: ${getApiErrorMessage(error, {
                            fallback: 'Erro desconhecido.',
                            notFoundMessage: 'Usuário não encontrado.'
                        })}`
                    );
                }
            });
        } else {
            showErrorToast('E-mail do usuário não informado.');
        }

        setModalDelecaoAberto(false);
        setUsuarioSelecionado(null);
    }

    function handleCancelarDelecao() {
        setModalDelecaoAberto(false);
        setUsuarioSelecionado(null);
    }

    const nomeOuEmailSelecionado =
        usuarioSelecionado?.usuarioNome || usuarioSelecionado?.usuarioEmail;

    return (
        <>
            <h1>Gestão de Acesso</h1>
            <p>Gerencie os usuários e seus níveis de acesso ao sistema.</p>
            <UsersList
                onAdd={() => navigate('/usuarios/novo')}
                onDesativar={handleSolicitarDesativacao}
                onAtivar={handleSolicitarAtivacao}
                onDelete={handleSolicitarDelecao}
            />

            <ConfirmModal
                isOpen={modalDesativacaoAberto}
                title="Desativar Usuário"
                message={`Tem certeza que deseja desativar o usuário ${nomeOuEmailSelecionado}?`}
                confirmText="Desativar"
                cancelText="Cancelar"
                onConfirm={handleConfirmarDesativacao}
                onCancel={handleCancelarDesativacao}
            />

            <ConfirmModal
                isOpen={modalAtivacaoAberto}
                title="Ativar Usuário"
                message={`Tem certeza que deseja ativar o usuário ${nomeOuEmailSelecionado}?`}
                confirmText="Ativar"
                cancelText="Cancelar"
                onConfirm={handleConfirmarAtivacao}
                onCancel={handleCancelarAtivacao}
            />

            <ConfirmModal
                isOpen={modalDelecaoAberto}
                title="Deletar Usuário"
                message={`Tem certeza que deseja deletar permanentemente o usuário ${nomeOuEmailSelecionado}?`}
                confirmText="Deletar"
                cancelText="Cancelar"
                onConfirm={handleConfirmarDelecao}
                onCancel={handleCancelarDelecao}
            />
        </>
    );
}

export default GestaoAcessoPage;

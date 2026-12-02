import { useNavigate } from 'react-router-dom';
import UsersList from './UsersList';

function GestaoAcessoPage() {
    const navigate = useNavigate();

    return (
        <>
            <h1>Gestão de Acesso</h1>
            <p>Gerencie os usuários e seus níveis de acesso ao sistema.</p>
            <UsersList onAdd={() => navigate('/usuarios/novo')} />
        </>
    );
}

export default GestaoAcessoPage;

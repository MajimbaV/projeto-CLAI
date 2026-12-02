import api from './api';

export async function getUsuarios({ page = 0, size = 20, sort = 'nome,asc' } = {}) {
    const response = await api.get('/usuarios', {
        params: {
            page,
            size,
            sort
        }
    });
    return response.data;
}

export async function postUsuario(data) {
    const response = await api.post('/usuarios', data);
    return response.data;
}

export async function desativarUsuario(email) {
    const response = await api.delete(`/usuarios/email/${email}`);
    return response.data;
}

export async function ativarUsuario(email) {
    const response = await api.patch(`/usuarios/email/${email}/ativar`);
    return response.data;
}

export async function deleteUsuario(email) {
    const response = await api.delete(`/usuarios/email/${email}/apagar`);
    return response.data;
}

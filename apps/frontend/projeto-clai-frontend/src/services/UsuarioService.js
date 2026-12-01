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

import api from './api';

export async function postRAI(data) {
    const response = await api.post('/rais', data);
    return response.data;
}

export async function getRais({ page = 0, size = 20, sort = 'id,asc', filters = {} } = {}) {
    const filtros = Object.fromEntries(
        Object.entries(filters).filter(
            ([, value]) => value !== '' && value !== null && value !== undefined,
        ),
    );
    const response = await api.get('/rais', {
        params: { page, size, sort, ...filtros },
    });
    return response.data;
}

export async function getRaiById(id) {
    const response = await api.get(`/rais/${id}`);
    return response.data;
}

export async function putRai(id, data) {
    const response = await api.put(`/rais/${id}`, data);
    return response.data;
}

export async function desativarRai(id) {
    const response = await api.delete(`/rais/${id}`);
    return response.data;
}

export async function ativarRai(id) {
    const response = await api.patch(`/rais/${id}/ativar`);
    return response.data;
}

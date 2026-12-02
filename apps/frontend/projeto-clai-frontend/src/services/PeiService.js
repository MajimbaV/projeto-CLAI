import api from './api'

export async function postPei(data) {
    const response = await api.post('/peis', data);
    return response.data;
}

export async function getPeis({ page = 0, size = 20, sort = 'id,asc', filters = {} } = {}) {
    const cleanFilters = {};

    for (const [key, value] of Object.entries(filters || {})) {
        if (value !== "" && value !== null && value !== undefined) {
            cleanFilters[key] = value;
        }
    }

    const response = await api.get('/peis', { params: { page, size, sort, ...cleanFilters } });
    return response.data;
}

export async function getPeiById(id) {
    const response = await api.get(`/peis/${id}`);
    return response.data;
}

export async function putPei(id, data) {
    const response = await api.put(`/peis/${id}`, data);
    return response.data;
}

export async function desativarPei(id) {
    const response = await api.delete(`/peis/${id}`);
    return response.data;
}

export async function ativarPei(id) {
    const response = await api.patch(`/peis/${id}/ativar`);
    return response.data;
}
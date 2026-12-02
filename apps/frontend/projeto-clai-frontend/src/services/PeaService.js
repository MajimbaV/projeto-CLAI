import api from './api';

export async function getPeas({ page = 0, size = 10, sort = 'componenteCurricular,asc', filters = {} } = {}) {
    const cleanFilters = {};

    for (const [key, value] of Object.entries(filters || {})) {
        if (value !== "" && value !== null && value !== undefined) {
            cleanFilters[key] = value;
        }
    }

    const response = await api.get('/peas', {
        params: {
            page,
            size,
            sort,
            ...cleanFilters
        }
    });
    return response.data;
}

export async function getPeaById(id) {
    const response = await api.get(`/peas/${id}`);
    return response.data;
}

export async function postPea(data) {
    const response = await api.post('/peas', data);
    return response.data;
}

export async function putPea(id, data) {
    const response = await api.put(`/peas/${id}`, data);
    return response.data;
}

export async function desativarPea(id) {
    const response = await api.delete(`/peas/${id}`);
    return response.data;
}

export async function ativarPea(id) {
    const response = await api.patch(`/peas/${id}/ativar`);
    return response.data;
}


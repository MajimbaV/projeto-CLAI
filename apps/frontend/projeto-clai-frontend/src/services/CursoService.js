import api from './api';

const FILTER_KEYS = [
    'nomeCurso',
    'modalidade',
    'nivelEnsino',
    'turno',
    'statusAtivo',
];

function normalizeFilters(filters = {}) {
    return FILTER_KEYS.reduce((params, key) => {
        const value = filters[key];

        if (value !== '' && value !== null && value !== undefined) {
            params[key] = value;
        }

        return params;
    }, {});
}

export async function getCursos({ page = 0, size = 10, sort = 'nomeCurso,asc', filters = {} } = {}) {
    const response = await api.get('/cursos', {
        params: {
            page,
            size,
            sort,
            ...normalizeFilters(filters),
        }
    });
    return response.data;
}

export async function getCursoById(id) {
    const response = await api.get(`/cursos/${id}`);
    return response.data;
}

export async function getCursoBySigla(sigla) {
    const response = await api.get(`/cursos/sigla/${sigla}`);
    return response.data;
}

export async function postCurso(data) {
    const response = await api.post('/cursos', data);
    return response.data;
}

export async function putCurso(id, data) {
    const response = await api.put(`/cursos/${id}`, data);
    return response.data;
}

export async function deleteCurso(id) {
    const response = await api.delete(`/cursos/${id}`);
    return response.data;
}

export async function ativarCurso(id) {
    const response = await api.patch(`/cursos/${id}/ativar`);
    return response.data;
}

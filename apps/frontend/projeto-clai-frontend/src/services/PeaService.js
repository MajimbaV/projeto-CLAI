import api from './api';

export async function getPeas({page = 0, size = 10, sort = 'componenteCurricular,asc ', filters} = {}){
    for (const key in filters) {
        if (filters[key] === "" || filters[key] === null || filters[key] === undefined) {
            delete filters[key];
        }
    }

    const response = await api.get('/cursos', {
        params: {
            page,
            size,
            sort,
            ...filters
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


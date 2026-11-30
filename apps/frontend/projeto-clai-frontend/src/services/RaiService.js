import api from './api';

export async function postRAI(data) {
    const response = await api.post('/rais', data);
    return response.data;
}

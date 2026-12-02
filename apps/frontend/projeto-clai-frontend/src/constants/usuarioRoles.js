export const USUARIO_ROLES = [
    {
        value: 'CLAI_ADMIN',
        label: 'CLAI (Administrador)',
        description: 'Representa a coordenação da CLAI e pessoas com acesso total ao sistema.'
    },
    {
        value: 'CLAI_USER',
        label: 'CLAI (Usuário)',
        description: 'Representa usuários da equipe CLAI com permissões de leitura, criação e atualização de alunos e documentos, conforme a matriz de autorização do backend.'
    },
    {
        value: 'PROFESSOR',
        label: 'Professores',
        description: 'Pode consultar alunos, Estudos de Caso e PEIs; criar PEAs; e consultar, atualizar e desativar somente PEAs e RAIs criados por ele.'
    },
    {
        value: 'USER_GERAL',
        label: 'Outros usuários',
        description: 'Pode somente consultar alunos e documentos associados.'
    }
];

// Middleware de validação para dados de entrada

export function validateMemberData(data) {
  const errors = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('Nome é obrigatório e deve ser uma string');
  }

  if (data.gender && !['masculino', 'feminino', 'outro'].includes(data.gender)) {
    errors.push('Gênero inválido');
  }

  if (data.birthDate && isNaN(new Date(data.birthDate).getTime())) {
    errors.push('Data de nascimento inválida');
  }

  if (data.deathDate && isNaN(new Date(data.deathDate).getTime())) {
    errors.push('Data de morte inválida');
  }

  if (data.parents && !Array.isArray(data.parents)) {
    errors.push('Parents deve ser um array');
  }

  if (data.spouses && !Array.isArray(data.spouses)) {
    errors.push('Spouses deve ser um array');
  }

  if (data.siblings && !Array.isArray(data.siblings)) {
    errors.push('Siblings deve ser um array');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function sanitizeMemberData(data) {
  return {
    id: data.id || require('crypto').randomUUID(),
    name: (data.name || '').trim(),
    gender: data.gender || '',
    birthDate: data.birthDate || '',
    deathDate: data.deathDate || '',
    photoUrl: data.photoUrl || '',
    photoPublicId: data.photoPublicId || '',
    parents: Array.isArray(data.parents) ? data.parents : [],
    spouses: Array.isArray(data.spouses) ? data.spouses : [],
    siblings: Array.isArray(data.siblings) ? data.siblings : [],
    position: data.position || { x: 0, y: 0 },
  };
}

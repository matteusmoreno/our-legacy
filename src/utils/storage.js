// src/utils/storage.js
// A URL será o caminho relativo para as funções serverless da Vercel
const API_URL = '/api/family';

// Fallback para dados mock em desenvolvimento
const MOCK_DATA_URL = '/mock-data.json';

// Em desenvolvimento, usamos sessionStorage para manter dados criados durante a sessão
const DEV_DATA_KEY = 'our-legacy-dev-members';

const getDevMembers = () => {
  try {
    const stored = sessionStorage.getItem(DEV_DATA_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const setDevMembers = (members) => {
  try {
    sessionStorage.setItem(DEV_DATA_KEY, JSON.stringify(members));
  } catch (e) {
    console.warn('Erro ao salvar no sessionStorage:', e);
  }
};

export const getFamilyData = async () => {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    const data = await res.json();
    return data;
  } catch (error) {
    console.warn('Erro ao buscar dados da API, usando mock data:', error);
    // Fallback para dados mock em desenvolvimento
    try {
      const mockRes = await fetch(MOCK_DATA_URL);
      const mockData = await mockRes.json();
      
      // Mescla com dados criados em dev
      const devMembers = getDevMembers();
      const mergedData = [...mockData, ...devMembers];
      
      return {
        success: true,
        data: mergedData,
        count: mergedData.length
      };
    } catch (mockError) {
      console.error('Erro ao carregar mock data:', mockError);
      return {
        success: false,
        data: [],
        error: 'Falha ao carregar dados'
      };
    }
  }
};

export const saveFamilyMember = async (member) => {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(member)
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    console.log('✓ Membro salvo com sucesso na API:', data);
    return data;
  } catch (error) {
    console.warn('⚠️ API indisponível em dev, salvando em sessionStorage...', error);
    
    // Em desenvolvimento, adiciona ao sessionStorage
    try {
      const devMembers = getDevMembers();
      devMembers.push(member);
      setDevMembers(devMembers);
      
      console.log('✓ Membro adicionado em modo desenvolvimento (sessionStorage):', member);
      return {
        success: true,
        data: member,
        message: 'Membro adicionado em modo desenvolvimento'
      };
    } catch (fallbackError) {
      console.error('✗ Erro ao simular salvação:', fallbackError);
      throw new Error('Falha ao salvar membro em dev');
    }
  }
};

export const updateFamilyMember = async (id, updatedData) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    console.log('✓ Membro atualizado com sucesso na API:', data);
    return data;
  } catch (error) {
    console.warn('⚠️ API indisponível em dev, atualizando em sessionStorage...', error);
    
    // Em desenvolvimento, atualiza no sessionStorage se o membro foi criado em dev
    try {
      const devMembers = getDevMembers();
      const memberIndex = devMembers.findIndex(m => m.id === id);
      if (memberIndex >= 0) {
        devMembers[memberIndex] = { ...devMembers[memberIndex], ...updatedData };
        setDevMembers(devMembers);
        console.log('✓ Membro atualizado em modo desenvolvimento (sessionStorage):', devMembers[memberIndex]);
        return {
          success: true,
          data: devMembers[memberIndex],
          message: 'Membro atualizado em modo desenvolvimento'
        };
      }
      // Se o membro não está em devMembers, é um membro do mock data - apenas retorna sucesso silenciosamente
      console.log('ℹ️ Membro de mock data, ignorando atualização em dev');
      return {
        success: true,
        data: updatedData,
        message: 'Membro de mock data - ignoring'
      };
    } catch (fallbackError) {
      console.error('✗ Erro ao simular atualização:', fallbackError);
      throw new Error('Falha ao atualizar membro em dev');
    }
  }
};

export const deleteFamilyMember = async (id) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    console.log('✓ Membro deletado com sucesso na API:', data);
    return data;
  } catch (error) {
    console.warn('⚠️ API indisponível em dev, deletando em sessionStorage...', error);
    
    // Em desenvolvimento, deleta no sessionStorage
    try {
      const devMembers = getDevMembers();
      const memberIndex = devMembers.findIndex(m => m.id === id);
      if (memberIndex >= 0) {
        const deletedMember = devMembers[memberIndex];
        devMembers.splice(memberIndex, 1);
        
        // Remove referências de outros membros
        devMembers.forEach(member => {
          if (member.parents?.includes(id)) {
            member.parents = member.parents.filter(p => p !== id);
          }
          if (member.spouses?.includes(id)) {
            member.spouses = member.spouses.filter(s => s !== id);
          }
          if (member.siblings?.includes(id)) {
            member.siblings = member.siblings.filter(s => s !== id);
          }
        });
        
        setDevMembers(devMembers);
        console.log('✓ Membro deletado em modo desenvolvimento (sessionStorage):', deletedMember);
        return {
          success: true,
          data: deletedMember,
          message: 'Membro deletado em modo desenvolvimento'
        };
      }
      throw new Error('Membro não encontrado');
    } catch (fallbackError) {
      console.error('✗ Erro ao simular deleção:', fallbackError);
      throw new Error('Falha ao deletar membro em dev');
    }
  }
};

// Mantemos as mesmas assinaturas, mas como funções async
export const addRelationship = async (sourceId, targetId, relationType) => {
  const response = await getFamilyData();
  const data = response.data || (Array.isArray(response) ? response : []);
  
  // Lógica de atualização local para ser enviada via PUT
  const updatedData = data.map(member => {
    if (member.id === sourceId) {
      if (relationType === 'parent' && !member.parents?.includes(targetId)) return { ...member, parents: [...(member.parents || []), targetId] };
      if (relationType === 'spouse' && !member.spouses?.includes(targetId)) return { ...member, spouses: [...(member.spouses || []), targetId] };
    }
    if (member.id === targetId) {
      if (relationType === 'child' && !member.parents?.includes(sourceId)) return { ...member, parents: [...(member.parents || []), sourceId] };
      if (relationType === 'spouse' && !member.spouses?.includes(sourceId)) return { ...member, spouses: [...(member.spouses || []), sourceId] };
    }
    return member;
  });
  
  // Envia as mudanças para o banco
  for (const m of updatedData) {
    await updateFamilyMember(m.id, m);
  }
};

export const removeRelationship = async (sourceId, targetId) => {
  const response = await getFamilyData();
  const data = response.data || (Array.isArray(response) ? response : []);
  
  // Remove de ambos os lados
  const updatedData = data.map(member => {
    if (member.id === sourceId) {
      return {
        ...member,
        parents: member.parents?.filter(id => id !== targetId) || [],
        spouses: member.spouses?.filter(id => id !== targetId) || [],
        siblings: member.siblings?.filter(id => id !== targetId) || []
      };
    }
    if (member.id === targetId) {
      return {
        ...member,
        parents: member.parents?.filter(id => id !== sourceId) || [],
        spouses: member.spouses?.filter(id => id !== sourceId) || [],
        siblings: member.siblings?.filter(id => id !== sourceId) || []
      };
    }
    return member;
  });
  
  // Envia as mudanças para o banco
  for (const m of updatedData) {
    await updateFamilyMember(m.id, m);
  }
};

export const updateNodePosition = async (memberId, position) => {
  const response = await getFamilyData();
  const data = response.data || (Array.isArray(response) ? response : []);
  const member = data.find(m => m.id === memberId);
  
  if (member) {
    await updateFamilyMember(memberId, {
      ...member,
      position
    });
  }
};

export const saveAllPositions = async (nodes) => {
  // Salva as posições de todos os nós
  const response = await getFamilyData();
  const data = response.data || (Array.isArray(response) ? response : []);
  
  for (const node of nodes) {
    const member = data.find(m => m.id === node.id);
    
    if (member) {
      await updateFamilyMember(node.id, {
        ...member,
        position: node.position
      });
    }
  }
};
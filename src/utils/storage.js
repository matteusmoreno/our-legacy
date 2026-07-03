import defaultData from '../data/family.json';

const STORAGE_KEY = '@our-legacy:family-data';

export const getFamilyData = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(data);
};

export const saveFamilyMember = (newMember) => {
  const currentData = getFamilyData();
  const updatedData = [...currentData, newMember];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
};

export const updateFamilyMember = (id, updatedMemberData) => {
  const currentData = getFamilyData();
  const updatedData = currentData.map(member => 
    member.id === id ? { ...member, ...updatedMemberData } : member
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
};

export const deleteFamilyMember = (id) => {
  const currentData = getFamilyData();
  let updatedData = currentData.filter(member => member.id !== id);
  updatedData = updatedData.map(member => ({
    ...member,
    parents: (member.parents || []).filter(parentId => parentId !== id),
    spouses: (member.spouses || []).filter(spouseId => spouseId !== id),
    siblings: (member.siblings || []).filter(siblingId => siblingId !== id)
  }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
};

// ================= NOVAS FUNÇÕES DE PARENTESCO =================

export const addRelationship = (sourceId, targetId, relationType) => {
  const data = getFamilyData();
  const updatedData = data.map(member => {
    const parents = member.parents || [];
    const spouses = member.spouses || [];
    const siblings = member.siblings || [];

    // Se quem eu arrastei (Source) está sendo atualizado:
    if (member.id === sourceId) {
      if (relationType === 'parent' && !parents.includes(targetId)) return { ...member, parents: [...parents, targetId] };
      if (relationType === 'spouse' && !spouses.includes(targetId)) return { ...member, spouses: [...spouses, targetId] };
      if (relationType === 'sibling' && !siblings.includes(targetId)) return { ...member, siblings: [...siblings, targetId] };
    }
    // Se quem recebeu a linha (Target) está sendo atualizado:
    if (member.id === targetId) {
      if (relationType === 'child' && !parents.includes(sourceId)) return { ...member, parents: [...parents, sourceId] };
      if (relationType === 'spouse' && !spouses.includes(sourceId)) return { ...member, spouses: [...spouses, sourceId] };
      if (relationType === 'sibling' && !siblings.includes(sourceId)) return { ...member, siblings: [...siblings, sourceId] };
    }
    return member;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
};

export const removeRelationship = (id1, id2) => {
  const data = getFamilyData();
  const updatedData = data.map(member => {
    if (member.id === id1 || member.id === id2) {
      const idToRemove = member.id === id1 ? id2 : id1;
      return {
        ...member,
        parents: (member.parents || []).filter(id => id !== idToRemove),
        spouses: (member.spouses || []).filter(id => id !== idToRemove),
        siblings: (member.siblings || []).filter(id => id !== idToRemove)
      };
    }
    return member;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
};

// ================= FUNÇÕES DE POSICIONAMENTO =================
export const updateNodePosition = (id, position) => {
  const currentData = getFamilyData();
  const updatedData = currentData.map(member =>
    member.id === id ? { ...member, position } : member
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
};

export const saveAllPositions = (nodes) => {
  const currentData = getFamilyData();
  const updatedData = currentData.map(member => {
    const node = nodes.find(n => n.id === member.id);
    if (node) return { ...member, position: node.position };
    return member;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
};
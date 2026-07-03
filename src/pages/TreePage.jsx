import React, { useState, useEffect, useCallback } from 'react';
import { ReactFlow, Background, Controls, applyNodeChanges } from '@xyflow/react'; 
import { Wand2 } from 'lucide-react';
import '@xyflow/react/dist/style.css'; 

import FamilyNode from '../components/FamilyNode';
import MemberDetailsPanel from '../components/MemberDetailsPanel';
import AddMemberPanel from '../components/AddMemberPanel'; 
import RelationshipModal from '../components/RelationshipModal'; // <-- Import do modal
import { getLayoutedElements } from '../utils/layoutElements';
import { getFamilyData, updateNodePosition, saveAllPositions, addRelationship } from '../utils/storage'; 

const nodeTypes = { family: FamilyNode };

export default function TreePage() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [familyData, setFamilyData] = useState([]);
  
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [isAddingMember, setIsAddingMember] = useState(false);
  
  // Estado para controlar o modal de relacionamento
  const [pendingConnection, setPendingConnection] = useState(null);

  const loadGraph = useCallback(async () => {
    try {
      const response = await getFamilyData(); 
      // A API agora retorna { success: true, data: [...], count: X }
      const currentFamilyData = response.data || (Array.isArray(response) ? response : []);
      setFamilyData(currentFamilyData);

      const rawNodes = [];
      const rawEdges = [];
      let needsAutoLayout = false;
      const addedEdges = new Set(); // Evita desenhar linha de ida e volta

      currentFamilyData.forEach((member) => {
        const hasPosition = member.position && member.position.x !== undefined;
        if (!hasPosition) needsAutoLayout = true;

        rawNodes.push({
          id: member.id,
          type: 'family',
          position: hasPosition ? member.position : { x: 0, y: 0 }, 
          data: member,
        });

        // Desenha as linhas de Pais
        (member.parents || []).forEach((parentId) => {
          rawEdges.push({
            id: `e${parentId}-${member.id}`,
            source: parentId, 
            target: member.id, 
            animated: true, 
            style: { stroke: '#3b82f6', strokeWidth: 2 }, 
          });
        });

        // Desenha as linhas de Cônjuges (Rosa)
        (member.spouses || []).forEach((spouseId) => {
          const edgeId = [member.id, spouseId].sort().join('-');
          if (!addedEdges.has(edgeId)) {
            rawEdges.push({
              id: `s${edgeId}`,
              source: member.id,
              target: spouseId,
              style: { stroke: '#ec4899', strokeWidth: 2, strokeDasharray: '5,5' },
            });
            addedEdges.add(edgeId);
          }
        });

        // Desenha as linhas de Irmãos (Prata pontilhado)
        (member.siblings || []).forEach((siblingId) => {
          const edgeId = [member.id, siblingId].sort().join('-');
          if (!addedEdges.has(edgeId)) {
            rawEdges.push({
              id: `sib${edgeId}`,
              source: member.id,
              target: siblingId,
              style: { stroke: '#a1a1aa', strokeWidth: 2, strokeDasharray: '3,3' },
            });
            addedEdges.add(edgeId);
          }
        });
      });

      if (needsAutoLayout) {
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(rawNodes, rawEdges, 'TB');
        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
        saveAllPositions(layoutedNodes);
      } else {
        setNodes(rawNodes);
        setEdges(rawEdges);
      }
    } catch (error) {
      console.error('Erro ao carregar dados da família:', error);
    }
  }, []);

  useEffect(() => { loadGraph(); }, [loadGraph]);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onNodeDragStop = useCallback(async (event, node) => {
    await updateNodePosition(node.id, node.position);
  }, []);

  const forceAutoLayout = useCallback(async () => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(nodes, edges, 'TB');
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
    await saveAllPositions(layoutedNodes);
  }, [nodes, edges]);

  // Intercepta a linha sendo arrastada
  const onConnect = useCallback((connection) => {
    setPendingConnection(connection); // Salva quem ligou em quem e abre o modal
  }, []);

  // Quando o usuário escolhe a opção no Modal
  const handleSaveRelationship = async (relationType) => {
    if (pendingConnection) {
      await addRelationship(pendingConnection.source, pendingConnection.target, relationType);
      setPendingConnection(null);
      await loadGraph();
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-3xl font-bold text-zinc-100">Árvore Genealógica</h2>
        <div className="flex items-center gap-3">
          <button onClick={forceAutoLayout} className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-md font-medium transition-colors border border-zinc-700">
            <Wand2 className="w-4 h-4 text-zinc-400" />
            <span className="hidden sm:inline">Auto-Organizar</span>
          </button>
          <button onClick={() => setIsAddingMember(true)} className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-md font-medium transition-colors shadow-lg shadow-primary/20">
            + Criar Pessoa
          </button>
        </div>
      </div>
      
      <div className="flex-1 w-full bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden relative">
        <ReactFlow 
          nodes={nodes} 
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onNodeDragStop={onNodeDragStop}
          onConnect={onConnect} // Chama o modal agora
          onNodeClick={(e, node) => setSelectedMemberId(node.id)}
          fitView 
        >
          <Background color="#27272a" gap={16} />
          <Controls className="bg-surface fill-zinc-400 border border-zinc-800" />
        </ReactFlow>
      </div>

      {pendingConnection && (
        <RelationshipModal 
          sourceNode={nodes.find(n => n.id === pendingConnection.source)}
          targetNode={nodes.find(n => n.id === pendingConnection.target)}
          onSave={handleSaveRelationship}
          onClose={() => setPendingConnection(null)}
        />
      )}

      {selectedMemberId && (
        <MemberDetailsPanel 
          memberId={selectedMemberId} 
          familyData={familyData}
          onClose={() => setSelectedMemberId(null)}
          onUpdate={loadGraph} 
        />
      )}

      {isAddingMember && (
        <AddMemberPanel onClose={() => setIsAddingMember(false)} onUpdate={loadGraph} />
      )}
    </div>
  );
}
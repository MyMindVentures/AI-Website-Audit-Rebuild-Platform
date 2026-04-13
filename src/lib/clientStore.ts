import { doc, setDoc, updateDoc, deleteDoc, getDoc, collection } from 'firebase/firestore';
import { db, getUserId, handleFirestoreError, OperationType } from './firebase';
import { Client, ClientStatus, ClientNote } from '../types';
import { projectStore } from './projectStore';

export const clientStore = {
  getClientById: async (id: string): Promise<Client | undefined> => {
    try {
      const docRef = doc(db, 'clients', id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as Client) : undefined;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `clients/${id}`);
    }
  },

  createClient: async (clientData: Omit<Client, 'id' | 'created_at' | 'updated_at' | 'linked_project_ids' | 'notes'>): Promise<Client> => {
    try {
      const id = doc(collection(db, 'clients')).id;
      const newClient: Client = {
        ...clientData,
        id,
        notes: [],
        linked_project_ids: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        userId: getUserId()
      } as any; // Cast to any to bypass userId not in type temporarily if needed
      
      const cleanClient = { ...newClient };
      Object.keys(cleanClient).forEach(key => {
        if (cleanClient[key as keyof typeof cleanClient] === undefined) {
          delete cleanClient[key as keyof typeof cleanClient];
        }
      });
      
      await setDoc(doc(db, 'clients', id), cleanClient);
      return newClient;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'clients');
      throw error;
    }
  },

  updateClient: async (id: string, updates: Partial<Client>): Promise<void> => {
    try {
      const docRef = doc(db, 'clients', id);
      const cleanUpdates = { ...updates };
      Object.keys(cleanUpdates).forEach(key => {
        if (cleanUpdates[key as keyof typeof cleanUpdates] === undefined) {
          delete cleanUpdates[key as keyof typeof cleanUpdates];
        }
      });
      await updateDoc(docRef, {
        ...cleanUpdates,
        updated_at: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `clients/${id}`);
      throw error;
    }
  },

  deleteClient: async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'clients', id));
      // Note: Unlinking projects should ideally be done via a Cloud Function or batch write
      // For simplicity in this migration, we'll leave the projects with a dangling client_id
      // or we can fetch and update them here if needed.
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `clients/${id}`);
      throw error;
    }
  },

  linkProjectToClient: async (clientId: string, projectId: string): Promise<void> => {
    try {
      const client = await clientStore.getClientById(clientId);
      if (client && !client.linked_project_ids.includes(projectId)) {
        await clientStore.updateClient(clientId, {
          linked_project_ids: [...client.linked_project_ids, projectId]
        });
      }

      const project = await projectStore.getProjectById(projectId);
      if (project && project.client_id !== clientId) {
        if (project.client_id) {
          await clientStore.unlinkProjectFromClient(projectId, project.client_id);
        }
        await projectStore.updateProject(projectId, { client_id: clientId });
      }
    } catch (error) {
      console.error(error);
    }
  },

  unlinkProjectFromClient: async (projectId: string, clientId?: string): Promise<void> => {
    try {
      if (!clientId) {
        const project = await projectStore.getProjectById(projectId);
        clientId = project?.client_id;
      }
      
      if (clientId) {
        const client = await clientStore.getClientById(clientId);
        if (client) {
          await clientStore.updateClient(clientId, {
            linked_project_ids: client.linked_project_ids.filter(id => id !== projectId)
          });
        }
      }
      
      await projectStore.updateProject(projectId, { client_id: '' });
    } catch (error) {
      console.error(error);
    }
  },

  updateClientStatus: async (id: string, status: ClientStatus): Promise<void> => {
    await clientStore.updateClient(id, { status });
  },

  updateDealValue: async (id: string, deal_value: number): Promise<void> => {
    await clientStore.updateClient(id, { deal_value });
  },

  addClientNote: async (id: string, content: string): Promise<void> => {
    const client = await clientStore.getClientById(id);
    if (!client) throw new Error('Client not found');
    
    const newNote: ClientNote = {
      id: crypto.randomUUID(),
      userId: getUserId(),
      content,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    await clientStore.updateClient(id, {
      notes: [...(client.notes || []), newNote]
    });
  },
  
  updateClientNote: async (clientId: string, noteId: string, content: string): Promise<void> => {
    const client = await clientStore.getClientById(clientId);
    if (!client) throw new Error('Client not found');
    
    const updatedNotes = client.notes.map(n => 
      n.id === noteId ? { ...n, content } : n
    );
    
    await clientStore.updateClient(clientId, { notes: updatedNotes });
  },
  
  deleteClientNote: async (clientId: string, noteId: string): Promise<void> => {
    const client = await clientStore.getClientById(clientId);
    if (!client) throw new Error('Client not found');
    
    const updatedNotes = client.notes.filter(n => n.id !== noteId);
    
    await clientStore.updateClient(clientId, { notes: updatedNotes });
  }
};

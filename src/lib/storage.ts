import { doc, setDoc, updateDoc, deleteDoc, getDoc, collection } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { Project, AuditData, ProjectStatus, ContentPage, ContentSection, AnalysisStep, Client, ClientStatus, ClientNote, ProjectNote, ProjectDeployment, ProjectAnalysisLog, ProjectAudit, ProjectAuditItem, ProjectImprovement, ProjectBlueprint, ProjectContentPage, ProjectContentSection, StitchPrompt } from '../types';

const getUserId = () => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  return auth.currentUser.uid;
};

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

export const projectStore = {
  getProjectById: async (id: string): Promise<Project | undefined> => {
    try {
      const docRef = doc(db, 'projects', id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as Project) : undefined;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `projects/${id}`);
    }
  },

  createProject: async (projectData: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'status' | 'overall_score' | 'notes'>): Promise<Project> => {
    try {
      const id = doc(collection(db, 'projects')).id;
      const newProject: Project = {
        ...projectData,
        id,
        status: 'new',
        overall_score: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        notes: '',
        userId: getUserId()
      } as any;
      
      const cleanProject = { ...newProject };
      Object.keys(cleanProject).forEach(key => {
        if (cleanProject[key as keyof typeof cleanProject] === undefined) {
          delete cleanProject[key as keyof typeof cleanProject];
        }
      });
      
      await setDoc(doc(db, 'projects', id), cleanProject);
      return newProject;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'projects');
      throw error;
    }
  },

  updateProject: async (id: string, updates: Partial<Project>): Promise<void> => {
    try {
      const docRef = doc(db, 'projects', id);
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
      handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
      throw error;
    }
  },

  deleteProject: async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      throw error;
    }
  },

  saveAnalysisResultsToProject: async (id: string, auditData: AuditData): Promise<void> => {
    await projectStore.updateProject(id, {
      audit_data: auditData,
      overall_score: auditData.scores.overall,
      status: 'audit_completed'
    });
  },

  updateProjectStatus: async (id: string, status: ProjectStatus): Promise<void> => {
    await projectStore.updateProject(id, { status });
  },

  savePreviewUrlToProject: async (id: string, previewUrl: string): Promise<void> => {
    await projectStore.updateProject(id, {
      preview_url: previewUrl,
      status: 'preview_ready'
    });
  },

  saveAnalysisLog: async (id: string, log: AnalysisStep[]): Promise<void> => {
    await projectStore.updateProject(id, {
      analysis_log: log
    });
  },

  generateProjectContent: async (id: string, pages: ContentPage[]): Promise<void> => {
    await projectStore.updateProject(id, {
      content_pages: pages,
      status: 'content_generated'
    });
  },

  updateContentField: async (id: string, pageName: string, sectionName: string, fieldName: string, value: string | string[]): Promise<void> => {
    const project = await projectStore.getProjectById(id);
    if (!project || !project.content_pages) return;

    const updatedPages = project.content_pages.map(page => {
      if (page.page_name !== pageName) return page;
      return {
        ...page,
        sections: page.sections.map(section => {
          if (section.section_name !== sectionName) return section;
          return {
            ...section,
            content: {
              ...section.content,
              [fieldName]: value
            }
          };
        })
      };
    });

    await projectStore.updateProject(id, { content_pages: updatedPages });
  },

  regenerateSectionContent: async (id: string, pageName: string, sectionName: string, newContent: Record<string, string | string[]>): Promise<void> => {
    const project = await projectStore.getProjectById(id);
    if (!project || !project.content_pages) return;

    const updatedPages = project.content_pages.map(page => {
      if (page.page_name !== pageName) return page;
      return {
        ...page,
        sections: page.sections.map(section => {
          if (section.section_name !== sectionName) return section;
          return {
            ...section,
            content: newContent
          };
        })
      };
    });

    await projectStore.updateProject(id, { content_pages: updatedPages });
  },

  // ============================================================================
  // NORMALIZED SCHEMA FUNCTIONS
  // ============================================================================

  saveProjectNote: async (projectId: string, noteData: Omit<ProjectNote, 'id' | 'created_at' | 'updated_at' | 'userId'>): Promise<ProjectNote> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/notes`)).id;
      const newNote: ProjectNote = {
        ...noteData,
        id,
        userId: getUserId(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/notes`, id), newNote);
      return newNote;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/notes`);
      throw error;
    }
  },

  saveProjectDeployment: async (projectId: string, deploymentData: Omit<ProjectDeployment, 'id' | 'deployed_at'>): Promise<ProjectDeployment> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/deployments`)).id;
      const newDeployment: ProjectDeployment = {
        ...deploymentData,
        id,
        deployed_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/deployments`, id), newDeployment);
      return newDeployment;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/deployments`);
      throw error;
    }
  },

  saveAnalysisLogStep: async (projectId: string, logData: Omit<ProjectAnalysisLog, 'id' | 'started_at'>): Promise<ProjectAnalysisLog> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/analysis_logs`)).id;
      const newLog: ProjectAnalysisLog = {
        ...logData,
        id,
        started_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/analysis_logs`, id), newLog);
      return newLog;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/analysis_logs`);
      throw error;
    }
  },

  updateAnalysisLogStep: async (projectId: string, logId: string, updates: Partial<ProjectAnalysisLog>): Promise<void> => {
    try {
      const docRef = doc(db, `projects/${projectId}/analysis_logs`, logId);
      const cleanUpdates = { ...updates };
      Object.keys(cleanUpdates).forEach(key => {
        if (cleanUpdates[key as keyof typeof cleanUpdates] === undefined) {
          delete cleanUpdates[key as keyof typeof cleanUpdates];
        }
      });
      await updateDoc(docRef, cleanUpdates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}/analysis_logs/${logId}`);
      throw error;
    }
  },

  saveProjectAudit: async (projectId: string, auditData: Omit<ProjectAudit, 'id' | 'created_at' | 'updated_at'>): Promise<ProjectAudit> => {
    try {
      const id = 'main'; // Usually just one audit per project
      const newAudit: ProjectAudit = {
        ...auditData,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/audits`, id), newAudit);
      return newAudit;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/audits`);
      throw error;
    }
  },

  saveProjectAuditItem: async (projectId: string, itemData: Omit<ProjectAuditItem, 'id' | 'created_at' | 'updated_at'>): Promise<ProjectAuditItem> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/audit_items`)).id;
      const newItem: ProjectAuditItem = {
        ...itemData,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/audit_items`, id), newItem);
      return newItem;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/audit_items`);
      throw error;
    }
  },

  saveProjectImprovement: async (projectId: string, improvementData: Omit<ProjectImprovement, 'id' | 'created_at' | 'updated_at'>): Promise<ProjectImprovement> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/improvements`)).id;
      const newImprovement: ProjectImprovement = {
        ...improvementData,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/improvements`, id), newImprovement);
      return newImprovement;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/improvements`);
      throw error;
    }
  },

  saveProjectBlueprint: async (projectId: string, blueprintData: Omit<ProjectBlueprint, 'id' | 'created_at' | 'updated_at'>): Promise<ProjectBlueprint> => {
    try {
      const id = 'main';
      const newBlueprint: ProjectBlueprint = {
        ...blueprintData,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/blueprints`, id), newBlueprint);
      return newBlueprint;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/blueprints`);
      throw error;
    }
  },

  saveProjectContentPage: async (projectId: string, pageData: Omit<ProjectContentPage, 'id' | 'created_at' | 'updated_at'>): Promise<ProjectContentPage> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/content_pages`)).id;
      const newPage: ProjectContentPage = {
        ...pageData,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/content_pages`, id), newPage);
      return newPage;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/content_pages`);
      throw error;
    }
  },

  saveProjectContentSection: async (projectId: string, pageId: string, sectionData: Omit<ProjectContentSection, 'id' | 'created_at' | 'updated_at'>): Promise<ProjectContentSection> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/content_pages/${pageId}/sections`)).id;
      const newSection: ProjectContentSection = {
        ...sectionData,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      await setDoc(doc(db, `projects/${projectId}/content_pages/${pageId}/sections`, id), newSection);
      return newSection;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/content_pages/${pageId}/sections`);
      throw error;
    }
  },

  saveStitchPrompt: async (projectId: string, promptData: Omit<StitchPrompt, 'id' | 'created_at' | 'updated_at'>): Promise<StitchPrompt> => {
    try {
      const id = doc(collection(db, `projects/${projectId}/stitch_prompts`)).id;
      const newPrompt: StitchPrompt = {
        ...promptData,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      const cleanPrompt = { ...newPrompt };
      Object.keys(cleanPrompt).forEach(key => {
        if (cleanPrompt[key as keyof typeof cleanPrompt] === undefined) {
          delete cleanPrompt[key as keyof typeof cleanPrompt];
        }
      });
      
      await setDoc(doc(db, `projects/${projectId}/stitch_prompts`, id), cleanPrompt);
      return newPrompt;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}/stitch_prompts`);
      throw error;
    }
  },

  updateStitchPrompt: async (projectId: string, promptId: string, updates: Partial<StitchPrompt>): Promise<void> => {
    try {
      const docRef = doc(db, `projects/${projectId}/stitch_prompts`, promptId);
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
      handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}/stitch_prompts/${promptId}`);
      throw error;
    }
  }
};

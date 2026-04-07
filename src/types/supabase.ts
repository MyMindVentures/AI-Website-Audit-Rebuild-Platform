export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action_summary: string | null
          action_type: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          metadata: Json | null
          user_id: string | null
        }
        Insert: {
          action_summary?: string | null
          action_type: string
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          action_summary?: string | null
          action_type?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_function_config_versions: {
        Row: {
          ai_function_config_id: string
          created_at: string
          created_by_user_id: string | null
          id: string
          max_tokens: number | null
          provider_id: string | null
          provider_model_id: string | null
          snapshot_reason: string | null
          system_prompt: string
          temperature: number | null
          top_p: number | null
          user_prompt_template: string | null
          version: number
        }
        Insert: {
          ai_function_config_id: string
          created_at?: string
          created_by_user_id?: string | null
          id?: string
          max_tokens?: number | null
          provider_id?: string | null
          provider_model_id?: string | null
          snapshot_reason?: string | null
          system_prompt: string
          temperature?: number | null
          top_p?: number | null
          user_prompt_template?: string | null
          version: number
        }
        Update: {
          ai_function_config_id?: string
          created_at?: string
          created_by_user_id?: string | null
          id?: string
          max_tokens?: number | null
          provider_id?: string | null
          provider_model_id?: string | null
          snapshot_reason?: string | null
          system_prompt?: string
          temperature?: number | null
          top_p?: number | null
          user_prompt_template?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_function_config_versions_ai_function_config_id_fkey"
            columns: ["ai_function_config_id"]
            isOneToOne: false
            referencedRelation: "ai_function_configs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_function_config_versions_created_by_user_id_fkey"
            columns: ["created_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_function_config_versions_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "ai_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_function_config_versions_provider_model_id_fkey"
            columns: ["provider_model_id"]
            isOneToOne: false
            referencedRelation: "provider_models"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_function_configs: {
        Row: {
          ai_function_id: string
          created_at: string
          id: string
          input_schema: Json | null
          is_default: boolean
          is_enabled: boolean
          max_tokens: number | null
          output_schema: Json | null
          owner_user_id: string | null
          project_id: string | null
          provider_id: string | null
          provider_model_id: string | null
          scope: Database["public"]["Enums"]["prompt_scope"]
          system_prompt: string
          temperature: number | null
          top_p: number | null
          updated_at: string
          user_prompt_template: string | null
          version: number
        }
        Insert: {
          ai_function_id: string
          created_at?: string
          id?: string
          input_schema?: Json | null
          is_default?: boolean
          is_enabled?: boolean
          max_tokens?: number | null
          output_schema?: Json | null
          owner_user_id?: string | null
          project_id?: string | null
          provider_id?: string | null
          provider_model_id?: string | null
          scope?: Database["public"]["Enums"]["prompt_scope"]
          system_prompt: string
          temperature?: number | null
          top_p?: number | null
          updated_at?: string
          user_prompt_template?: string | null
          version?: number
        }
        Update: {
          ai_function_id?: string
          created_at?: string
          id?: string
          input_schema?: Json | null
          is_default?: boolean
          is_enabled?: boolean
          max_tokens?: number | null
          output_schema?: Json | null
          owner_user_id?: string | null
          project_id?: string | null
          provider_id?: string | null
          provider_model_id?: string | null
          scope?: Database["public"]["Enums"]["prompt_scope"]
          system_prompt?: string
          temperature?: number | null
          top_p?: number | null
          updated_at?: string
          user_prompt_template?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_function_configs_ai_function_id_fkey"
            columns: ["ai_function_id"]
            isOneToOne: false
            referencedRelation: "ai_functions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_function_configs_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_function_configs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_function_configs_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "ai_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_function_configs_provider_model_id_fkey"
            columns: ["provider_model_id"]
            isOneToOne: false
            referencedRelation: "provider_models"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_functions: {
        Row: {
          agent_name: string
          created_at: string
          default_output_format: string | null
          description: string | null
          display_name: string
          function_key: string
          group_name: string
          id: string
          is_active: boolean
          updated_at: string
        }
        Insert: {
          agent_name: string
          created_at?: string
          default_output_format?: string | null
          description?: string | null
          display_name: string
          function_key: string
          group_name: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          agent_name?: string
          created_at?: string
          default_output_format?: string | null
          description?: string | null
          display_name?: string
          function_key?: string
          group_name?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      ai_providers: {
        Row: {
          api_key_encrypted: string | null
          base_url: string | null
          connection_status: Database["public"]["Enums"]["provider_connection_status"]
          created_at: string
          display_name: string
          id: string
          is_enabled: boolean
          last_tested_at: string | null
          notes: string | null
          owner_user_id: string
          provider_name: string
          updated_at: string
        }
        Insert: {
          api_key_encrypted?: string | null
          base_url?: string | null
          connection_status?: Database["public"]["Enums"]["provider_connection_status"]
          created_at?: string
          display_name: string
          id?: string
          is_enabled?: boolean
          last_tested_at?: string | null
          notes?: string | null
          owner_user_id: string
          provider_name: string
          updated_at?: string
        }
        Update: {
          api_key_encrypted?: string | null
          base_url?: string | null
          connection_status?: Database["public"]["Enums"]["provider_connection_status"]
          created_at?: string
          display_name?: string
          id?: string
          is_enabled?: boolean
          last_tested_at?: string | null
          notes?: string | null
          owner_user_id?: string
          provider_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_providers_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      analysis_sessions: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string | null
          failed_at: string | null
          id: string
          project_id: string
          started_at: string | null
          started_by_user_id: string
          status: Database["public"]["Enums"]["llm_run_status"]
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          failed_at?: string | null
          id?: string
          project_id: string
          started_at?: string | null
          started_by_user_id: string
          status?: Database["public"]["Enums"]["llm_run_status"]
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          failed_at?: string | null
          id?: string
          project_id?: string
          started_at?: string | null
          started_by_user_id?: string
          status?: Database["public"]["Enums"]["llm_run_status"]
        }
        Relationships: [
          {
            foreignKeyName: "analysis_sessions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analysis_sessions_started_by_user_id_fkey"
            columns: ["started_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      analysis_steps: {
        Row: {
          analysis_session_id: string
          completed_at: string | null
          created_at: string
          description: string | null
          error_message: string | null
          failed_at: string | null
          finding_data: Json | null
          finding_text: string | null
          id: string
          started_at: string | null
          status: Database["public"]["Enums"]["analysis_step_status"]
          step_key: string
          step_number: number
          title: string
        }
        Insert: {
          analysis_session_id: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          error_message?: string | null
          failed_at?: string | null
          finding_data?: Json | null
          finding_text?: string | null
          id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["analysis_step_status"]
          step_key: string
          step_number: number
          title: string
        }
        Update: {
          analysis_session_id?: string
          completed_at?: string | null
          created_at?: string
          description?: string | null
          error_message?: string | null
          failed_at?: string | null
          finding_data?: Json | null
          finding_text?: string | null
          id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["analysis_step_status"]
          step_key?: string
          step_number?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "analysis_steps_analysis_session_id_fkey"
            columns: ["analysis_session_id"]
            isOneToOne: false
            referencedRelation: "analysis_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_findings: {
        Row: {
          category: Database["public"]["Enums"]["audit_category"]
          created_at: string
          evidence: Json | null
          id: string
          impact_level: string
          issue_description: string
          issue_title: string | null
          project_id: string
          recommendation_summary: string | null
          severity: number | null
          source_llm_run_id: string | null
          status: Database["public"]["Enums"]["artifact_status"]
          why_it_matters: string
        }
        Insert: {
          category: Database["public"]["Enums"]["audit_category"]
          created_at?: string
          evidence?: Json | null
          id?: string
          impact_level: string
          issue_description: string
          issue_title?: string | null
          project_id: string
          recommendation_summary?: string | null
          severity?: number | null
          source_llm_run_id?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          why_it_matters: string
        }
        Update: {
          category?: Database["public"]["Enums"]["audit_category"]
          created_at?: string
          evidence?: Json | null
          id?: string
          impact_level?: string
          issue_description?: string
          issue_title?: string | null
          project_id?: string
          recommendation_summary?: string | null
          severity?: number | null
          source_llm_run_id?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          why_it_matters?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_findings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_findings_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      blueprint_pages: {
        Row: {
          conversion_goal: string | null
          created_at: string
          id: string
          is_current: boolean
          page_goal: string | null
          page_name: string
          page_order: number | null
          page_slug: string | null
          project_id: string
          source_llm_run_id: string | null
          target_keyword: string | null
          version: number
        }
        Insert: {
          conversion_goal?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          page_goal?: string | null
          page_name: string
          page_order?: number | null
          page_slug?: string | null
          project_id: string
          source_llm_run_id?: string | null
          target_keyword?: string | null
          version?: number
        }
        Update: {
          conversion_goal?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          page_goal?: string | null
          page_name?: string
          page_order?: number | null
          page_slug?: string | null
          project_id?: string
          source_llm_run_id?: string | null
          target_keyword?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "blueprint_pages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blueprint_pages_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      blueprint_sections: {
        Row: {
          blueprint_page_id: string
          content_notes: string | null
          created_at: string
          feature_notes: string | null
          id: string
          purpose: string | null
          section_name: string
          section_order: number
          ux_notes: string | null
        }
        Insert: {
          blueprint_page_id: string
          content_notes?: string | null
          created_at?: string
          feature_notes?: string | null
          id?: string
          purpose?: string | null
          section_name: string
          section_order: number
          ux_notes?: string | null
        }
        Update: {
          blueprint_page_id?: string
          content_notes?: string | null
          created_at?: string
          feature_notes?: string | null
          id?: string
          purpose?: string | null
          section_name?: string
          section_order?: number
          ux_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blueprint_sections_blueprint_page_id_fkey"
            columns: ["blueprint_page_id"]
            isOneToOne: false
            referencedRelation: "blueprint_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      client_notes: {
        Row: {
          author_user_id: string
          client_id: string
          created_at: string
          id: string
          note_text: string
          updated_at: string
        }
        Insert: {
          author_user_id: string
          client_id: string
          created_at?: string
          id?: string
          note_text: string
          updated_at?: string
        }
        Update: {
          author_user_id?: string
          client_id?: string
          created_at?: string
          id?: string
          note_text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_notes_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          client_name: string | null
          company_name: string
          created_at: string
          currency: string | null
          deal_value: number | null
          deleted_at: string | null
          email: string | null
          id: string
          last_contact_at: string | null
          location: string | null
          niche: string | null
          notes_summary: string | null
          owner_user_id: string
          phone: string | null
          status: Database["public"]["Enums"]["client_status"]
          updated_at: string
          website_url: string | null
        }
        Insert: {
          client_name?: string | null
          company_name: string
          created_at?: string
          currency?: string | null
          deal_value?: number | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          last_contact_at?: string | null
          location?: string | null
          niche?: string | null
          notes_summary?: string | null
          owner_user_id: string
          phone?: string | null
          status?: Database["public"]["Enums"]["client_status"]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          client_name?: string | null
          company_name?: string
          created_at?: string
          currency?: string | null
          deal_value?: number | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          last_contact_at?: string | null
          location?: string | null
          niche?: string | null
          notes_summary?: string | null
          owner_user_id?: string
          phone?: string | null
          status?: Database["public"]["Enums"]["client_status"]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      content_pages: {
        Row: {
          blueprint_page_id: string | null
          created_at: string
          id: string
          is_current: boolean
          page_goal: string | null
          page_name: string
          project_id: string
          rewrite_style: string | null
          source_llm_run_id: string | null
          target_keyword: string | null
          tone_of_voice: string | null
          updated_at: string
          version: number
        }
        Insert: {
          blueprint_page_id?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          page_goal?: string | null
          page_name: string
          project_id: string
          rewrite_style?: string | null
          source_llm_run_id?: string | null
          target_keyword?: string | null
          tone_of_voice?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          blueprint_page_id?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          page_goal?: string | null
          page_name?: string
          project_id?: string
          rewrite_style?: string | null
          source_llm_run_id?: string | null
          target_keyword?: string | null
          tone_of_voice?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_pages_blueprint_page_id_fkey"
            columns: ["blueprint_page_id"]
            isOneToOne: false
            referencedRelation: "blueprint_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_pages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_pages_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      content_section_versions: {
        Row: {
          change_reason: string | null
          content_json: Json
          content_section_id: string
          created_at: string
          created_by_user_id: string | null
          id: string
          raw_text: string | null
          version: number
        }
        Insert: {
          change_reason?: string | null
          content_json: Json
          content_section_id: string
          created_at?: string
          created_by_user_id?: string | null
          id?: string
          raw_text?: string | null
          version: number
        }
        Update: {
          change_reason?: string | null
          content_json?: Json
          content_section_id?: string
          created_at?: string
          created_by_user_id?: string | null
          id?: string
          raw_text?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_section_versions_content_section_id_fkey"
            columns: ["content_section_id"]
            isOneToOne: false
            referencedRelation: "content_sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_section_versions_created_by_user_id_fkey"
            columns: ["created_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      content_sections: {
        Row: {
          blueprint_section_id: string | null
          content_json: Json
          content_page_id: string
          created_at: string
          id: string
          is_edited: boolean
          purpose: string | null
          raw_text: string | null
          section_name: string
          section_order: number | null
          updated_at: string
        }
        Insert: {
          blueprint_section_id?: string | null
          content_json: Json
          content_page_id: string
          created_at?: string
          id?: string
          is_edited?: boolean
          purpose?: string | null
          raw_text?: string | null
          section_name: string
          section_order?: number | null
          updated_at?: string
        }
        Update: {
          blueprint_section_id?: string | null
          content_json?: Json
          content_page_id?: string
          created_at?: string
          id?: string
          is_edited?: boolean
          purpose?: string | null
          raw_text?: string | null
          section_name?: string
          section_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_sections_blueprint_section_id_fkey"
            columns: ["blueprint_section_id"]
            isOneToOne: false
            referencedRelation: "blueprint_sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_sections_content_page_id_fkey"
            columns: ["content_page_id"]
            isOneToOne: false
            referencedRelation: "content_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      deployments: {
        Row: {
          build_id: string | null
          build_logs: Json | null
          created_at: string
          deployed_at: string | null
          error_message: string | null
          id: string
          preview_url: string | null
          production_url: string | null
          project_id: string
          provider_name: string | null
          status: Database["public"]["Enums"]["deployment_status"]
          updated_at: string
          version_number: number
        }
        Insert: {
          build_id?: string | null
          build_logs?: Json | null
          created_at?: string
          deployed_at?: string | null
          error_message?: string | null
          id?: string
          preview_url?: string | null
          production_url?: string | null
          project_id: string
          provider_name?: string | null
          status?: Database["public"]["Enums"]["deployment_status"]
          updated_at?: string
          version_number?: number
        }
        Update: {
          build_id?: string | null
          build_logs?: Json | null
          created_at?: string
          deployed_at?: string | null
          error_message?: string | null
          id?: string
          preview_url?: string | null
          production_url?: string | null
          project_id?: string
          provider_name?: string | null
          status?: Database["public"]["Enums"]["deployment_status"]
          updated_at?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "deployments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      llm_runs: {
        Row: {
          ai_function_config_id: string | null
          ai_function_id: string
          analysis_session_id: string | null
          completed_at: string | null
          cost_estimate: number | null
          created_at: string
          error_message: string | null
          id: string
          input_payload: Json | null
          latency_ms: number | null
          parsed_output: Json | null
          project_id: string | null
          provider_id: string | null
          provider_model_id: string | null
          raw_response: Json | null
          started_at: string | null
          status: Database["public"]["Enums"]["llm_run_status"]
          token_input_count: number | null
          token_output_count: number | null
        }
        Insert: {
          ai_function_config_id?: string | null
          ai_function_id: string
          analysis_session_id?: string | null
          completed_at?: string | null
          cost_estimate?: number | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_payload?: Json | null
          latency_ms?: number | null
          parsed_output?: Json | null
          project_id?: string | null
          provider_id?: string | null
          provider_model_id?: string | null
          raw_response?: Json | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["llm_run_status"]
          token_input_count?: number | null
          token_output_count?: number | null
        }
        Update: {
          ai_function_config_id?: string | null
          ai_function_id?: string
          analysis_session_id?: string | null
          completed_at?: string | null
          cost_estimate?: number | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_payload?: Json | null
          latency_ms?: number | null
          parsed_output?: Json | null
          project_id?: string | null
          provider_id?: string | null
          provider_model_id?: string | null
          raw_response?: Json | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["llm_run_status"]
          token_input_count?: number | null
          token_output_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "llm_runs_ai_function_config_id_fkey"
            columns: ["ai_function_config_id"]
            isOneToOne: false
            referencedRelation: "ai_function_configs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_runs_ai_function_id_fkey"
            columns: ["ai_function_id"]
            isOneToOne: false
            referencedRelation: "ai_functions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_runs_analysis_session_id_fkey"
            columns: ["analysis_session_id"]
            isOneToOne: false
            referencedRelation: "analysis_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_runs_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "ai_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_runs_provider_model_id_fkey"
            columns: ["provider_model_id"]
            isOneToOne: false
            referencedRelation: "provider_models"
            referencedColumns: ["id"]
          },
        ]
      }
      project_audience_profiles: {
        Row: {
          audience_intent: string | null
          audience_type: string | null
          confidence: string | null
          created_at: string
          desired_outcomes: Json | null
          id: string
          is_current: boolean
          level_of_awareness: string | null
          pain_points: Json
          primary_audience: string
          project_id: string
          source_llm_run_id: string | null
          version: number
        }
        Insert: {
          audience_intent?: string | null
          audience_type?: string | null
          confidence?: string | null
          created_at?: string
          desired_outcomes?: Json | null
          id?: string
          is_current?: boolean
          level_of_awareness?: string | null
          pain_points: Json
          primary_audience: string
          project_id: string
          source_llm_run_id?: string | null
          version?: number
        }
        Update: {
          audience_intent?: string | null
          audience_type?: string | null
          confidence?: string | null
          created_at?: string
          desired_outcomes?: Json | null
          id?: string
          is_current?: boolean
          level_of_awareness?: string | null
          pain_points?: Json
          primary_audience?: string
          project_id?: string
          source_llm_run_id?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_audience_profiles_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_audience_profiles_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      project_business_profiles: {
        Row: {
          business_model: string | null
          confidence: string | null
          created_at: string
          id: string
          industry: string | null
          is_current: boolean
          products_or_services: Json
          project_id: string
          source_llm_run_id: string | null
          value_proposition: string | null
          version: number
          what_the_company_does: string
        }
        Insert: {
          business_model?: string | null
          confidence?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          is_current?: boolean
          products_or_services: Json
          project_id: string
          source_llm_run_id?: string | null
          value_proposition?: string | null
          version?: number
          what_the_company_does: string
        }
        Update: {
          business_model?: string | null
          confidence?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          is_current?: boolean
          products_or_services?: Json
          project_id?: string
          source_llm_run_id?: string | null
          value_proposition?: string | null
          version?: number
          what_the_company_does?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_business_profiles_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_business_profiles_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      project_executive_summaries: {
        Row: {
          confidence: string | null
          created_at: string
          executive_summary: string
          id: string
          is_current: boolean
          main_opportunity: string | null
          main_problem: string | null
          project_id: string
          source_llm_run_id: string | null
          summary_title: string | null
          version: number
        }
        Insert: {
          confidence?: string | null
          created_at?: string
          executive_summary: string
          id?: string
          is_current?: boolean
          main_opportunity?: string | null
          main_problem?: string | null
          project_id: string
          source_llm_run_id?: string | null
          summary_title?: string | null
          version?: number
        }
        Update: {
          confidence?: string | null
          created_at?: string
          executive_summary?: string
          id?: string
          is_current?: boolean
          main_opportunity?: string | null
          main_problem?: string | null
          project_id?: string
          source_llm_run_id?: string | null
          summary_title?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_executive_summaries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_executive_summaries_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      project_improvements: {
        Row: {
          category: Database["public"]["Enums"]["audit_category"] | null
          created_at: string
          description: string
          expected_impact: string | null
          id: string
          priority: number | null
          project_id: string
          source_llm_run_id: string | null
          status: Database["public"]["Enums"]["artifact_status"]
          title: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["audit_category"] | null
          created_at?: string
          description: string
          expected_impact?: string | null
          id?: string
          priority?: number | null
          project_id: string
          source_llm_run_id?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          title: string
        }
        Update: {
          category?: Database["public"]["Enums"]["audit_category"] | null
          created_at?: string
          description?: string
          expected_impact?: string | null
          id?: string
          priority?: number | null
          project_id?: string
          source_llm_run_id?: string | null
          status?: Database["public"]["Enums"]["artifact_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_improvements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_improvements_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      project_inputs: {
        Row: {
          analysis_depth: string
          created_at: string
          id: string
          niche_input: string | null
          operator_instructions: string | null
          project_id: string
          target_audience_input: string | null
          updated_at: string
          website_url: string
        }
        Insert: {
          analysis_depth: string
          created_at?: string
          id?: string
          niche_input?: string | null
          operator_instructions?: string | null
          project_id: string
          target_audience_input?: string | null
          updated_at?: string
          website_url: string
        }
        Update: {
          analysis_depth?: string
          created_at?: string
          id?: string
          niche_input?: string | null
          operator_instructions?: string | null
          project_id?: string
          target_audience_input?: string | null
          updated_at?: string
          website_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_inputs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_notes: {
        Row: {
          author_user_id: string
          created_at: string
          id: string
          note_text: string
          note_type: string | null
          project_id: string
          updated_at: string
        }
        Insert: {
          author_user_id: string
          created_at?: string
          id?: string
          note_text: string
          note_type?: string | null
          project_id: string
          updated_at?: string
        }
        Update: {
          author_user_id?: string
          created_at?: string
          id?: string
          note_text?: string
          note_type?: string | null
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_notes_author_user_id_fkey"
            columns: ["author_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_notes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_opportunities: {
        Row: {
          created_at: string
          description: string
          id: string
          impact_level: string | null
          opportunity_type: string
          priority: number | null
          project_id: string
          source_llm_run_id: string | null
          title: string | null
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          impact_level?: string | null
          opportunity_type: string
          priority?: number | null
          project_id: string
          source_llm_run_id?: string | null
          title?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          impact_level?: string | null
          opportunity_type?: string
          priority?: number | null
          project_id?: string
          source_llm_run_id?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_opportunities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_opportunities_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      project_score_items: {
        Row: {
          category: Database["public"]["Enums"]["score_category"]
          created_at: string
          id: string
          project_score_id: string
          reason: string | null
          score: number
        }
        Insert: {
          category: Database["public"]["Enums"]["score_category"]
          created_at?: string
          id?: string
          project_score_id: string
          reason?: string | null
          score: number
        }
        Update: {
          category?: Database["public"]["Enums"]["score_category"]
          created_at?: string
          id?: string
          project_score_id?: string
          reason?: string | null
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_score_items_project_score_id_fkey"
            columns: ["project_score_id"]
            isOneToOne: false
            referencedRelation: "project_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      project_scores: {
        Row: {
          confidence: string | null
          created_at: string
          id: string
          is_current: boolean
          overall_score: number
          project_id: string
          source_llm_run_id: string | null
          version: number
        }
        Insert: {
          confidence?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          overall_score: number
          project_id: string
          source_llm_run_id?: string | null
          version?: number
        }
        Update: {
          confidence?: string | null
          created_at?: string
          id?: string
          is_current?: boolean
          overall_score?: number
          project_id?: string
          source_llm_run_id?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_scores_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_scores_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      project_website_purposes: {
        Row: {
          confidence: string | null
          conversion_actions: Json
          conversion_type: string | null
          created_at: string
          funnel_complexity: string | null
          id: string
          is_current: boolean
          main_goal: string
          project_id: string
          secondary_goals: Json
          source_llm_run_id: string | null
          version: number
        }
        Insert: {
          confidence?: string | null
          conversion_actions: Json
          conversion_type?: string | null
          created_at?: string
          funnel_complexity?: string | null
          id?: string
          is_current?: boolean
          main_goal: string
          project_id: string
          secondary_goals: Json
          source_llm_run_id?: string | null
          version?: number
        }
        Update: {
          confidence?: string | null
          conversion_actions?: Json
          conversion_type?: string | null
          created_at?: string
          funnel_complexity?: string | null
          id?: string
          is_current?: boolean
          main_goal?: string
          project_id?: string
          secondary_goals?: Json
          source_llm_run_id?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_website_purposes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_website_purposes_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          analysis_depth: string
          client_id: string | null
          company_name: string | null
          created_at: string
          deleted_at: string | null
          id: string
          last_analysis_completed_at: string | null
          last_analysis_started_at: string | null
          niche: string | null
          overall_score: number | null
          owner_user_id: string
          pitched_at: string | null
          preview_url: string | null
          project_name: string
          sold_at: string | null
          status: Database["public"]["Enums"]["project_status"]
          target_audience_hint: string | null
          updated_at: string
          website_url: string
        }
        Insert: {
          analysis_depth?: string
          client_id?: string | null
          company_name?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          last_analysis_completed_at?: string | null
          last_analysis_started_at?: string | null
          niche?: string | null
          overall_score?: number | null
          owner_user_id: string
          pitched_at?: string | null
          preview_url?: string | null
          project_name: string
          sold_at?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          target_audience_hint?: string | null
          updated_at?: string
          website_url: string
        }
        Update: {
          analysis_depth?: string
          client_id?: string | null
          company_name?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          last_analysis_completed_at?: string | null
          last_analysis_started_at?: string | null
          niche?: string | null
          overall_score?: number | null
          owner_user_id?: string
          pitched_at?: string | null
          preview_url?: string | null
          project_name?: string
          sold_at?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          target_audience_hint?: string | null
          updated_at?: string
          website_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_models: {
        Row: {
          context_window: number | null
          created_at: string
          display_name: string
          id: string
          is_active: boolean | null
          metadata: Json | null
          model_key: string
          provider_id: string
          supports_json: boolean | null
          supports_tools: boolean | null
          updated_at: string
          vendor_name: string | null
        }
        Insert: {
          context_window?: number | null
          created_at?: string
          display_name: string
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          model_key: string
          provider_id: string
          supports_json?: boolean | null
          supports_tools?: boolean | null
          updated_at?: string
          vendor_name?: string | null
        }
        Update: {
          context_window?: number | null
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          model_key?: string
          provider_id?: string
          supports_json?: boolean | null
          supports_tools?: boolean | null
          updated_at?: string
          vendor_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_models_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "ai_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      scraped_content_blocks: {
        Row: {
          block_order: number | null
          block_type: string | null
          body_text: string | null
          created_at: string
          heading: string | null
          id: string
          raw_block: Json | null
          scraped_page_id: string
        }
        Insert: {
          block_order?: number | null
          block_type?: string | null
          body_text?: string | null
          created_at?: string
          heading?: string | null
          id?: string
          raw_block?: Json | null
          scraped_page_id: string
        }
        Update: {
          block_order?: number | null
          block_type?: string | null
          body_text?: string | null
          created_at?: string
          heading?: string | null
          id?: string
          raw_block?: Json | null
          scraped_page_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scraped_content_blocks_scraped_page_id_fkey"
            columns: ["scraped_page_id"]
            isOneToOne: false
            referencedRelation: "scraped_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      scraped_ctas: {
        Row: {
          block_order: number | null
          created_at: string
          cta_text: string
          cta_type: string | null
          destination_url: string | null
          id: string
          scraped_page_id: string
        }
        Insert: {
          block_order?: number | null
          created_at?: string
          cta_text: string
          cta_type?: string | null
          destination_url?: string | null
          id?: string
          scraped_page_id: string
        }
        Update: {
          block_order?: number | null
          created_at?: string
          cta_text?: string
          cta_type?: string | null
          destination_url?: string | null
          id?: string
          scraped_page_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scraped_ctas_scraped_page_id_fkey"
            columns: ["scraped_page_id"]
            isOneToOne: false
            referencedRelation: "scraped_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      scraped_pages: {
        Row: {
          content_hash: string | null
          h1: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          page_title: string | null
          page_type: string | null
          page_url: string
          plain_text: string | null
          project_id: string
          raw_html: string | null
          scraped_at: string
        }
        Insert: {
          content_hash?: string | null
          h1?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          page_title?: string | null
          page_type?: string | null
          page_url: string
          plain_text?: string | null
          project_id: string
          raw_html?: string | null
          scraped_at?: string
        }
        Update: {
          content_hash?: string | null
          h1?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          page_title?: string | null
          page_type?: string | null
          page_url?: string
          plain_text?: string | null
          project_id?: string
          raw_html?: string | null
          scraped_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scraped_pages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      stitch_generations: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string | null
          external_generation_id: string | null
          external_status: string | null
          id: string
          preview_asset_url: string | null
          project_id: string
          response_payload: Json | null
          retry_count: number
          started_at: string | null
          status: Database["public"]["Enums"]["stitch_screen_status"]
          stitch_prompt_id: string
          triggered_by_user_id: string | null
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          external_generation_id?: string | null
          external_status?: string | null
          id?: string
          preview_asset_url?: string | null
          project_id: string
          response_payload?: Json | null
          retry_count?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["stitch_screen_status"]
          stitch_prompt_id: string
          triggered_by_user_id?: string | null
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          external_generation_id?: string | null
          external_status?: string | null
          id?: string
          preview_asset_url?: string | null
          project_id?: string
          response_payload?: Json | null
          retry_count?: number
          started_at?: string | null
          status?: Database["public"]["Enums"]["stitch_screen_status"]
          stitch_prompt_id?: string
          triggered_by_user_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stitch_generations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stitch_generations_stitch_prompt_id_fkey"
            columns: ["stitch_prompt_id"]
            isOneToOne: false
            referencedRelation: "stitch_prompts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stitch_generations_triggered_by_user_id_fkey"
            columns: ["triggered_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      stitch_prompts: {
        Row: {
          blueprint_page_id: string | null
          conversion_goal: string | null
          created_at: string
          design_style: string | null
          id: string
          is_current: boolean
          page_name: string
          project_id: string
          prompt_text: string
          sections: Json | null
          source_llm_run_id: string | null
          tone_of_voice: string | null
          updated_at: string
          version: number
        }
        Insert: {
          blueprint_page_id?: string | null
          conversion_goal?: string | null
          created_at?: string
          design_style?: string | null
          id?: string
          is_current?: boolean
          page_name: string
          project_id: string
          prompt_text: string
          sections?: Json | null
          source_llm_run_id?: string | null
          tone_of_voice?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          blueprint_page_id?: string | null
          conversion_goal?: string | null
          created_at?: string
          design_style?: string | null
          id?: string
          is_current?: boolean
          page_name?: string
          project_id?: string
          prompt_text?: string
          sections?: Json | null
          source_llm_run_id?: string | null
          tone_of_voice?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "stitch_prompts_blueprint_page_id_fkey"
            columns: ["blueprint_page_id"]
            isOneToOne: false
            referencedRelation: "blueprint_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stitch_prompts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stitch_prompts_source_llm_run_id_fkey"
            columns: ["source_llm_run_id"]
            isOneToOne: false
            referencedRelation: "llm_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          is_active: boolean | null
          role: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          is_active?: boolean | null
          role?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          role?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      analysis_step_status:
        | "pending"
        | "running"
        | "completed"
        | "warning"
        | "failed"
      artifact_status: "draft" | "active" | "archived"
      audit_category: "ux" | "ui" | "seo" | "cro" | "copy"
      client_status:
        | "lead"
        | "contacted"
        | "interested"
        | "proposal_sent"
        | "negotiating"
        | "won"
        | "lost"
        | "inactive"
      deployment_status:
        | "not_started"
        | "building"
        | "deployed"
        | "failed"
        | "archived"
      llm_run_status:
        | "queued"
        | "running"
        | "completed"
        | "failed"
        | "cancelled"
      note_entity_type:
        | "client"
        | "project"
        | "llm_run"
        | "deployment"
        | "general"
      project_status:
        | "new"
        | "analyzing"
        | "audit_completed"
        | "prompts_ready"
        | "in_stitch"
        | "preview_ready"
        | "pitched"
        | "sold"
        | "archived"
      prompt_scope: "global" | "project_override"
      provider_connection_status:
        | "not_tested"
        | "testing"
        | "connected"
        | "invalid"
        | "disabled"
      score_category: "ux" | "ui" | "seo" | "cro" | "copy"
      stitch_screen_status: "pending" | "generating" | "completed" | "failed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      analysis_step_status: [
        "pending",
        "running",
        "completed",
        "warning",
        "failed",
      ],
      artifact_status: ["draft", "active", "archived"],
      audit_category: ["ux", "ui", "seo", "cro", "copy"],
      client_status: [
        "lead",
        "contacted",
        "interested",
        "proposal_sent",
        "negotiating",
        "won",
        "lost",
        "inactive",
      ],
      deployment_status: [
        "not_started",
        "building",
        "deployed",
        "failed",
        "archived",
      ],
      llm_run_status: ["queued", "running", "completed", "failed", "cancelled"],
      note_entity_type: [
        "client",
        "project",
        "llm_run",
        "deployment",
        "general",
      ],
      project_status: [
        "new",
        "analyzing",
        "audit_completed",
        "prompts_ready",
        "in_stitch",
        "preview_ready",
        "pitched",
        "sold",
        "archived",
      ],
      prompt_scope: ["global", "project_override"],
      provider_connection_status: [
        "not_tested",
        "testing",
        "connected",
        "invalid",
        "disabled",
      ],
      score_category: ["ux", "ui", "seo", "cro", "copy"],
      stitch_screen_status: ["pending", "generating", "completed", "failed"],
    },
  },
} as const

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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          case_manager_id: string | null
          created_at: string
          deadline_note: string | null
          fixed_fee_pence: number | null
          id: string
          kind: string
          lead_id: string | null
          next_step: string | null
          org_id: string
          package: string | null
          partner_id: string | null
          priority: string
          ref: string
          registered_at: string | null
          sla_due_at: string | null
          stage: Database["public"]["Enums"]["app_stage"]
          stage_changed_at: string
          submitted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_manager_id?: string | null
          created_at?: string
          deadline_note?: string | null
          fixed_fee_pence?: number | null
          id?: string
          kind?: string
          lead_id?: string | null
          next_step?: string | null
          org_id: string
          package?: string | null
          partner_id?: string | null
          priority?: string
          ref?: string
          registered_at?: string | null
          sla_due_at?: string | null
          stage?: Database["public"]["Enums"]["app_stage"]
          stage_changed_at?: string
          submitted_at?: string | null
          updated_at?: string
        }
        Update: {
          case_manager_id?: string | null
          created_at?: string
          deadline_note?: string | null
          fixed_fee_pence?: number | null
          id?: string
          kind?: string
          lead_id?: string | null
          next_step?: string | null
          org_id?: string
          package?: string | null
          partner_id?: string | null
          priority?: string
          ref?: string
          registered_at?: string | null
          sla_due_at?: string | null
          stage?: Database["public"]["Enums"]["app_stage"]
          stage_changed_at?: string
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_case_manager_id_fkey"
            columns: ["case_manager_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "applications_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          at: string
          before: Json | null
          entity: string
          entity_id: string | null
          id: number
          org_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          at?: string
          before?: Json | null
          entity: string
          entity_id?: string | null
          id?: never
          org_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          at?: string
          before?: Json | null
          entity?: string
          entity_id?: string | null
          id?: never
          org_id?: string | null
        }
        Relationships: []
      }
      catalogue_items: {
        Row: {
          commissionable: boolean
          created_at: string
          default_price_pence: number | null
          id: string
          kind: string
          name: string
          price_note: string | null
          status: string
          vat_code: string | null
        }
        ComputedFields: never
        Insert: {
          commissionable?: boolean
          created_at?: string
          default_price_pence?: number | null
          id?: string
          kind: string
          name: string
          price_note?: string | null
          status?: string
          vat_code?: string | null
        }
        Update: {
          commissionable?: boolean
          created_at?: string
          default_price_pence?: number | null
          id?: string
          kind?: string
          name?: string
          price_note?: string | null
          status?: string
          vat_code?: string | null
        }
        Relationships: []
      }
      commission_entries: {
        Row: {
          amount_pence: number
          application_id: string | null
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          partner_id: string
          payment_id: string | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          application_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          partner_id: string
          payment_id?: string | null
          reason: string
        }
        Update: {
          amount_pence?: number
          application_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          partner_id?: string
          payment_id?: string | null
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_entries_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_entries_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_entries_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_reviews: {
        Row: {
          application_id: string
          checklist_version: number
          created_at: string
          decided_at: string | null
          id: string
          items: NonNullable<Json>
          outcome: string | null
          reviewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          application_id: string
          checklist_version: number
          created_at?: string
          decided_at?: string | null
          id?: string
          items?: NonNullable<Json>
          outcome?: string | null
          reviewer_id?: string | null
        }
        Update: {
          application_id?: string
          checklist_version?: number
          created_at?: string
          decided_at?: string | null
          id?: string
          items?: NonNullable<Json>
          outcome?: string | null
          reviewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compliance_reviews_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compliance_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          application_id: string | null
          created_at: string
          delete_after: string | null
          id: string
          is_identity: boolean
          kind: string
          org_id: string
          review_status: string
          scan_status: string
          storage_path: string | null
          template_id: string | null
          title: string
          trustee_id: string | null
          uploaded_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          created_at?: string
          delete_after?: string | null
          id?: string
          is_identity?: boolean
          kind: string
          org_id: string
          review_status?: string
          scan_status?: string
          storage_path?: string | null
          template_id?: string | null
          title: string
          trustee_id?: string | null
          uploaded_by?: string | null
          version?: number
        }
        Update: {
          application_id?: string | null
          created_at?: string
          delete_after?: string | null
          id?: string
          is_identity?: boolean
          kind?: string
          org_id?: string
          review_status?: string
          scan_status?: string
          storage_path?: string | null
          template_id?: string | null
          title?: string
          trustee_id?: string | null
          uploaded_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "documents_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_trustee_id_fkey"
            columns: ["trustee_id"]
            isOneToOne: false
            referencedRelation: "trustees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_answers: {
        Row: {
          answer: Json | null
          application_id: string
          question_key: string
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          answer?: Json | null
          application_id: string
          question_key: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          answer?: Json | null
          application_id?: string
          question_key?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "intake_answers_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intake_answers_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          org_id: string
          reminded_at: string | null
          revoked_at: string | null
          role: Database["public"]["Enums"]["client_role"]
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          org_id: string
          reminded_at?: string | null
          revoked_at?: string | null
          role: Database["public"]["Enums"]["client_role"]
          token_hash: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          org_id?: string
          reminded_at?: string | null
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["client_role"]
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "invites_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invites_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_pence: number
          application_id: string | null
          created_at: string
          due_at: string | null
          due_event: string | null
          id: string
          label: string
          org_id: string
          paid_at: string | null
          position: number
          provider_ref: string | null
          quote_id: string | null
          ref: string | null
          registration_pence: number
          status: string
          subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          application_id?: string | null
          created_at?: string
          due_at?: string | null
          due_event?: string | null
          id?: string
          label: string
          org_id: string
          paid_at?: string | null
          position?: number
          provider_ref?: string | null
          quote_id?: string | null
          ref?: string | null
          registration_pence?: number
          status?: string
          subscription_id?: string | null
        }
        Update: {
          amount_pence?: number
          application_id?: string | null
          created_at?: string
          due_at?: string | null
          due_event?: string | null
          id?: string
          label?: string
          org_id?: string
          paid_at?: string | null
          position?: number
          provider_ref?: string | null
          quote_id?: string | null
          ref?: string | null
          registration_pence?: number
          status?: string
          subscription_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          about: string | null
          assigned_to: string | null
          booking_ref: string | null
          consultation_at: string | null
          contact_name: string
          contact_preference: string | null
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          jurisdiction: Database["public"]["Enums"]["jurisdiction"] | null
          lost_reason: string | null
          notes: string | null
          org_name: string | null
          organisation_id: string | null
          partner_id: string | null
          phone: string | null
          referral_code: string | null
          source: string
          staff_notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          assigned_to?: string | null
          booking_ref?: string | null
          consultation_at?: string | null
          contact_name: string
          contact_preference?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          lost_reason?: string | null
          notes?: string | null
          org_name?: string | null
          organisation_id?: string | null
          partner_id?: string | null
          phone?: string | null
          referral_code?: string | null
          source?: string
          staff_notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          about?: string | null
          assigned_to?: string | null
          booking_ref?: string | null
          consultation_at?: string | null
          contact_name?: string
          contact_preference?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          lost_reason?: string | null
          notes?: string | null
          org_name?: string | null
          organisation_id?: string | null
          partner_id?: string | null
          phone?: string | null
          referral_code?: string | null
          source?: string
          staff_notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reads: {
        Row: {
          application_id: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          application_id?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reads_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          application_id: string
          approved_at: string | null
          approved_by: string | null
          author_id: string | null
          body: string
          created_at: string
          id: string
          internal: boolean
          needs_client_approval: boolean
        }
        ComputedFields: never
        Insert: {
          application_id: string
          approved_at?: string | null
          approved_by?: string | null
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          internal?: boolean
          needs_client_approval?: boolean
        }
        Update: {
          application_id?: string
          approved_at?: string | null
          approved_by?: string | null
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          internal?: boolean
          needs_client_approval?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "messages_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      org_members: {
        Row: {
          created_at: string
          org_id: string
          role: Database["public"]["Enums"]["client_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          org_id: string
          role: Database["public"]["Enums"]["client_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          org_id?: string
          role?: Database["public"]["Enums"]["client_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organisations: {
        Row: {
          charity_number: string | null
          colour: string | null
          company_number: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          contact_role: string | null
          created_at: string
          id: string
          income_band: string | null
          jurisdiction: Database["public"]["Enums"]["jurisdiction"] | null
          operates_in: Database["public"]["Enums"]["jurisdiction"][]
          proposed_name: string
          purpose: string | null
          registered_name: string | null
          structure: Database["public"]["Enums"]["structure"] | null
          year_end: string | null
        }
        ComputedFields: never
        Insert: {
          charity_number?: string | null
          colour?: string | null
          company_number?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contact_role?: string | null
          created_at?: string
          id?: string
          income_band?: string | null
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          operates_in?: Database["public"]["Enums"]["jurisdiction"][]
          proposed_name: string
          purpose?: string | null
          registered_name?: string | null
          structure?: Database["public"]["Enums"]["structure"] | null
          year_end?: string | null
        }
        Update: {
          charity_number?: string | null
          colour?: string | null
          company_number?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contact_role?: string | null
          created_at?: string
          id?: string
          income_band?: string | null
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          operates_in?: Database["public"]["Enums"]["jurisdiction"][]
          proposed_name?: string
          purpose?: string | null
          registered_name?: string | null
          structure?: Database["public"]["Enums"]["structure"] | null
          year_end?: string | null
        }
        Relationships: []
      }
      partner_members: {
        Row: {
          partner_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          partner_id: string
          user_id: string
        }
        Update: {
          partner_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_members_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          active: boolean
          commission_rate: number
          created_at: string
          id: string
          kind: string | null
          name: string
          payout_details: Json | null
          referral_code: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          commission_rate?: number
          created_at?: string
          id?: string
          kind?: string | null
          name: string
          payout_details?: Json | null
          referral_code: string
        }
        Update: {
          active?: boolean
          commission_rate?: number
          created_at?: string
          id?: string
          kind?: string | null
          name?: string
          payout_details?: Json | null
          referral_code?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_pence: number
          approved_by: string | null
          cleared_at: string | null
          created_at: string
          id: string
          invoice_id: string
          note: string | null
          provider: string
          provider_ref: string | null
          received_on: string | null
          recorded_by: string | null
          reference: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_pence: number
          approved_by?: string | null
          cleared_at?: string | null
          created_at?: string
          id?: string
          invoice_id: string
          note?: string | null
          provider: string
          provider_ref?: string | null
          received_on?: string | null
          recorded_by?: string | null
          reference?: string | null
          status?: string
        }
        Update: {
          amount_pence?: number
          approved_by?: string | null
          cleared_at?: string | null
          created_at?: string
          id?: string
          invoice_id?: string
          note?: string | null
          provider?: string
          provider_ref?: string | null
          received_on?: string | null
          recorded_by?: string | null
          reference?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          colour: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          colour?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
        }
        Update: {
          colour?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      quote_lines: {
        Row: {
          catalogue_item_id: string | null
          description: string
          id: string
          position: number
          quantity: number
          quote_id: string
          registration: boolean
          unit_price_pence: number
        }
        ComputedFields: never
        Insert: {
          catalogue_item_id?: string | null
          description: string
          id?: string
          position?: number
          quantity?: number
          quote_id: string
          registration?: boolean
          unit_price_pence: number
        }
        Update: {
          catalogue_item_id?: string | null
          description?: string
          id?: string
          position?: number
          quantity?: number
          quote_id?: string
          registration?: boolean
          unit_price_pence?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_lines_catalogue_item_id_fkey"
            columns: ["catalogue_item_id"]
            isOneToOne: false
            referencedRelation: "catalogue_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_lines_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          application_id: string | null
          created_at: string
          created_by: string | null
          discount_approved_by: string | null
          discount_pence: number
          expires_at: string | null
          id: string
          note: string | null
          opened_at: string | null
          org_id: string
          ref: string | null
          registration_pence: number | null
          schedule: NonNullable<Json>
          sent_at: string | null
          sent_by: string | null
          status: string
          total_pence: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          application_id?: string | null
          created_at?: string
          created_by?: string | null
          discount_approved_by?: string | null
          discount_pence?: number
          expires_at?: string | null
          id?: string
          note?: string | null
          opened_at?: string | null
          org_id: string
          ref?: string | null
          registration_pence?: number | null
          schedule?: NonNullable<Json>
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          total_pence?: number | null
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          application_id?: string | null
          created_at?: string
          created_by?: string | null
          discount_approved_by?: string | null
          discount_pence?: number
          expires_at?: string | null
          id?: string
          note?: string | null
          opened_at?: string | null
          org_id?: string
          ref?: string | null
          registration_pence?: number | null
          schedule?: NonNullable<Json>
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          total_pence?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotes_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_discount_approved_by_fkey"
            columns: ["discount_approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          allowed: boolean
          area: string
          role: Database["public"]["Enums"]["staff_role"]
        }
        ComputedFields: never
        Insert: {
          allowed?: boolean
          area: string
          role: Database["public"]["Enums"]["staff_role"]
        }
        Update: {
          allowed?: boolean
          area?: string
          role?: Database["public"]["Enums"]["staff_role"]
        }
        Relationships: []
      }
      rules: {
        Row: {
          checked_by: string | null
          id: string
          jurisdiction: Database["public"]["Enums"]["jurisdiction"] | null
          last_checked_at: string | null
          needs_check: boolean
          rule_key: string
          source_url: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          checked_by?: string | null
          id?: string
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          last_checked_at?: string | null
          needs_check?: boolean
          rule_key: string
          source_url?: string | null
          value: NonNullable<Json>
        }
        Update: {
          checked_by?: string | null
          id?: string
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          last_checked_at?: string | null
          needs_check?: boolean
          rule_key?: string
          source_url?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "rules_checked_by_fkey"
            columns: ["checked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_members: {
        Row: {
          active: boolean
          created_at: string
          job_title: string | null
          role: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          job_title?: string | null
          role: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          job_title?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          application_id: string
          created_at: string
          id: string
          reference: string | null
          regulator: string
          status: string
          submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          application_id: string
          created_at?: string
          id?: string
          reference?: string | null
          regulator: string
          status?: string
          submitted_at?: string | null
        }
        Update: {
          application_id?: string
          created_at?: string
          id?: string
          reference?: string | null
          regulator?: string
          status?: string
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "submissions_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          catalogue_item_id: string
          id: string
          org_id: string
          price_pence: number
          provider: string | null
          provider_ref: string | null
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          catalogue_item_id: string
          id?: string
          org_id: string
          price_pence: number
          provider?: string | null
          provider_ref?: string | null
          started_at?: string
          status?: string
        }
        Update: {
          catalogue_item_id?: string
          id?: string
          org_id?: string
          price_pence?: number
          provider?: string | null
          provider_ref?: string | null
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_catalogue_item_id_fkey"
            columns: ["catalogue_item_id"]
            isOneToOne: false
            referencedRelation: "catalogue_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          application_id: string | null
          created_at: string
          done_at: string | null
          due_at: string | null
          id: string
          org_id: string | null
          owner_id: string | null
          source: string
          title: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          created_at?: string
          done_at?: string | null
          due_at?: string | null
          id?: string
          org_id?: string | null
          owner_id?: string | null
          source?: string
          title: string
        }
        Update: {
          application_id?: string | null
          created_at?: string
          done_at?: string | null
          due_at?: string | null
          id?: string
          org_id?: string | null
          owner_id?: string | null
          source?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      templates: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          id: string
          jurisdiction: Database["public"]["Enums"]["jurisdiction"] | null
          kind: string
          name: string
          status: string
          storage_path: string | null
          structure: Database["public"]["Enums"]["structure"] | null
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          kind: string
          name: string
          status?: string
          storage_path?: string | null
          structure?: Database["public"]["Enums"]["structure"] | null
          version?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          jurisdiction?: Database["public"]["Enums"]["jurisdiction"] | null
          kind?: string
          name?: string
          status?: string
          storage_path?: string | null
          structure?: Database["public"]["Enums"]["structure"] | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "templates_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trustees: {
        Row: {
          created_at: string
          declaration_status: string
          email: string | null
          full_name: string
          id: string
          id_check_ref: string | null
          id_check_status: string
          org_id: string
          position: string | null
          signed_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          declaration_status?: string
          email?: string | null
          full_name: string
          id?: string
          id_check_ref?: string | null
          id_check_status?: string
          org_id: string
          position?: string | null
          signed_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          declaration_status?: string
          email?: string | null
          full_name?: string
          id?: string
          id_check_ref?: string | null
          id_check_status?: string
          org_id?: string
          position?: string | null
          signed_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trustees_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trustees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_prefs: {
        Row: {
          key: string
          user_id: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          user_id: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          user_id?: string
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "user_prefs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      message_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          application_id: string
          last_at: string
          last_author: string
          last_body: string
          last_from_staff: boolean
          unread: number
        }[]
      }
    }
    Enums: {
      app_stage:
        | "quote"
        | "intake"
        | "documents"
        | "trustees"
        | "drafting"
        | "compliance"
        | "submitted"
        | "registered"
        | "refused"
        | "withdrawn"
      client_role: "owner" | "contributor" | "trustee" | "viewer"
      jurisdiction: "england_wales" | "scotland" | "northern_ireland"
      staff_role: "super_admin" | "compliance" | "case_officer" | "finance"
      structure:
        | "cio_foundation"
        | "cio_association"
        | "scio"
        | "clg"
        | "trust"
        | "unincorporated"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_stage: [
        "quote",
        "intake",
        "documents",
        "trustees",
        "drafting",
        "compliance",
        "submitted",
        "registered",
        "refused",
        "withdrawn",
      ],
      client_role: ["owner", "contributor", "trustee", "viewer"],
      jurisdiction: ["england_wales", "scotland", "northern_ireland"],
      staff_role: ["super_admin", "compliance", "case_officer", "finance"],
      structure: [
        "cio_foundation",
        "cio_association",
        "scio",
        "clg",
        "trust",
        "unincorporated",
      ],
    },
  },
} as const


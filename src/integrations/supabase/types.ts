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
      attendance: {
        Row: {
          clock_in: string
          clock_out: string | null
          created_at: string
          edited_by: string | null
          helper_id: string | null
          id: string
          is_helper: boolean
          note: string | null
          reservation_id: string | null
          source: string
          updated_at: string
          user_id: string | null
          work_date: string
        }
        Insert: {
          clock_in?: string
          clock_out?: string | null
          created_at?: string
          edited_by?: string | null
          helper_id?: string | null
          id?: string
          is_helper?: boolean
          note?: string | null
          reservation_id?: string | null
          source?: string
          updated_at?: string
          user_id?: string | null
          work_date?: string
        }
        Update: {
          clock_in?: string
          clock_out?: string | null
          created_at?: string
          edited_by?: string | null
          helper_id?: string | null
          id?: string
          is_helper?: boolean
          note?: string | null
          reservation_id?: string | null
          source?: string
          updated_at?: string
          user_id?: string | null
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_edited_by_fkey"
            columns: ["edited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_breaks: {
        Row: {
          attendance_id: string
          break_end: string | null
          break_start: string
          created_at: string
          id: string
          note: string | null
          updated_at: string
        }
        Insert: {
          attendance_id: string
          break_end?: string | null
          break_start?: string
          created_at?: string
          id?: string
          note?: string | null
          updated_at?: string
        }
        Update: {
          attendance_id?: string
          break_end?: string | null
          break_start?: string
          created_at?: string
          id?: string
          note?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_breaks_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendance"
            referencedColumns: ["id"]
          },
        ]
      }
      client_contacts: {
        Row: {
          client_id: string
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_primary: boolean
          note: string | null
          phone: string | null
          role: string | null
          updated_at: string
        }
        Insert: {
          client_id: string
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          is_primary?: boolean
          note?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_primary?: boolean
          note?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_contacts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          address: string | null
          company_name: string
          contact_person: string | null
          created_at: string
          created_by: string | null
          dic: string | null
          email: string | null
          ic_dph: string | null
          ico: string | null
          id: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          company_name: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          dic?: string | null
          email?: string | null
          ic_dph?: string | null
          ico?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          company_name?: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          dic?: string | null
          email?: string | null
          ic_dph?: string | null
          ico?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      company_settings: {
        Row: {
          address: string | null
          company_name: string
          contact_person: string | null
          created_at: string
          default_quote_note: string | null
          dic: string | null
          email: string | null
          iban: string | null
          ic_dph: string | null
          ico: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          company_name?: string
          contact_person?: string | null
          created_at?: string
          default_quote_note?: string | null
          dic?: string | null
          email?: string | null
          iban?: string | null
          ic_dph?: string | null
          ico?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          company_name?: string
          contact_person?: string | null
          created_at?: string
          default_quote_note?: string | null
          dic?: string | null
          email?: string | null
          iban?: string | null
          ic_dph?: string | null
          ico?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contracts: {
        Row: {
          contract_number: string | null
          created_at: string
          created_by: string | null
          data: Json
          id: string
          quote_id: string | null
          reservation_id: string
          signature_client: string | null
          signature_company: string | null
          signed_at: string | null
          signed_by_name: string | null
          status: Database["public"]["Enums"]["document_status"]
          terms: Json
          total_with_vat: number | null
          updated_at: string
        }
        Insert: {
          contract_number?: string | null
          created_at?: string
          created_by?: string | null
          data?: Json
          id?: string
          quote_id?: string | null
          reservation_id: string
          signature_client?: string | null
          signature_company?: string | null
          signed_at?: string | null
          signed_by_name?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          terms?: Json
          total_with_vat?: number | null
          updated_at?: string
        }
        Update: {
          contract_number?: string | null
          created_at?: string
          created_by?: string | null
          data?: Json
          id?: string
          quote_id?: string | null
          reservation_id?: string
          signature_client?: string | null
          signature_company?: string | null
          signed_at?: string | null
          signed_by_name?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          terms?: Json
          total_with_vat?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          created_at: string
          last_read_at: string
          user_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          type: string
        }
        Insert: {
          created_at?: string
          id?: string
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          type?: string
        }
        Relationships: []
      }
      damaged_items: {
        Row: {
          created_at: string
          description: string | null
          furniture_item_id: string
          id: string
          photo_paths: string[]
          qty: number
          reason: string | null
          reported_at: string
          reported_by: string | null
          reservation_id: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          status: string
          stock_applied: boolean
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          furniture_item_id: string
          id?: string
          photo_paths?: string[]
          qty: number
          reason?: string | null
          reported_at?: string
          reported_by?: string | null
          reservation_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
          stock_applied?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          furniture_item_id?: string
          id?: string
          photo_paths?: string[]
          qty?: number
          reason?: string | null
          reported_at?: string
          reported_by?: string | null
          reservation_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          status?: string
          stock_applied?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "damaged_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "furniture_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "damaged_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "damaged_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "web_content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "damaged_items_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          kind: string
          metadata: Json
          provider_id: string | null
          recipient: string
          status: string
          subject: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          kind: string
          metadata?: Json
          provider_id?: string | null
          recipient: string
          status: string
          subject: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          kind?: string
          metadata?: Json
          provider_id?: string | null
          recipient?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      email_settings: {
        Row: {
          from_email: string
          from_name: string
          id: number
          inquiry_notify_subject_template: string
          notification_recipients: string[]
          quote_subject_template: string
          reply_to_email: string | null
          survey_filled_subject_template: string
          survey_link_subject_template: string
          updated_at: string
        }
        Insert: {
          from_email?: string
          from_name?: string
          id?: number
          inquiry_notify_subject_template?: string
          notification_recipients?: string[]
          quote_subject_template?: string
          reply_to_email?: string | null
          survey_filled_subject_template?: string
          survey_link_subject_template?: string
          updated_at?: string
        }
        Update: {
          from_email?: string
          from_name?: string
          id?: number
          inquiry_notify_subject_template?: string
          notification_recipients?: string[]
          quote_subject_template?: string
          reply_to_email?: string | null
          survey_filled_subject_template?: string
          survey_link_subject_template?: string
          updated_at?: string
        }
        Relationships: []
      }
      furniture_categories: {
        Row: {
          code: string
          created_at: string
          display_order: number
          id: string
          name: string
        }
        Insert: {
          code: string
          created_at?: string
          display_order?: number
          id?: string
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          display_order?: number
          id?: string
          name?: string
        }
        Relationships: []
      }
      furniture_items: {
        Row: {
          active: boolean
          availability_warning: boolean
          category_id: string
          color: string | null
          created_at: string
          damaged_qty: number
          dimensions: string | null
          id: string
          internal_code: string
          name: string
          note: string | null
          photo_url: string | null
          price_fixed: number | null
          price_per_day: number | null
          public_description: string | null
          public_price: number | null
          public_visible: boolean
          retired_qty: number
          total_qty: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          availability_warning?: boolean
          category_id: string
          color?: string | null
          created_at?: string
          damaged_qty?: number
          dimensions?: string | null
          id?: string
          internal_code: string
          name: string
          note?: string | null
          photo_url?: string | null
          price_fixed?: number | null
          price_per_day?: number | null
          public_description?: string | null
          public_price?: number | null
          public_visible?: boolean
          retired_qty?: number
          total_qty?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          availability_warning?: boolean
          category_id?: string
          color?: string | null
          created_at?: string
          damaged_qty?: number
          dimensions?: string | null
          id?: string
          internal_code?: string
          name?: string
          note?: string | null
          photo_url?: string | null
          price_fixed?: number | null
          price_per_day?: number | null
          public_description?: string | null
          public_price?: number | null
          public_visible?: boolean
          retired_qty?: number
          total_qty?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "furniture_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "furniture_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "furniture_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      galleries: {
        Row: {
          cover_image_url: string | null
          created_at: string
          description: string | null
          event_date: string | null
          id: string
          is_active: boolean
          slug: string
          sort_order: number
          title: string
          updated_at: string
          venue: string | null
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          id?: string
          is_active?: boolean
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
          venue?: string | null
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          id?: string
          is_active?: boolean
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
          venue?: string | null
        }
        Relationships: []
      }
      gallery_images: {
        Row: {
          caption: string | null
          created_at: string
          gallery_id: string
          id: string
          image_url: string
          sort_order: number
        }
        Insert: {
          caption?: string | null
          created_at?: string
          gallery_id: string
          id?: string
          image_url: string
          sort_order?: number
        }
        Update: {
          caption?: string | null
          created_at?: string
          gallery_id?: string
          id?: string
          image_url?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "gallery_images_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "galleries"
            referencedColumns: ["id"]
          },
        ]
      }
      helpers: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          note: string | null
          pin_hash: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          note?: string | null
          pin_hash: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          note?: string | null
          pin_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          client_id: string | null
          company: string | null
          created_at: string
          created_by_user_id: string | null
          email: string
          event_end_at: string | null
          event_start_at: string | null
          id: string
          items: Json
          message: string | null
          name: string
          phone: string | null
          reservation_id: string | null
          source_ip: string | null
          status: string
          updated_at: string
          user_agent: string | null
          venue: string | null
        }
        Insert: {
          client_id?: string | null
          company?: string | null
          created_at?: string
          created_by_user_id?: string | null
          email: string
          event_end_at?: string | null
          event_start_at?: string | null
          id?: string
          items?: Json
          message?: string | null
          name: string
          phone?: string | null
          reservation_id?: string | null
          source_ip?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
          venue?: string | null
        }
        Update: {
          client_id?: string | null
          company?: string | null
          created_at?: string
          created_by_user_id?: string | null
          email?: string
          event_end_at?: string | null
          event_start_at?: string | null
          id?: string
          items?: Json
          message?: string | null
          name?: string
          phone?: string | null
          reservation_id?: string | null
          source_ip?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiry_items: {
        Row: {
          created_at: string
          furniture_item_id: string | null
          id: string
          inquiry_id: string
          item_code: string | null
          item_name: string
          note: string | null
          quantity: number
          sort_order: number
        }
        Insert: {
          created_at?: string
          furniture_item_id?: string | null
          id?: string
          inquiry_id: string
          item_code?: string | null
          item_name: string
          note?: string | null
          quantity: number
          sort_order?: number
        }
        Update: {
          created_at?: string
          furniture_item_id?: string | null
          id?: string
          inquiry_id?: string
          item_code?: string | null
          item_name?: string
          note?: string | null
          quantity?: number
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "furniture_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "web_content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      layout_templates: {
        Row: {
          created_at: string
          created_by: string | null
          data: Json
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data: Json
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data?: Json
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      logistics: {
        Row: {
          assigned_to: string | null
          created_at: string
          id: string
          internal_note: string | null
          load_time: string | null
          reservation_id: string
          return_time: string | null
          unload_time: string | null
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          id?: string
          internal_note?: string | null
          load_time?: string | null
          reservation_id: string
          return_time?: string | null
          unload_time?: string | null
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          id?: string
          internal_note?: string | null
          load_time?: string | null
          reservation_id?: string
          return_time?: string | null
          unload_time?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "logistics_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      logistics_surveys: {
        Row: {
          access_note: string | null
          access_type: string | null
          address_override: string | null
          created_at: string
          distance_info: string | null
          door_width: string | null
          elevator_info: string | null
          floor: string | null
          has_elevator: boolean | null
          id: string
          notes: string | null
          onsite_contact_name: string | null
          onsite_contact_phone: string | null
          parking_available: boolean | null
          parking_note: string | null
          prearrival_contact_name: string | null
          prearrival_contact_phone: string | null
          reservation_id: string
          status: string
          submitted_at: string | null
          time_restrictions: string | null
          token: string
          updated_at: string
        }
        Insert: {
          access_note?: string | null
          access_type?: string | null
          address_override?: string | null
          created_at?: string
          distance_info?: string | null
          door_width?: string | null
          elevator_info?: string | null
          floor?: string | null
          has_elevator?: boolean | null
          id?: string
          notes?: string | null
          onsite_contact_name?: string | null
          onsite_contact_phone?: string | null
          parking_available?: boolean | null
          parking_note?: string | null
          prearrival_contact_name?: string | null
          prearrival_contact_phone?: string | null
          reservation_id: string
          status?: string
          submitted_at?: string | null
          time_restrictions?: string | null
          token?: string
          updated_at?: string
        }
        Update: {
          access_note?: string | null
          access_type?: string | null
          address_override?: string | null
          created_at?: string
          distance_info?: string | null
          door_width?: string | null
          elevator_info?: string | null
          floor?: string | null
          has_elevator?: boolean | null
          id?: string
          notes?: string | null
          onsite_contact_name?: string | null
          onsite_contact_phone?: string | null
          parking_available?: boolean | null
          parking_note?: string | null
          prearrival_contact_name?: string | null
          prearrival_contact_phone?: string | null
          reservation_id?: string
          status?: string
          submitted_at?: string | null
          time_restrictions?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "logistics_surveys_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: true
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      message_mentions: {
        Row: {
          message_id: string
          user_id: string
        }
        Insert: {
          message_id: string
          user_id: string
        }
        Update: {
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_mentions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachment_mime: string | null
          attachment_name: string | null
          attachment_path: string | null
          body: string | null
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        Insert: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          body?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          body?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          email: string
          full_name: string | null
          ics_token: string
          id: string
          job_title: string | null
          phone: string | null
          updated_at: string
          username: string | null
          work_email: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string
          email: string
          full_name?: string | null
          ics_token?: string
          id: string
          job_title?: string | null
          phone?: string | null
          updated_at?: string
          username?: string | null
          work_email?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          full_name?: string | null
          ics_token?: string
          id?: string
          job_title?: string | null
          phone?: string | null
          updated_at?: string
          username?: string | null
          work_email?: string | null
        }
        Relationships: []
      }
      protocol_items: {
        Row: {
          condition: Database["public"]["Enums"]["protocol_item_condition"]
          created_at: string
          damage_report_id: string | null
          furniture_item_id: string | null
          id: string
          item_code: string | null
          item_name: string
          note: string | null
          protocol_id: string
          qty_actual: number
          qty_expected: number
        }
        Insert: {
          condition?: Database["public"]["Enums"]["protocol_item_condition"]
          created_at?: string
          damage_report_id?: string | null
          furniture_item_id?: string | null
          id?: string
          item_code?: string | null
          item_name: string
          note?: string | null
          protocol_id: string
          qty_actual?: number
          qty_expected?: number
        }
        Update: {
          condition?: Database["public"]["Enums"]["protocol_item_condition"]
          created_at?: string
          damage_report_id?: string | null
          furniture_item_id?: string | null
          id?: string
          item_code?: string | null
          item_name?: string
          note?: string | null
          protocol_id?: string
          qty_actual?: number
          qty_expected?: number
        }
        Relationships: [
          {
            foreignKeyName: "protocol_items_damage_report_id_fkey"
            columns: ["damage_report_id"]
            isOneToOne: false
            referencedRelation: "damaged_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protocol_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "furniture_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protocol_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protocol_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "web_content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protocol_items_protocol_id_fkey"
            columns: ["protocol_id"]
            isOneToOne: false
            referencedRelation: "protocols"
            referencedColumns: ["id"]
          },
        ]
      }
      protocols: {
        Row: {
          created_at: string
          created_by: string | null
          data: Json
          id: string
          issued_at: string
          issued_by: string | null
          issued_by_name: string | null
          notes: string | null
          protocol_number: string | null
          received_by_name: string | null
          related_handover_id: string | null
          reservation_id: string
          signature_client: string | null
          signature_company: string | null
          signed_at: string | null
          status: Database["public"]["Enums"]["document_status"]
          type: Database["public"]["Enums"]["protocol_type"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data?: Json
          id?: string
          issued_at?: string
          issued_by?: string | null
          issued_by_name?: string | null
          notes?: string | null
          protocol_number?: string | null
          received_by_name?: string | null
          related_handover_id?: string | null
          reservation_id: string
          signature_client?: string | null
          signature_company?: string | null
          signed_at?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          type: Database["public"]["Enums"]["protocol_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data?: Json
          id?: string
          issued_at?: string
          issued_by?: string | null
          issued_by_name?: string | null
          notes?: string | null
          protocol_number?: string | null
          received_by_name?: string | null
          related_handover_id?: string | null
          reservation_id?: string
          signature_client?: string | null
          signature_company?: string | null
          signed_at?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          type?: Database["public"]["Enums"]["protocol_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "protocols_related_handover_id_fkey"
            columns: ["related_handover_id"]
            isOneToOne: false
            referencedRelation: "protocols"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "protocols_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      public_carts: {
        Row: {
          created_at: string
          id: string
          items: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          items?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          items?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quote_items: {
        Row: {
          created_at: string
          days: number
          furniture_item_id: string | null
          id: string
          kind: Database["public"]["Enums"]["quote_item_kind"]
          line_total: number
          name: string
          price_mode: Database["public"]["Enums"]["quote_price_mode"]
          qty: number
          quote_id: string
          sort_order: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          days?: number
          furniture_item_id?: string | null
          id?: string
          kind: Database["public"]["Enums"]["quote_item_kind"]
          line_total?: number
          name: string
          price_mode?: Database["public"]["Enums"]["quote_price_mode"]
          qty?: number
          quote_id: string
          sort_order?: number
          unit_price?: number
        }
        Update: {
          created_at?: string
          days?: number
          furniture_item_id?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["quote_item_kind"]
          line_total?: number
          name?: string
          price_mode?: Database["public"]["Enums"]["quote_price_mode"]
          qty?: number
          quote_id?: string
          sort_order?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "furniture_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "web_content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          address: string | null
          client_id: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          discount_amount: number | null
          discount_type: Database["public"]["Enums"]["quote_adjust_type"]
          discount_value: number
          dismantling_date: string | null
          event_date: string | null
          event_end_at: string | null
          event_start_at: string | null
          id: string
          installation_date: string | null
          is_current: boolean
          issue_date: string
          notes: string | null
          parent_version_id: string | null
          quote_group_id: string
          quote_number: string
          reservation_id: string | null
          status: Database["public"]["Enums"]["quote_status"]
          subtotal: number
          surcharge_label: string | null
          surcharge_type: Database["public"]["Enums"]["quote_adjust_type"]
          surcharge_value: number
          total_with_vat: number
          total_without_vat: number
          updated_at: string
          valid_until: string | null
          vat_amount: number
          vat_rate: number
          venue: string | null
          version_number: number
        }
        Insert: {
          address?: string | null
          client_id?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          discount_amount?: number | null
          discount_type?: Database["public"]["Enums"]["quote_adjust_type"]
          discount_value?: number
          dismantling_date?: string | null
          event_date?: string | null
          event_end_at?: string | null
          event_start_at?: string | null
          id?: string
          installation_date?: string | null
          is_current?: boolean
          issue_date?: string
          notes?: string | null
          parent_version_id?: string | null
          quote_group_id?: string
          quote_number: string
          reservation_id?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          subtotal?: number
          surcharge_label?: string | null
          surcharge_type?: Database["public"]["Enums"]["quote_adjust_type"]
          surcharge_value?: number
          total_with_vat?: number
          total_without_vat?: number
          updated_at?: string
          valid_until?: string | null
          vat_amount?: number
          vat_rate?: number
          venue?: string | null
          version_number?: number
        }
        Update: {
          address?: string | null
          client_id?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          discount_amount?: number | null
          discount_type?: Database["public"]["Enums"]["quote_adjust_type"]
          discount_value?: number
          dismantling_date?: string | null
          event_date?: string | null
          event_end_at?: string | null
          event_start_at?: string | null
          id?: string
          installation_date?: string | null
          is_current?: boolean
          issue_date?: string
          notes?: string | null
          parent_version_id?: string | null
          quote_group_id?: string
          quote_number?: string
          reservation_id?: string | null
          status?: Database["public"]["Enums"]["quote_status"]
          subtotal?: number
          surcharge_label?: string | null
          surcharge_type?: Database["public"]["Enums"]["quote_adjust_type"]
          surcharge_value?: number
          total_with_vat?: number
          total_without_vat?: number
          updated_at?: string
          valid_until?: string | null
          vat_amount?: number
          vat_rate?: number
          venue?: string | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "client_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_parent_version_id_fkey"
            columns: ["parent_version_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_items: {
        Row: {
          created_at: string
          furniture_item_id: string
          id: string
          qty: number
          reservation_id: string
        }
        Insert: {
          created_at?: string
          furniture_item_id: string
          id?: string
          qty: number
          reservation_id: string
        }
        Update: {
          created_at?: string
          furniture_item_id?: string
          id?: string
          qty?: number
          reservation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservation_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "furniture_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_items_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: false
            referencedRelation: "web_content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_items_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_signups: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          helper_id: string
          id: string
          note: string | null
          reservation_id: string
          staff_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          helper_id: string
          id?: string
          note?: string | null
          reservation_id: string
          staff_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          helper_id?: string
          id?: string
          note?: string | null
          reservation_id?: string
          staff_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservation_signups_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_signups_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_signups_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "reservation_staff"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_staff: {
        Row: {
          actual_arrival: string | null
          actual_departure: string | null
          arrived: boolean
          created_at: string
          created_by: string | null
          departed: boolean
          external_name: string | null
          helper_id: string | null
          id: string
          note: string | null
          planned_end: string | null
          planned_start: string | null
          reservation_id: string
          role: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          actual_arrival?: string | null
          actual_departure?: string | null
          arrived?: boolean
          created_at?: string
          created_by?: string | null
          departed?: boolean
          external_name?: string | null
          helper_id?: string | null
          id?: string
          note?: string | null
          planned_end?: string | null
          planned_start?: string | null
          reservation_id: string
          role?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          actual_arrival?: string | null
          actual_departure?: string | null
          arrived?: boolean
          created_at?: string
          created_by?: string | null
          departed?: boolean
          external_name?: string | null
          helper_id?: string | null
          id?: string
          note?: string | null
          planned_end?: string | null
          planned_start?: string | null
          reservation_id?: string
          role?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reservation_staff_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservation_staff_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          from_status: Database["public"]["Enums"]["reservation_status"] | null
          id: string
          note: string | null
          reservation_id: string
          to_status: Database["public"]["Enums"]["reservation_status"]
        }
        Insert: {
          changed_by?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["reservation_status"] | null
          id?: string
          note?: string | null
          reservation_id: string
          to_status: Database["public"]["Enums"]["reservation_status"]
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["reservation_status"] | null
          id?: string
          note?: string | null
          reservation_id?: string
          to_status?: Database["public"]["Enums"]["reservation_status"]
        }
        Relationships: [
          {
            foreignKeyName: "reservation_status_history_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "reservations"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          address: string | null
          available_from_at: string
          client_id: string | null
          color: string | null
          contact_id: string | null
          contact_person: string | null
          created_at: string
          created_by: string | null
          depart_at: string | null
          email: string | null
          event_end_at: string | null
          event_name: string
          event_start_at: string | null
          id: string
          layout: Json | null
          load_at: string
          note: string | null
          phone: string | null
          quote_group_id: string | null
          return_at: string | null
          status: Database["public"]["Enums"]["reservation_status"]
          trip_count: number
          updated_at: string
          vehicle_id: string | null
          venue: string | null
        }
        Insert: {
          address?: string | null
          available_from_at: string
          client_id?: string | null
          color?: string | null
          contact_id?: string | null
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          depart_at?: string | null
          email?: string | null
          event_end_at?: string | null
          event_name: string
          event_start_at?: string | null
          id?: string
          layout?: Json | null
          load_at: string
          note?: string | null
          phone?: string | null
          quote_group_id?: string | null
          return_at?: string | null
          status?: Database["public"]["Enums"]["reservation_status"]
          trip_count?: number
          updated_at?: string
          vehicle_id?: string | null
          venue?: string | null
        }
        Update: {
          address?: string | null
          available_from_at?: string
          client_id?: string | null
          color?: string | null
          contact_id?: string | null
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          depart_at?: string | null
          email?: string | null
          event_end_at?: string | null
          event_name?: string
          event_start_at?: string | null
          id?: string
          layout?: Json | null
          load_at?: string
          note?: string | null
          phone?: string | null
          quote_group_id?: string | null
          return_at?: string | null
          status?: Database["public"]["Enums"]["reservation_status"]
          trip_count?: number
          updated_at?: string
          vehicle_id?: string | null
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reservations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "client_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      site_slides: {
        Row: {
          created_at: string
          cta_link: string | null
          cta_text: string | null
          id: string
          image_url: string
          image_url_after: string | null
          image_url_before: string | null
          is_active: boolean
          sort_order: number
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          id?: string
          image_url: string
          image_url_after?: string | null
          image_url_before?: string | null
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          id?: string
          image_url?: string
          image_url_after?: string | null
          image_url_before?: string | null
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          created_at: string
          granted: boolean
          permission: Database["public"]["Enums"]["app_permission"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          granted?: boolean
          permission: Database["public"]["Enums"]["app_permission"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted?: boolean
          permission?: Database["public"]["Enums"]["app_permission"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          brand: string | null
          capacity_kg: number | null
          created_at: string
          id: string
          license_plate: string | null
          model: string | null
          name: string
          note: string | null
          status: string
          updated_at: string
          vehicle_type: string | null
          volume_m3: number | null
          year: number | null
        }
        Insert: {
          brand?: string | null
          capacity_kg?: number | null
          created_at?: string
          id?: string
          license_plate?: string | null
          model?: string | null
          name: string
          note?: string | null
          status?: string
          updated_at?: string
          vehicle_type?: string | null
          volume_m3?: number | null
          year?: number | null
        }
        Update: {
          brand?: string | null
          capacity_kg?: number | null
          created_at?: string
          id?: string
          license_plate?: string | null
          model?: string | null
          name?: string
          note?: string | null
          status?: string
          updated_at?: string
          vehicle_type?: string | null
          volume_m3?: number | null
          year?: number | null
        }
        Relationships: []
      }
      web_visibility: {
        Row: {
          furniture_item_id: string
          updated_at: string
          updated_by: string | null
          visible: boolean
          web_order: number | null
          web_order_all: number | null
        }
        Insert: {
          furniture_item_id: string
          updated_at?: string
          updated_by?: string | null
          visible?: boolean
          web_order?: number | null
          web_order_all?: number | null
        }
        Update: {
          furniture_item_id?: string
          updated_at?: string
          updated_by?: string | null
          visible?: boolean
          web_order?: number | null
          web_order_all?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "web_visibility_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: true
            referencedRelation: "furniture_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "web_visibility_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: true
            referencedRelation: "products_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "web_visibility_furniture_item_id_fkey"
            columns: ["furniture_item_id"]
            isOneToOne: true
            referencedRelation: "web_content_items"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      categories_public: {
        Row: {
          id: string | null
          name: string | null
          slug: string | null
          sort_order: number | null
        }
        Insert: {
          id?: string | null
          name?: string | null
          slug?: string | null
          sort_order?: number | null
        }
        Update: {
          id?: string | null
          name?: string | null
          slug?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      products_public: {
        Row: {
          available_qty: number | null
          category: string | null
          category_name: string | null
          color: string | null
          description: string | null
          dimensions: string | null
          id: string | null
          image_urls: string[] | null
          name: string | null
          slug: string | null
          sort_key: string | null
          web_order: number | null
          web_order_all: number | null
        }
        Relationships: []
      }
      web_content_items: {
        Row: {
          category_name: string | null
          display_order: number | null
          has_photo: boolean | null
          id: string | null
          internal_code: string | null
          name: string | null
          photo_public_url: string | null
          web_order: number | null
          web_order_all: number | null
          web_visibility_updated_at: string | null
          web_visible: boolean | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_reservation_signup: {
        Args: { _signup_id: string }
        Returns: string
      }
      can_decide_signups: {
        Args: { _uid: string }
        Returns: boolean
      }
      check_item_availability: {
        Args: {
          _exclude_reservation?: string
          _from: string
          _item_id: string
          _to: string
        }
        Returns: {
          available: number
          damaged: number
          reserved: number
          retired: number
          total: number
        }[]
      }
      decline_reservation_signup: {
        Args: { _signup_id: string }
        Returns: undefined
      }
      get_my_ics_token: {
        Args: Record<string, never>
        Returns: string | null
      }
      get_or_create_direct_conversation: {
        Args: { _other: string }
        Returns: string
      }
      has_permission: {
        Args: {
          _perm: Database["public"]["Enums"]["app_permission"]
          _uid: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hash_helper_pin: {
        Args: { _helper_id: string; _pin: string }
        Returns: string
      }
      helper_punch: {
        Args: { _action: string; _helper_id: string }
        Returns: Json
      }
      helper_status: { Args: { _helper_id: string }; Returns: Json }
      is_conversation_participant: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      overbooked_reservation_ids: {
        Args: { _ids: string[] }
        Returns: {
          reservation_id: string
        }[]
      }
      replace_reservation_items: {
        Args: { _items: Json; _reservation_id: string }
        Returns: number
      }
      rotate_my_ics_token: {
        Args: Record<string, never>
        Returns: string
      }
      set_current_quote_version: {
        Args: { _quote_id: string }
        Returns: undefined
      }
      soft_delete_quote: {
        Args: { _quote_id: string }
        Returns: string | null
      }
      verify_helper_pin: {
        Args: { _helper_id: string; _pin: string }
        Returns: string
      }
    }
    Enums: {
      app_permission:
        | "warehouse.view"
        | "warehouse.edit"
        | "reservations.view"
        | "reservations.edit"
        | "quotes.view"
        | "quotes.edit"
        | "clients.view"
        | "clients.edit"
        | "logistics.view"
        | "logistics.edit"
        | "contracts.view"
        | "contracts.edit"
        | "maintenance.view"
        | "maintenance.edit"
        | "attendance.view_all"
        | "attendance.edit_all"
        | "chat.access"
        | "layouts.view"
        | "layouts.edit"
        | "settings.manage"
        | "users.manage"
      app_role: "admin" | "manager" | "warehouse"
      document_status: "draft" | "signed"
      protocol_item_condition: "ok" | "damaged" | "missing"
      protocol_type: "handover" | "return"
      quote_adjust_type: "none" | "percent" | "fixed"
      quote_item_kind: "furniture" | "service" | "other"
      quote_price_mode: "per_day" | "fixed" | "service"
      quote_status: "draft" | "sent" | "approved" | "rejected"
      reservation_status:
        | "inquiry"
        | "quote"
        | "confirmed"
        | "in_progress"
        | "returned"
        | "invoiced"
        | "cancelled"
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
      app_permission: [
        "warehouse.view",
        "warehouse.edit",
        "reservations.view",
        "reservations.edit",
        "quotes.view",
        "quotes.edit",
        "clients.view",
        "clients.edit",
        "logistics.view",
        "logistics.edit",
        "contracts.view",
        "contracts.edit",
        "maintenance.view",
        "maintenance.edit",
        "attendance.view_all",
        "attendance.edit_all",
        "chat.access",
        "layouts.view",
        "layouts.edit",
        "settings.manage",
        "users.manage",
      ],
      app_role: ["admin", "manager", "warehouse"],
      document_status: ["draft", "signed"],
      protocol_item_condition: ["ok", "damaged", "missing"],
      protocol_type: ["handover", "return"],
      quote_adjust_type: ["none", "percent", "fixed"],
      quote_item_kind: ["furniture", "service", "other"],
      quote_price_mode: ["per_day", "fixed", "service"],
      quote_status: ["draft", "sent", "approved", "rejected"],
      reservation_status: [
        "inquiry",
        "quote",
        "confirmed",
        "in_progress",
        "returned",
        "invoiced",
        "cancelled",
      ],
    },
  },
} as const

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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string
          email: string
        }
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      demandes_audit: {
        Row: {
          besoins: string[]
          budget: string
          consent_confidentialite: boolean
          consent_marketing: boolean
          created_at: string
          email: string
          email_confirmation_ok: boolean | null
          email_notification_ok: boolean | null
          entreprise: string
          fichiers: string[]
          formule: string | null
          id: string
          ip_hash: string
          liens: string[]
          message: string | null
          nom: string
          secteur: string
          statut: string
          telephone: string
        }
        Insert: {
          besoins: string[]
          budget: string
          consent_confidentialite: boolean
          consent_marketing?: boolean
          created_at?: string
          email: string
          email_confirmation_ok?: boolean | null
          email_notification_ok?: boolean | null
          entreprise: string
          fichiers?: string[]
          formule?: string | null
          id?: string
          ip_hash: string
          liens?: string[]
          message?: string | null
          nom: string
          secteur: string
          statut?: string
          telephone: string
        }
        Update: {
          besoins?: string[]
          budget?: string
          consent_confidentialite?: boolean
          consent_marketing?: boolean
          created_at?: string
          email?: string
          email_confirmation_ok?: boolean | null
          email_notification_ok?: boolean | null
          entreprise?: string
          fichiers?: string[]
          formule?: string | null
          id?: string
          ip_hash?: string
          liens?: string[]
          message?: string | null
          nom?: string
          secteur?: string
          statut?: string
          telephone?: string
        }
        Relationships: []
      }
      envois_audit: {
        Row: {
          created_at: string
          ip_hash: string
          nb_urls: number
          upload_id: string
        }
        Insert: {
          created_at?: string
          ip_hash: string
          nb_urls: number
          upload_id: string
        }
        Update: {
          created_at?: string
          ip_hash?: string
          nb_urls?: number
          upload_id?: string
        }
        Relationships: []
      }
      faq: {
        Row: {
          created_at: string
          id: string
          ordre: number
          publie: boolean
          question: string
          reponse: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          ordre?: number
          publie?: boolean
          question: string
          reponse: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          ordre?: number
          publie?: boolean
          question?: string
          reponse?: string
          updated_at?: string
        }
        Relationships: []
      }
      formules: {
        Row: {
          accroche: string
          avantages: string[]
          created_at: string
          cta: string
          description: string
          id: string
          mise_en_avant: boolean
          nom: string
          ordre: number
          prix: number | null
          prix_barre: number | null
          prix_mention: string | null
          prix_note: string | null
          publie: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          accroche?: string
          avantages?: string[]
          created_at?: string
          cta?: string
          description?: string
          id?: string
          mise_en_avant?: boolean
          nom: string
          ordre?: number
          prix?: number | null
          prix_barre?: number | null
          prix_mention?: string | null
          prix_note?: string | null
          publie?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          accroche?: string
          avantages?: string[]
          created_at?: string
          cta?: string
          description?: string
          id?: string
          mise_en_avant?: boolean
          nom?: string
          ordre?: number
          prix?: number | null
          prix_barre?: number | null
          prix_mention?: string | null
          prix_note?: string | null
          publie?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      places: {
        Row: {
          id: number
          restantes: number
          total: number
          updated_at: string
        }
        Insert: {
          id?: number
          restantes: number
          total: number
          updated_at?: string
        }
        Update: {
          id?: number
          restantes?: number
          total?: number
          updated_at?: string
        }
        Relationships: []
      }
      realisations: {
        Row: {
          categorie: string
          client: string
          created_at: string
          description: string
          id: string
          image_path: string | null
          lien: string | null
          ordre: number
          publie: boolean
          resultat: string
          titre: string
          updated_at: string
        }
        Insert: {
          categorie: string
          client: string
          created_at?: string
          description?: string
          id?: string
          image_path?: string | null
          lien?: string | null
          ordre?: number
          publie?: boolean
          resultat?: string
          titre: string
          updated_at?: string
        }
        Update: {
          categorie?: string
          client?: string
          created_at?: string
          description?: string
          id?: string
          image_path?: string | null
          lien?: string | null
          ordre?: number
          publie?: boolean
          resultat?: string
          titre?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

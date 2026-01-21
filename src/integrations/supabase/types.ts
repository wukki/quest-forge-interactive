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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      adventures: {
        Row: {
          categories: Json | null
          cover_image: string | null
          created_at: string | null
          death_section: number | null
          description: string | null
          dishonor_section: number | null
          id: string
          martial_arts: Json | null
          published: boolean | null
          starting_health: number
          starting_honor: number
          starting_luck: number
          starting_skill: number
          title: string
          updated_at: string | null
        }
        Insert: {
          categories?: Json | null
          cover_image?: string | null
          created_at?: string | null
          death_section?: number | null
          description?: string | null
          dishonor_section?: number | null
          id?: string
          martial_arts?: Json | null
          published?: boolean | null
          starting_health?: number
          starting_honor?: number
          starting_luck?: number
          starting_skill?: number
          title: string
          updated_at?: string | null
        }
        Update: {
          categories?: Json | null
          cover_image?: string | null
          created_at?: string | null
          death_section?: number | null
          description?: string | null
          dishonor_section?: number | null
          id?: string
          martial_arts?: Json | null
          published?: boolean | null
          starting_health?: number
          starting_honor?: number
          starting_luck?: number
          starting_skill?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      choices: {
        Row: {
          choice_id: string
          created_at: string | null
          expected_input: string | null
          health_threshold: number | null
          id: string
          input_required: boolean | null
          next_section: number
          next_section_on_failure: number | null
          required_gold: number | null
          required_item: string | null
          required_martial_art: string | null
          section_id: string
          show_during_combat: boolean | null
          stat_requirement_operator: string | null
          stat_requirement_type: string | null
          stat_requirement_value: number | null
          target_enemy_name: string | null
          test_difficulty: number | null
          test_modifier: number | null
          test_type: string | null
          text: string
        }
        Insert: {
          choice_id: string
          created_at?: string | null
          expected_input?: string | null
          health_threshold?: number | null
          id?: string
          input_required?: boolean | null
          next_section: number
          next_section_on_failure?: number | null
          required_gold?: number | null
          required_item?: string | null
          required_martial_art?: string | null
          section_id: string
          show_during_combat?: boolean | null
          stat_requirement_operator?: string | null
          stat_requirement_type?: string | null
          stat_requirement_value?: number | null
          target_enemy_name?: string | null
          test_difficulty?: number | null
          test_modifier?: number | null
          test_type?: string | null
          text: string
        }
        Update: {
          choice_id?: string
          created_at?: string | null
          expected_input?: string | null
          health_threshold?: number | null
          id?: string
          input_required?: boolean | null
          next_section?: number
          next_section_on_failure?: number | null
          required_gold?: number | null
          required_item?: string | null
          required_martial_art?: string | null
          section_id?: string
          show_during_combat?: boolean | null
          stat_requirement_operator?: string | null
          stat_requirement_type?: string | null
          stat_requirement_value?: number | null
          target_enemy_name?: string | null
          test_difficulty?: number | null
          test_modifier?: number | null
          test_type?: string | null
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "choices_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_info: {
        Row: {
          created_at: string | null
          id: string
          on_defeat: number
          on_victory: number
          section_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          on_defeat: number
          on_victory: number
          section_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          on_defeat?: number
          on_victory?: number
          section_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_info_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: true
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      enemies: {
        Row: {
          created_at: string | null
          escape_health: number | null
          health: number
          id: string
          luck_failure_section: number | null
          martial_art_skill_penalty: number | null
          name: string
          pre_combat_damage: number
          required_martial_art_for_penalty: string | null
          requires_luck_test_on_hit: boolean
          reward_gold: number
          reward_items: Json
          section_id: string
          skill: number
        }
        Insert: {
          created_at?: string | null
          escape_health?: number | null
          health: number
          id?: string
          luck_failure_section?: number | null
          martial_art_skill_penalty?: number | null
          name: string
          pre_combat_damage?: number
          required_martial_art_for_penalty?: string | null
          requires_luck_test_on_hit?: boolean
          reward_gold?: number
          reward_items?: Json
          section_id: string
          skill: number
        }
        Update: {
          created_at?: string | null
          escape_health?: number | null
          health?: number
          id?: string
          luck_failure_section?: number | null
          martial_art_skill_penalty?: number | null
          name?: string
          pre_combat_damage?: number
          required_martial_art_for_penalty?: string | null
          requires_luck_test_on_hit?: boolean
          reward_gold?: number
          reward_items?: Json
          section_id?: string
          skill?: number
        }
        Relationships: [
          {
            foreignKeyName: "enemies_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      game_saves: {
        Row: {
          adventure_id: string
          created_at: string | null
          current_section: number
          health: number
          honor: number
          id: string
          inventory: Json | null
          luck: number
          max_health: number | null
          max_honor: number | null
          max_luck: number | null
          max_skill: number | null
          save_name: string
          selected_martial_art: string | null
          skill: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          adventure_id: string
          created_at?: string | null
          current_section?: number
          health: number
          honor?: number
          id?: string
          inventory?: Json | null
          luck: number
          max_health?: number | null
          max_honor?: number | null
          max_luck?: number | null
          max_skill?: number | null
          save_name: string
          selected_martial_art?: string | null
          skill: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          adventure_id?: string
          created_at?: string | null
          current_section?: number
          health?: number
          honor?: number
          id?: string
          inventory?: Json | null
          luck?: number
          max_health?: number | null
          max_honor?: number | null
          max_luck?: number | null
          max_skill?: number | null
          save_name?: string
          selected_martial_art?: string | null
          skill?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_saves_adventure_id_fkey"
            columns: ["adventure_id"]
            isOneToOne: false
            referencedRelation: "adventures"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          nickname: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          nickname?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          nickname?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reward_items: {
        Row: {
          created_at: string
          damage: number | null
          healing_value: number | null
          id: string
          modifiers: Json | null
          name: string
          quantity: number
          reusable: boolean | null
          section_id: string | null
          special_skill_id: string | null
          type: string
          weapon_type: string | null
        }
        Insert: {
          created_at?: string
          damage?: number | null
          healing_value?: number | null
          id?: string
          modifiers?: Json | null
          name: string
          quantity?: number
          reusable?: boolean | null
          section_id?: string | null
          special_skill_id?: string | null
          type?: string
          weapon_type?: string | null
        }
        Update: {
          created_at?: string
          damage?: number | null
          healing_value?: number | null
          id?: string
          modifiers?: Json | null
          name?: string
          quantity?: number
          reusable?: boolean | null
          section_id?: string | null
          special_skill_id?: string | null
          type?: string
          weapon_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reward_items_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_items_special_skill_id_fkey"
            columns: ["special_skill_id"]
            isOneToOne: false
            referencedRelation: "special_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      sections: {
        Row: {
          adventure_id: string
          created_at: string | null
          id: string
          image_url: string | null
          section_number: number
          section_type: Database["public"]["Enums"]["section_type"]
          text: string
          updated_at: string | null
        }
        Insert: {
          adventure_id: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          section_number: number
          section_type?: Database["public"]["Enums"]["section_type"]
          text: string
          updated_at?: string | null
        }
        Update: {
          adventure_id?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          section_number?: number
          section_type?: Database["public"]["Enums"]["section_type"]
          text?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sections_adventure_id_fkey"
            columns: ["adventure_id"]
            isOneToOne: false
            referencedRelation: "adventures"
            referencedColumns: ["id"]
          },
        ]
      }
      special_skills: {
        Row: {
          adventure_id: string
          created_at: string | null
          description: string
          health_bonus: number | null
          id: string
          luck_bonus: number | null
          name: string
          skill_bonus: number | null
        }
        Insert: {
          adventure_id: string
          created_at?: string | null
          description: string
          health_bonus?: number | null
          id?: string
          luck_bonus?: number | null
          name: string
          skill_bonus?: number | null
        }
        Update: {
          adventure_id?: string
          created_at?: string | null
          description?: string
          health_bonus?: number | null
          id?: string
          luck_bonus?: number | null
          name?: string
          skill_bonus?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "special_skills_adventure_id_fkey"
            columns: ["adventure_id"]
            isOneToOne: false
            referencedRelation: "adventures"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      section_type: "default" | "harc" | "halál" | "győzelem"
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
      app_role: ["admin", "moderator", "user"],
      section_type: ["default", "harc", "halál", "győzelem"],
    },
  },
} as const

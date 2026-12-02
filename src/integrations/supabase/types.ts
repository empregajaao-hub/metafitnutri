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
      affiliate_clicks: {
        Row: {
          affiliate_id: string
          created_at: string
          id: string
          ip_hash: string | null
          referrer: string | null
          user_agent_hash: string | null
        }
        Insert: {
          affiliate_id: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          referrer?: string | null
          user_agent_hash?: string | null
        }
        Update: {
          affiliate_id?: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          referrer?: string | null
          user_agent_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clicks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_payments: {
        Row: {
          affiliate_id: string
          amount: number
          created_at: string
          created_by: string | null
          id: string
          method: string | null
          notes: string | null
          paid_at: string
          reference: string | null
        }
        Insert: {
          affiliate_id: string
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          method?: string | null
          notes?: string | null
          paid_at?: string
          reference?: string | null
        }
        Update: {
          affiliate_id?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          method?: string | null
          notes?: string | null
          paid_at?: string
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payments_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_settings: {
        Row: {
          bonus_rules: Json | null
          cookie_days: number
          default_percent: number
          id: number
          min_payout: number
          updated_at: string
        }
        Insert: {
          bonus_rules?: Json | null
          cookie_days?: number
          default_percent?: number
          id?: number
          min_payout?: number
          updated_at?: string
        }
        Update: {
          bonus_rules?: Json | null
          cookie_days?: number
          default_percent?: number
          id?: number
          min_payout?: number
          updated_at?: string
        }
        Relationships: []
      }
      affiliates: {
        Row: {
          approved_at: string | null
          bonus: number
          code: string
          commission_percent: number
          created_at: string
          email: string
          id: string
          name: string
          notes: string | null
          payment_details: string
          payment_method: Database["public"]["Enums"]["affiliate_payment_method"]
          status: Database["public"]["Enums"]["affiliate_status"]
          total_clicks: number
          total_conversions: number
          total_earned: number
          total_paid: number
          updated_at: string
          user_id: string
          whatsapp: string
        }
        Insert: {
          approved_at?: string | null
          bonus?: number
          code: string
          commission_percent?: number
          created_at?: string
          email: string
          id?: string
          name: string
          notes?: string | null
          payment_details: string
          payment_method: Database["public"]["Enums"]["affiliate_payment_method"]
          status?: Database["public"]["Enums"]["affiliate_status"]
          total_clicks?: number
          total_conversions?: number
          total_earned?: number
          total_paid?: number
          updated_at?: string
          user_id: string
          whatsapp: string
        }
        Update: {
          approved_at?: string | null
          bonus?: number
          code?: string
          commission_percent?: number
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string | null
          payment_details?: string
          payment_method?: Database["public"]["Enums"]["affiliate_payment_method"]
          status?: Database["public"]["Enums"]["affiliate_status"]
          total_clicks?: number
          total_conversions?: number
          total_earned?: number
          total_paid?: number
          updated_at?: string
          user_id?: string
          whatsapp?: string
        }
        Relationships: []
      }
      commissions: {
        Row: {
          affiliate_id: string
          approved_at: string | null
          commission_amount: number
          created_at: string
          id: string
          paid_at: string | null
          payment_id: string | null
          percent_applied: number
          plan: string | null
          referral_id: string | null
          sale_amount: number
          status: Database["public"]["Enums"]["commission_status"]
          updated_at: string
        }
        Insert: {
          affiliate_id: string
          approved_at?: string | null
          commission_amount: number
          created_at?: string
          id?: string
          paid_at?: string | null
          payment_id?: string | null
          percent_applied: number
          plan?: string | null
          referral_id?: string | null
          sale_amount: number
          status?: Database["public"]["Enums"]["commission_status"]
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          approved_at?: string | null
          commission_amount?: number
          created_at?: string
          id?: string
          paid_at?: string | null
          payment_id?: string | null
          percent_applied?: number
          plan?: string | null
          referral_id?: string | null
          sale_amount?: number
          status?: Database["public"]["Enums"]["commission_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commissions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_tracking: {
        Row: {
          calories_consumed: number
          calories_goal: number
          created_at: string
          id: string
          tracking_date: string
          updated_at: string
          user_id: string
          water_ml: number
        }
        Insert: {
          calories_consumed?: number
          calories_goal?: number
          created_at?: string
          id?: string
          tracking_date?: string
          updated_at?: string
          user_id: string
          water_ml?: number
        }
        Update: {
          calories_consumed?: number
          calories_goal?: number
          created_at?: string
          id?: string
          tracking_date?: string
          updated_at?: string
          user_id?: string
          water_ml?: number
        }
        Relationships: []
      }
      favorite_recipes: {
        Row: {
          calories: number | null
          carbs_g: number | null
          created_at: string
          difficulty: string | null
          fat_g: number | null
          id: string
          ingredients: string[] | null
          protein_g: number | null
          recipe_description: string | null
          recipe_name: string
          steps: string[] | null
          time_minutes: number | null
          user_id: string
          why_recommended: string | null
        }
        Insert: {
          calories?: number | null
          carbs_g?: number | null
          created_at?: string
          difficulty?: string | null
          fat_g?: number | null
          id?: string
          ingredients?: string[] | null
          protein_g?: number | null
          recipe_description?: string | null
          recipe_name: string
          steps?: string[] | null
          time_minutes?: number | null
          user_id: string
          why_recommended?: string | null
        }
        Update: {
          calories?: number | null
          carbs_g?: number | null
          created_at?: string
          difficulty?: string | null
          fat_g?: number | null
          id?: string
          ingredients?: string[] | null
          protein_g?: number | null
          recipe_description?: string | null
          recipe_name?: string
          steps?: string[] | null
          time_minutes?: number | null
          user_id?: string
          why_recommended?: string | null
        }
        Relationships: []
      }
      meal_analyses: {
        Row: {
          carbs_g: number | null
          confidence: number | null
          created_at: string | null
          estimated_calories: number | null
          fat_g: number | null
          id: string
          image_url: string | null
          portion_size: string | null
          protein_g: number | null
          suggestions: Json | null
          user_id: string
        }
        Insert: {
          carbs_g?: number | null
          confidence?: number | null
          created_at?: string | null
          estimated_calories?: number | null
          fat_g?: number | null
          id?: string
          image_url?: string | null
          portion_size?: string | null
          protein_g?: number | null
          suggestions?: Json | null
          user_id: string
        }
        Update: {
          carbs_g?: number | null
          confidence?: number | null
          created_at?: string | null
          estimated_calories?: number | null
          fat_g?: number | null
          id?: string
          image_url?: string | null
          portion_size?: string | null
          protein_g?: number | null
          suggestions?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string | null
          daily_plan: boolean | null
          id: string
          meal_reminders: boolean | null
          motivation: boolean | null
          muscle_gain_tips: boolean | null
          updated_at: string | null
          user_id: string
          water_reminders: boolean | null
          weight_loss_tips: boolean | null
          workout_reminders: boolean | null
        }
        Insert: {
          created_at?: string | null
          daily_plan?: boolean | null
          id?: string
          meal_reminders?: boolean | null
          motivation?: boolean | null
          muscle_gain_tips?: boolean | null
          updated_at?: string | null
          user_id: string
          water_reminders?: boolean | null
          weight_loss_tips?: boolean | null
          workout_reminders?: boolean | null
        }
        Update: {
          created_at?: string | null
          daily_plan?: boolean | null
          id?: string
          meal_reminders?: boolean | null
          motivation?: boolean | null
          muscle_gain_tips?: boolean | null
          updated_at?: string | null
          user_id?: string
          water_reminders?: boolean | null
          weight_loss_tips?: boolean | null
          workout_reminders?: boolean | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          read_by: string[] | null
          sent_by: string
          target_audience: string
          title: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          read_by?: string[] | null
          sent_by: string
          target_audience?: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read_by?: string[] | null
          sent_by?: string
          target_audience?: string
          title?: string
        }
        Relationships: []
      }
      Pagamentos: {
        Row: {
          created_at: string | null
          estado: Database["public"]["Enums"]["payment_status"] | null
          "Forma de Pag": string | null
          id: string
          payment_id: string | null
          plano: Database["public"]["Enums"]["subscription_plan"]
          provider: string | null
          receipt_url: string | null
          updated_at: string | null
          user_id: string
          Valor: number
        }
        Insert: {
          created_at?: string | null
          estado?: Database["public"]["Enums"]["payment_status"] | null
          "Forma de Pag"?: string | null
          id?: string
          payment_id?: string | null
          plano: Database["public"]["Enums"]["subscription_plan"]
          provider?: string | null
          receipt_url?: string | null
          updated_at?: string | null
          user_id: string
          Valor: number
        }
        Update: {
          created_at?: string | null
          estado?: Database["public"]["Enums"]["payment_status"] | null
          "Forma de Pag"?: string | null
          id?: string
          payment_id?: string | null
          plano?: Database["public"]["Enums"]["subscription_plan"]
          provider?: string | null
          receipt_url?: string | null
          updated_at?: string | null
          user_id?: string
          Valor?: number
        }
        Relationships: []
      }
      plan_members: {
        Row: {
          created_at: string | null
          id: string
          invite_token: string | null
          member_email: string | null
          member_id: string | null
          member_phone: string | null
          owner_id: string
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          invite_token?: string | null
          member_email?: string | null
          member_id?: string | null
          member_phone?: string | null
          owner_id: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          invite_token?: string | null
          member_email?: string | null
          member_id?: string | null
          member_phone?: string | null
          owner_id?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          Altura: number | null
          anamnesis_data: Json | null
          avatar_url: string | null
          created_at: string | null
          gender: string | null
          id: string
          Idade: number | null
          "Nivel de Atividade": string | null
          "Nome Completo": string | null
          Objetivo: Database["public"]["Enums"]["goal_type"] | null
          peso: number | null
          peso_meta: number | null
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          Altura?: number | null
          anamnesis_data?: Json | null
          avatar_url?: string | null
          created_at?: string | null
          gender?: string | null
          id: string
          Idade?: number | null
          "Nivel de Atividade"?: string | null
          "Nome Completo"?: string | null
          Objetivo?: Database["public"]["Enums"]["goal_type"] | null
          peso?: number | null
          peso_meta?: number | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          Altura?: number | null
          anamnesis_data?: Json | null
          avatar_url?: string | null
          created_at?: string | null
          gender?: string | null
          id?: string
          Idade?: number | null
          "Nivel de Atividade"?: string | null
          "Nome Completo"?: string | null
          Objetivo?: Database["public"]["Enums"]["goal_type"] | null
          peso?: number | null
          peso_meta?: number | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recipes_generated: {
        Row: {
          calories_per_portion: number | null
          carbs_g: number | null
          created_at: string | null
          difficulty: string | null
          fat_g: number | null
          id: string
          ingredients: string[]
          protein_g: number | null
          steps: string[]
          suitable_for: Database["public"]["Enums"]["goal_type"][] | null
          time_minutes: number | null
          title: string
          user_id: string
        }
        Insert: {
          calories_per_portion?: number | null
          carbs_g?: number | null
          created_at?: string | null
          difficulty?: string | null
          fat_g?: number | null
          id?: string
          ingredients: string[]
          protein_g?: number | null
          steps: string[]
          suitable_for?: Database["public"]["Enums"]["goal_type"][] | null
          time_minutes?: number | null
          title: string
          user_id: string
        }
        Update: {
          calories_per_portion?: number | null
          carbs_g?: number | null
          created_at?: string | null
          difficulty?: string | null
          fat_g?: number | null
          id?: string
          ingredients?: string[]
          protein_g?: number | null
          steps?: string[]
          suitable_for?: Database["public"]["Enums"]["goal_type"][] | null
          time_minutes?: number | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          affiliate_id: string
          clicked_at: string | null
          created_at: string
          id: string
          referred_user_id: string
          signed_up_at: string | null
          status: Database["public"]["Enums"]["referral_status"]
          subscribed_at: string | null
        }
        Insert: {
          affiliate_id: string
          clicked_at?: string | null
          created_at?: string
          id?: string
          referred_user_id: string
          signed_up_at?: string | null
          status?: Database["public"]["Enums"]["referral_status"]
          subscribed_at?: string | null
        }
        Update: {
          affiliate_id?: string
          clicked_at?: string | null
          created_at?: string
          id?: string
          referred_user_id?: string
          signed_up_at?: string | null
          status?: Database["public"]["Enums"]["referral_status"]
          subscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      social_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "social_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "social_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_posts: {
        Row: {
          content: string | null
          created_at: string
          id: string
          image_url: string | null
          post_type: string
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          post_type?: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          post_type?: string
          user_id?: string
        }
        Relationships: []
      }
      student_plans: {
        Row: {
          created_at: string
          id: string
          plan_data: Json
          plan_type: string
          student_id: string
          trainer_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          plan_data: Json
          plan_type: string
          student_id: string
          trainer_id: string
        }
        Update: {
          created_at?: string
          id?: string
          plan_data?: Json
          plan_type?: string
          student_id?: string
          trainer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_plans_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "trainer_students"
            referencedColumns: ["id"]
          },
        ]
      }
      trainer_students: {
        Row: {
          activity_level: string | null
          age: number | null
          created_at: string
          email: string | null
          full_name: string
          goal: string
          height: number | null
          id: string
          notes: string | null
          phone: string | null
          trainer_id: string
          updated_at: string
          weight: number | null
        }
        Insert: {
          activity_level?: string | null
          age?: number | null
          created_at?: string
          email?: string | null
          full_name: string
          goal: string
          height?: number | null
          id?: string
          notes?: string | null
          phone?: string | null
          trainer_id: string
          updated_at?: string
          weight?: number | null
        }
        Update: {
          activity_level?: string | null
          age?: number | null
          created_at?: string
          email?: string | null
          full_name?: string
          goal?: string
          height?: number | null
          id?: string
          notes?: string | null
          phone?: string | null
          trainer_id?: string
          updated_at?: string
          weight?: number | null
        }
        Relationships: []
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
          role?: Database["public"]["Enums"]["app_role"]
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
      user_subscriptions: {
        Row: {
          Assinaturas: Database["public"]["Enums"]["payment_status"] | null
          created_at: string | null
          email: string | null
          end_date: string | null
          id: string
          is_active: boolean | null
          payment_id: string | null
          plan: Database["public"]["Enums"]["subscription_plan"] | null
          start_date: string | null
          status: string | null
          trial_start_date: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          Assinaturas?: Database["public"]["Enums"]["payment_status"] | null
          created_at?: string | null
          email?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          payment_id?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"] | null
          start_date?: string | null
          status?: string | null
          trial_start_date?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          Assinaturas?: Database["public"]["Enums"]["payment_status"] | null
          created_at?: string | null
          email?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          payment_id?: string | null
          plan?: Database["public"]["Enums"]["subscription_plan"] | null
          start_date?: string | null
          status?: string | null
          trial_start_date?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      attribute_referral: {
        Args: { _code: string; _user_id: string }
        Returns: string
      }
      generate_commission_for_payment: {
        Args: {
          _amount: number
          _payment_id: string
          _plan: string
          _user_id: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      register_affiliate_click: {
        Args: {
          _code: string
          _ip_hash?: string
          _referrer?: string
          _ua_hash?: string
        }
        Returns: string
      }
    }
    Enums: {
      affiliate_payment_method: "iban" | "wallet"
      affiliate_status: "pending" | "active" | "suspended" | "rejected"
      app_role: "admin" | "user"
      commission_status: "pending" | "approved" | "paid" | "cancelled"
      goal_type: "lose" | "maintain" | "gain"
      payment_status: "pending" | "approved" | "rejected"
      referral_status: "clicked" | "signed_up" | "subscribed" | "cancelled"
      subscription_plan:
        | "free"
        | "monthly"
        | "annual"
        | "personal_trainer"
        | "essential"
        | "evolution"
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
      affiliate_payment_method: ["iban", "wallet"],
      affiliate_status: ["pending", "active", "suspended", "rejected"],
      app_role: ["admin", "user"],
      commission_status: ["pending", "approved", "paid", "cancelled"],
      goal_type: ["lose", "maintain", "gain"],
      payment_status: ["pending", "approved", "rejected"],
      referral_status: ["clicked", "signed_up", "subscribed", "cancelled"],
      subscription_plan: [
        "free",
        "monthly",
        "annual",
        "personal_trainer",
        "essential",
        "evolution",
      ],
    },
  },
} as const

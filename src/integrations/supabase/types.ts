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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ai_actions_log: {
        Row: {
          action_type: string
          applied_at: string | null
          created_at: string
          id: string
          input_prompt: string | null
          ip_address: string | null
          staged_data: Json | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          applied_at?: string | null
          created_at?: string
          id?: string
          input_prompt?: string | null
          ip_address?: string | null
          staged_data?: Json | null
          status?: string
          user_id: string
        }
        Update: {
          action_type?: string
          applied_at?: string | null
          created_at?: string
          id?: string
          input_prompt?: string | null
          ip_address?: string | null
          staged_data?: Json | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      cash_box_transactions: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      customer_payments: {
        Row: {
          amount: number
          created_at: string
          customer_id: string
          id: string
          notes: string | null
          payment_method: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          customer_id: string
          id?: string
          notes?: string | null
          payment_method?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          customer_id?: string
          id?: string
          notes?: string | null
          payment_method?: string
          user_id?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          birthday: string | null
          created_at: string
          credit_balance: number
          credit_limit: number
          email: string | null
          external_id: string | null
          id: string
          name: string
          notes: string | null
          opening_debt_balance: number
          phone: string | null
          points: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          birthday?: string | null
          created_at?: string
          credit_balance?: number
          credit_limit?: number
          email?: string | null
          external_id?: string | null
          id?: string
          name: string
          notes?: string | null
          opening_debt_balance?: number
          phone?: string | null
          points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          birthday?: string | null
          created_at?: string
          credit_balance?: number
          credit_limit?: number
          email?: string | null
          external_id?: string | null
          id?: string
          name?: string
          notes?: string | null
          opening_debt_balance?: number
          phone?: string | null
          points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      expense_categories: {
        Row: {
          icon: string
          id: string
          is_active: boolean
          key: string
          name_ar: string
          name_fr: string
          sort_order: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          icon?: string
          id?: string
          is_active?: boolean
          key: string
          name_ar: string
          name_fr: string
          sort_order?: number
          user_id: string
        }
        Update: {
          icon?: string
          id?: string
          is_active?: boolean
          key?: string
          name_ar?: string
          name_fr?: string
          sort_order?: number
          user_id?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          expense_date: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string
          created_at?: string
          description?: string | null
          expense_date?: string
          id?: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          expense_date?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_category_reference"
            columns: ["user_id", "category"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["user_id", "key"]
          },
        ]
      }
      internal_transfers: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          remainder_value: number
          source_product_id: string | null
          source_product_name: string
          source_quantity: number
          source_quantity_decimal: number | null
          source_total_value: number
          source_unit_value: number
          target_product_id: string | null
          target_product_name: string
          target_quantity: number
          target_unit_price: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          remainder_value?: number
          source_product_id?: string | null
          source_product_name?: string
          source_quantity?: number
          source_quantity_decimal?: number | null
          source_total_value?: number
          source_unit_value?: number
          target_product_id?: string | null
          target_product_name?: string
          target_quantity?: number
          target_unit_price?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          remainder_value?: number
          source_product_id?: string | null
          source_product_name?: string
          source_quantity?: number
          source_quantity_decimal?: number | null
          source_total_value?: number
          source_unit_value?: number
          target_product_id?: string | null
          target_product_name?: string
          target_quantity?: number
          target_unit_price?: number
          user_id?: string
        }
        Relationships: []
      }
      invoice_counters: {
        Row: {
          last_invoice_number: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_invoice_number?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          last_invoice_number?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      points_transactions: {
        Row: {
          created_at: string
          customer_id: string
          description: string | null
          id: string
          points: number
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          description?: string | null
          id?: string
          points: number
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          description?: string | null
          id?: string
          points?: number
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "points_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          icon: string
          id: string
          is_active: boolean
          key: string
          name_ar: string
          name_fr: string
          sort_order: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          icon?: string
          id?: string
          is_active?: boolean
          key: string
          name_ar: string
          name_fr: string
          sort_order?: number
          user_id: string
        }
        Update: {
          icon?: string
          id?: string
          is_active?: boolean
          key?: string
          name_ar?: string
          name_fr?: string
          sort_order?: number
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          barcode: string | null
          category: string
          cost: number | null
          created_at: string
          has_sub_units: boolean
          id: string
          image_url: string | null
          is_financial_service: boolean
          is_open_price: boolean
          loose_stock: number
          low_stock_alert: number
          low_stock_alert_decimal: number | null
          name: string
          name_ar: string
          price: number
          price2: number | null
          price3: number | null
          stock: number
          stock_decimal: number | null
          sub_unit_name: string | null
          sub_unit_price: number | null
          sub_units_count: number | null
          tax_rate: number
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          category?: string
          cost?: number | null
          created_at?: string
          has_sub_units?: boolean
          id?: string
          image_url?: string | null
          is_financial_service?: boolean
          is_open_price?: boolean
          loose_stock?: number
          low_stock_alert?: number
          low_stock_alert_decimal?: number | null
          name: string
          name_ar: string
          price?: number
          price2?: number | null
          price3?: number | null
          stock?: number
          stock_decimal?: number | null
          sub_unit_name?: string | null
          sub_unit_price?: number | null
          sub_units_count?: number | null
          tax_rate?: number
          unit?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          barcode?: string | null
          category?: string
          cost?: number | null
          created_at?: string
          has_sub_units?: boolean
          id?: string
          image_url?: string | null
          is_financial_service?: boolean
          is_open_price?: boolean
          loose_stock?: number
          low_stock_alert?: number
          low_stock_alert_decimal?: number | null
          name?: string
          name_ar?: string
          price?: number
          price2?: number | null
          price3?: number | null
          stock?: number
          stock_decimal?: number | null
          sub_unit_name?: string | null
          sub_unit_price?: number | null
          sub_units_count?: number | null
          tax_rate?: number
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_reference"
            columns: ["user_id", "category"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["user_id", "key"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      purchase_items: {
        Row: {
          cost: number
          id: string
          product_id: string | null
          product_name: string
          product_unit: string | null
          purchase_id: string
          quantity: number
          quantity_decimal: number | null
          total: number
        }
        ComputedFields: never
        Insert: {
          cost: number
          id?: string
          product_id?: string | null
          product_name: string
          product_unit?: string | null
          purchase_id: string
          quantity?: number
          quantity_decimal?: number | null
          total?: number
        }
        Update: {
          cost?: number
          id?: string
          product_id?: string | null
          product_name?: string
          product_unit?: string | null
          purchase_id?: string
          quantity?: number
          quantity_decimal?: number | null
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_items_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          created_at: string
          id: string
          invoice_date: string
          invoice_number: string
          supplier_id: string | null
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invoice_date?: string
          invoice_number: string
          supplier_id?: string | null
          total?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invoice_date?: string
          invoice_number?: string
          supplier_id?: string | null
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          commission_amount: number | null
          discount: number
          id: string
          is_financial_service: boolean
          is_sub_unit: boolean
          price: number
          product_id: string | null
          product_name: string
          product_unit: string | null
          quantity: number
          quantity_decimal: number | null
          sale_id: string
          service_amount: number | null
          tax_rate: number
          total: number
        }
        ComputedFields: never
        Insert: {
          commission_amount?: number | null
          discount?: number
          id?: string
          is_financial_service?: boolean
          is_sub_unit?: boolean
          price: number
          product_id?: string | null
          product_name: string
          product_unit?: string | null
          quantity?: number
          quantity_decimal?: number | null
          sale_id: string
          service_amount?: number | null
          tax_rate?: number
          total?: number
        }
        Update: {
          commission_amount?: number | null
          discount?: number
          id?: string
          is_financial_service?: boolean
          is_sub_unit?: boolean
          price?: number
          product_id?: string | null
          product_name?: string
          product_unit?: string | null
          quantity?: number
          quantity_decimal?: number | null
          sale_id?: string
          service_amount?: number | null
          tax_rate?: number
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          cash_amount: number | null
          cash_credited: number | null
          created_at: string
          credit_amount: number | null
          customer_id: string | null
          discount: number
          fiscal_stamp: number
          id: string
          invoice_number: number | null
          payment_method: string
          points_earned: number | null
          points_redeemed: number | null
          status: string
          subtotal: number
          tax: number
          tax_breakdown: Json | null
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cash_amount?: number | null
          cash_credited?: number | null
          created_at?: string
          credit_amount?: number | null
          customer_id?: string | null
          discount?: number
          fiscal_stamp?: number
          id?: string
          invoice_number?: number | null
          payment_method?: string
          points_earned?: number | null
          points_redeemed?: number | null
          status?: string
          subtotal?: number
          tax?: number
          tax_breakdown?: Json | null
          total?: number
          user_id: string
        }
        Update: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cash_amount?: number | null
          cash_credited?: number | null
          created_at?: string
          credit_amount?: number | null
          customer_id?: string | null
          discount?: number
          fiscal_stamp?: number
          id?: string
          invoice_number?: number | null
          payment_method?: string
          points_earned?: number | null
          points_redeemed?: number | null
          status?: string
          subtotal?: number
          tax?: number
          tax_breakdown?: Json | null
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      staged_ai_ingestions: {
        Row: {
          committed_at: string | null
          created_at: string
          expires_at: string
          id: string
          idempotency_key: string
          kind: string
          payload: NonNullable<Json>
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          committed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key: string
          kind: string
          payload: NonNullable<Json>
          status?: string
          user_id: string
        }
        Update: {
          committed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key?: string
          kind?: string
          payload?: NonNullable<Json>
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      supplier_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          from_cashbox: boolean
          id: string
          notes: string | null
          supplier_id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after?: number
          created_at?: string
          from_cashbox?: boolean
          id?: string
          notes?: string | null
          supplier_id: string
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          from_cashbox?: boolean
          id?: string
          notes?: string | null
          supplier_id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          created_at: string
          debt_balance: number
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          debt_balance?: number
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          debt_balance?: number
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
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
        ComputedFields: never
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
      user_settings: {
        Row: {
          auto_add_sales: boolean | null
          auto_deduct_expenses: boolean | null
          auto_deduct_purchases: boolean | null
          business_type: string | null
          commercial_register: string | null
          created_at: string
          currency: string | null
          fiscal_stamp_amount: number
          fiscal_stamp_enabled: boolean
          id: string
          kiosk_name: string | null
          kiosk_name_fr: string | null
          logo_url: string | null
          low_stock_threshold: number | null
          matricule_fiscal: string | null
          points_per_dinar: number | null
          printer_enabled: boolean | null
          printer_ip: string | null
          printer_width: string | null
          store_address_area: string | null
          store_address_city: string | null
          store_address_street: string | null
          store_email: string | null
          store_notes: string | null
          store_phone: string | null
          tax_enabled: boolean | null
          tax_rate: number | null
          updated_at: string
          user_id: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          auto_add_sales?: boolean | null
          auto_deduct_expenses?: boolean | null
          auto_deduct_purchases?: boolean | null
          business_type?: string | null
          commercial_register?: string | null
          created_at?: string
          currency?: string | null
          fiscal_stamp_amount?: number
          fiscal_stamp_enabled?: boolean
          id?: string
          kiosk_name?: string | null
          kiosk_name_fr?: string | null
          logo_url?: string | null
          low_stock_threshold?: number | null
          matricule_fiscal?: string | null
          points_per_dinar?: number | null
          printer_enabled?: boolean | null
          printer_ip?: string | null
          printer_width?: string | null
          store_address_area?: string | null
          store_address_city?: string | null
          store_address_street?: string | null
          store_email?: string | null
          store_notes?: string | null
          store_phone?: string | null
          tax_enabled?: boolean | null
          tax_rate?: number | null
          updated_at?: string
          user_id: string
          whatsapp_number?: string | null
        }
        Update: {
          auto_add_sales?: boolean | null
          auto_deduct_expenses?: boolean | null
          auto_deduct_purchases?: boolean | null
          business_type?: string | null
          commercial_register?: string | null
          created_at?: string
          currency?: string | null
          fiscal_stamp_amount?: number
          fiscal_stamp_enabled?: boolean
          id?: string
          kiosk_name?: string | null
          kiosk_name_fr?: string | null
          logo_url?: string | null
          low_stock_threshold?: number | null
          matricule_fiscal?: string | null
          points_per_dinar?: number | null
          printer_enabled?: boolean | null
          printer_ip?: string | null
          printer_width?: string | null
          store_address_area?: string | null
          store_address_city?: string | null
          store_address_street?: string | null
          store_email?: string | null
          store_notes?: string | null
          store_phone?: string | null
          tax_enabled?: boolean | null
          tax_rate?: number | null
          updated_at?: string
          user_id?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cancel_sale: {
        Args: { p_reason: string; p_sale_id: string }
        Returns: Json
      }
      commit_staged_ingestion: {
        Args: {
          p_idempotency_key: string
          p_overrides?: Json
          p_preview_id: string
        }
        Returns: Json
      }
      generate_unique_barcode: { Args: { _user_id: string }; Returns: string }
      get_vat_report: {
        Args: { p_month: number; p_year: number }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      next_invoice_number: { Args: { p_user_id: string }; Returns: number }
      process_internal_transfer: {
        Args: {
          p_notes?: string
          p_source_product_id: string
          p_source_quantity: number
          p_target_product_id: string
        }
        Returns: Json
      }
      process_internal_transfer_decimal: {
        Args: {
          p_notes?: string
          p_source_product_id: string
          p_source_quantity: number
          p_target_product_id: string
        }
        Returns: Json
      }
      process_sale: {
        Args: {
          p_auto_add_to_cashbox?: boolean
          p_cash_amount?: number
          p_customer_id?: string
          p_discount: number
          p_items: Json
          p_payment_method: string
          p_points_per_dinar?: number
          p_points_to_redeem?: number
          p_subtotal: number
          p_tax: number
          p_total: number
        }
        Returns: Json
      }
      record_customer_payment: {
        Args: {
          p_add_to_cashbox?: boolean
          p_amount: number
          p_customer_id: string
          p_notes?: string
          p_payment_method?: string
        }
        Returns: Json
      }
      record_supplier_transaction: {
        Args: {
          p_amount: number
          p_from_cashbox?: boolean
          p_notes?: string
          p_supplier_id: string
          p_type: string
        }
        Returns: Json
      }
      seed_pos_categories: { Args: { p_user_id: string }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "manager" | "cashier"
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
      app_role: ["admin", "manager", "cashier"],
    },
  },
} as const

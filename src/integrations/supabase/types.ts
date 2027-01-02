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
          reference_id: string | null
          reference_type: string | null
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
          reference_id?: string | null
          reference_type?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          reference_id?: string | null
          reference_type?: string | null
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
        Relationships: [
          {
            foreignKeyName: "customer_payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "v_customer_reconciliation"
            referencedColumns: ["id"]
          },
        ]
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
          loyalty_card_token: string | null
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
          loyalty_card_token?: string | null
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
          loyalty_card_token?: string | null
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
      haniwafa_backup_20261229_customers: {
        Row: {
          address: string | null
          birthday: string | null
          created_at: string | null
          credit_balance: number | null
          credit_limit: number | null
          email: string | null
          external_id: string | null
          id: string | null
          name: string | null
          notes: string | null
          opening_debt_balance: number | null
          phone: string | null
          points: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          birthday?: string | null
          created_at?: string | null
          credit_balance?: number | null
          credit_limit?: number | null
          email?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          notes?: string | null
          opening_debt_balance?: number | null
          phone?: string | null
          points?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          address?: string | null
          birthday?: string | null
          created_at?: string | null
          credit_balance?: number | null
          credit_limit?: number | null
          email?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          notes?: string | null
          opening_debt_balance?: number | null
          phone?: string | null
          points?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      haniwafa_backup_20261229_expense_categories: {
        Row: {
          icon: string | null
          id: string | null
          is_active: boolean | null
          key: string | null
          name_ar: string | null
          name_fr: string | null
          sort_order: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          key?: string | null
          name_ar?: string | null
          name_fr?: string | null
          sort_order?: number | null
          user_id?: string | null
        }
        Update: {
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          key?: string | null
          name_ar?: string | null
          name_fr?: string | null
          sort_order?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      haniwafa_backup_20261229_expenses: {
        Row: {
          amount: number | null
          category: string | null
          created_at: string | null
          description: string | null
          expense_date: string | null
          id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          expense_date?: string | null
          id?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          expense_date?: string | null
          id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      haniwafa_backup_20261229_points_transactions: {
        Row: {
          created_at: string | null
          customer_id: string | null
          description: string | null
          id: string | null
          points: number | null
          type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customer_id?: string | null
          description?: string | null
          id?: string | null
          points?: number | null
          type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string | null
          description?: string | null
          id?: string | null
          points?: number | null
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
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
      invoice_sequence: {
        Row: {
          id: number
          next_number: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          next_number?: number
        }
        Update: {
          id?: number
          next_number?: number
        }
        Relationships: []
      }
      loyalty_level_bonuses: {
        Row: {
          customer_id: string
          granted_at: string
          level: string
          points: number
        }
        ComputedFields: never
        Insert: {
          customer_id: string
          granted_at?: string
          level: string
          points: number
        }
        Update: {
          customer_id?: string
          granted_at?: string
          level?: string
          points?: number
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_level_bonuses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_level_bonuses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "v_customer_reconciliation"
            referencedColumns: ["id"]
          },
        ]
      }
      points_transactions: {
        Row: {
          created_at: string
          customer_id: string
          description: string | null
          expired_at: string | null
          expires_at: string | null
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
          expired_at?: string | null
          expires_at?: string | null
          id?: string
          points: number
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          description?: string | null
          expired_at?: string | null
          expires_at?: string | null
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
          {
            foreignKeyName: "points_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "v_customer_reconciliation"
            referencedColumns: ["id"]
          },
        ]
      }
      policy_backup_rewards_redemptions_20270101: {
        Row: {
          backed_up_at: string
          id: number
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          id?: never
          snapshot: NonNullable<Json>
        }
        Update: {
          backed_up_at?: string
          id?: never
          snapshot?: NonNullable<Json>
        }
        Relationships: []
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
          paid_amount: number
          payment_status: string
          supplier_credit_delta: number
          supplier_debt_delta: number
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
          paid_amount?: number
          payment_status?: string
          supplier_credit_delta?: number
          supplier_debt_delta?: number
          supplier_id?: string | null
          total?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invoice_date?: string
          invoice_number?: string
          paid_amount?: number
          payment_status?: string
          supplier_credit_delta?: number
          supplier_debt_delta?: number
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
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "v_supplier_reconciliation"
            referencedColumns: ["id"]
          },
        ]
      }
      redemptions: {
        Row: {
          code: string
          created_at: string
          customer_id: string
          expires_at: string
          id: string
          points_spent: number
          reward_id: string
          status: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          customer_id: string
          expires_at?: string
          id?: string
          points_spent: number
          reward_id: string
          status?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          customer_id?: string
          expires_at?: string
          id?: string
          points_spent?: number
          reward_id?: string
          status?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "redemptions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "v_customer_reconciliation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          points_required: number
          product_id: string | null
          quantity: number
          reward_cost: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          points_required: number
          product_id?: string | null
          quantity?: number
          reward_cost?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          points_required?: number
          product_id?: string | null
          quantity?: number
          reward_cost?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          commission_amount: number | null
          cost_snapshot_source: string | null
          cost_total_snapshot: number | null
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
          unit_cost_snapshot: number | null
        }
        ComputedFields: never
        Insert: {
          commission_amount?: number | null
          cost_snapshot_source?: string | null
          cost_total_snapshot?: number | null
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
          unit_cost_snapshot?: number | null
        }
        Update: {
          commission_amount?: number | null
          cost_snapshot_source?: string | null
          cost_total_snapshot?: number | null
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
          unit_cost_snapshot?: number | null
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
          official_invoice_number: number | null
          payment_method: string
          points_earned: number | null
          points_redeemed: number | null
          print_count: number
          printed_document: string | null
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
          official_invoice_number?: number | null
          payment_method?: string
          points_earned?: number | null
          points_redeemed?: number | null
          print_count?: number
          printed_document?: string | null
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
          official_invoice_number?: number | null
          payment_method?: string
          points_earned?: number | null
          points_redeemed?: number | null
          print_count?: number
          printed_document?: string | null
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
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "v_customer_reconciliation"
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
          purchase_id: string | null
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
          purchase_id?: string | null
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
          purchase_id?: string | null
          supplier_id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_transactions_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "v_supplier_reconciliation"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          created_at: string
          credit_balance: number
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
          credit_balance?: number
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
          credit_balance?: number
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
          print_document: string | null
          print_footer_text: string | null
          print_ticket_width: number | null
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
          print_document?: string | null
          print_footer_text?: string | null
          print_ticket_width?: number | null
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
          print_document?: string | null
          print_footer_text?: string | null
          print_ticket_width?: number | null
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
      v_copilot_anomalies: {
        Row: {
          amount: number | null
          anomaly_type: string | null
          occurred_at: string | null
          product_id: string | null
          product_name: string | null
          quantity: number | null
          sale_id: string | null
          unit_cost: number | null
          unit_price: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_copilot_executive_brief: {
        Row: {
          cash_balance: number | null
          customer_debt: number | null
          customers_with_debt: number | null
          day: string | null
          expenses_today: number | null
          gross_profit_today: number | null
          low_stock_count: number | null
          net_profit_today: number | null
          outstanding_points: number | null
          sales_today: number | null
          supplier_debt: number | null
          suppliers_with_debt: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_copilot_expenses_breakdown: {
        Row: {
          category: string | null
          expense_count: number | null
          month: string | null
          share_pct: number | null
          total_amount: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_copilot_loyalty: {
        Row: {
          customers_with_points: number | null
          earn_count: number | null
          earned_points: number | null
          net_transaction_points: number | null
          outstanding_points: number | null
          outstanding_points_value_estimate_dinars: number | null
          points_per_dinar: number | null
          redeem_count: number | null
          redeemed_points: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_copilot_top_products: {
        Row: {
          items_missing_cost: number | null
          month: string | null
          product_id: string | null
          product_name: string | null
          profit: number | null
          quantity_sold: number | null
          revenue: number | null
          sales_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      v_customer_reconciliation: {
        Row: {
          computed_debt: number | null
          credit_sales: number | null
          difference: number | null
          id: string | null
          name: string | null
          opening_debt_balance: number | null
          payments: number | null
          stored_debt: number | null
        }
        ComputedFields: never
        Insert: {
          computed_debt?: never
          credit_sales?: never
          difference?: never
          id?: string | null
          name?: string | null
          opening_debt_balance?: number | null
          payments?: never
          stored_debt?: number | null
        }
        Update: {
          computed_debt?: never
          credit_sales?: never
          difference?: never
          id?: string | null
          name?: string | null
          opening_debt_balance?: number | null
          payments?: never
          stored_debt?: number | null
        }
        Relationships: []
      }
      v_data_alerts: {
        Row: {
          alert: string | null
          amount: number | null
          detail: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_loyalty_summary: {
        Row: {
          liability_value: number | null
          pending_redemptions: number | null
          total_granted: number | null
          total_redeemed: number | null
          total_remaining: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_profit_by_day: {
        Row: {
          day: string | null
          expenses: number | null
          goods_cost: number | null
          goods_profit: number | null
          goods_revenue: number | null
          gross_profit: number | null
          items_missing_cost: number | null
          net_profit: number | null
          revenue: number | null
          service_commission: number | null
          service_principal: number | null
          service_revenue: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_supplier_reconciliation: {
        Row: {
          computed_debt: number | null
          debt_entries: number | null
          difference: number | null
          id: string | null
          name: string | null
          payments: number | null
          stored_debt: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      assign_official_invoice_number: {
        Args: { p_sale_id: string }
        Returns: number
      }
      cancel_redemption: {
        Args: { p_code: string }
        Returns: {
          code: string
          created_at: string
          customer_id: string
          expires_at: string
          id: string
          points_spent: number
          reward_id: string
          status: string
          used_at: string | null
          used_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "redemptions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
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
      deliver_redemption: {
        Args: { p_code: string }
        Returns: {
          code: string
          created_at: string
          customer_id: string
          expires_at: string
          id: string
          points_spent: number
          reward_id: string
          status: string
          used_at: string | null
          used_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "redemptions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      expire_loyalty_points: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      generate_unique_barcode: { Args: { _user_id: string }; Returns: string }
      get_vat_report: {
        Args: { p_month: number; p_year: number }
        Returns: Json
      }
      grant_loyalty_level_bonuses: {
        Args: { p_customer_id: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      loyalty_customer_page: { Args: { p_token: string }; Returns: Json }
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
      redeem_reward: {
        Args: { p_customer_id: string; p_reward_id: string }
        Returns: {
          code: string
          created_at: string
          customer_id: string
          expires_at: string
          id: string
          points_spent: number
          reward_id: string
          status: string
          used_at: string | null
          used_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "redemptions"
          isOneToOne: true
          isSetofReturn: false
        }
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

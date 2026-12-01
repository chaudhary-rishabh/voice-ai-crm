CREATE SCHEMA "pms";
--> statement-breakpoint
CREATE TYPE "public"."call_direction" AS ENUM('inbound', 'outbound');--> statement-breakpoint
CREATE TYPE "public"."call_mode" AS ENUM('browser', 'phone', 'text_eval', 'text');--> statement-breakpoint
CREATE TYPE "public"."lead_source" AS ENUM('call', 'manual');--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('new', 'contacted', 'showing', 'closed');--> statement-breakpoint
CREATE TYPE "pms"."ledger_type" AS ENUM('charge', 'payment', 'late_fee');--> statement-breakpoint
CREATE TYPE "pms"."resident_status" AS ENUM('current', 'past');--> statement-breakpoint
CREATE TYPE "pms"."unit_status" AS ENUM('occupied', 'vacant');--> statement-breakpoint
CREATE TYPE "pms"."work_order_priority" AS ENUM('emergency', 'urgent', 'routine');--> statement-breakpoint
CREATE TYPE "pms"."work_order_status" AS ENUM('open', 'scheduled', 'done');--> statement-breakpoint
CREATE TABLE "call_turns" (
	"id" serial PRIMARY KEY NOT NULL,
	"call_id" uuid NOT NULL,
	"speaker" text NOT NULL,
	"text" text NOT NULL,
	"latency_ms" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "calls" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"direction" "call_direction" NOT NULL,
	"mode" "call_mode" NOT NULL,
	"from_number" text,
	"to_number" text,
	"resident_pms_id" integer,
	"lead_id" integer,
	"status" text DEFAULT 'active' NOT NULL,
	"outcome" text,
	"summary" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "escalations" (
	"id" serial PRIMARY KEY NOT NULL,
	"call_id" uuid NOT NULL,
	"reason" text NOT NULL,
	"severity" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "eval_results" (
	"id" serial PRIMARY KEY NOT NULL,
	"run_id" integer NOT NULL,
	"scenario_id" text NOT NULL,
	"passed" boolean NOT NULL,
	"failures_json" jsonb NOT NULL,
	"transcript_json" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "eval_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"version_label" text NOT NULL,
	"model" text,
	"pass_count" integer NOT NULL,
	"total" integer NOT NULL,
	"p50_latency_ms" integer,
	"p95_latency_ms" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"phone" text,
	"email" text,
	"interest" text,
	"unit_id_interest" integer,
	"status" "lead_status" DEFAULT 'new' NOT NULL,
	"source" "lead_source" DEFAULT 'manual' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opt_outs" (
	"phone_e164" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbound_jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"resident_pms_id" integer NOT NULL,
	"resident_name" text,
	"phone" text,
	"reason" text DEFAULT 'rent_reminder' NOT NULL,
	"status" text NOT NULL,
	"skip_reason" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"balance_cents" integer,
	"scheduled_at" timestamp with time zone DEFAULT now() NOT NULL,
	"call_id" uuid
);
--> statement-breakpoint
CREATE TABLE "promises_to_pay" (
	"id" serial PRIMARY KEY NOT NULL,
	"call_id" uuid NOT NULL,
	"resident_pms_id" integer NOT NULL,
	"amount_cents" integer NOT NULL,
	"promised_date" date NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"user_agent" text,
	"ip" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "tool_calls" (
	"id" serial PRIMARY KEY NOT NULL,
	"call_id" uuid NOT NULL,
	"tool_name" text NOT NULL,
	"args_json" jsonb,
	"result_json" jsonb,
	"status" text NOT NULL,
	"duration_ms" integer NOT NULL,
	"idempotency_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "pms"."idempotency_keys" (
	"key" text PRIMARY KEY NOT NULL,
	"endpoint" text NOT NULL,
	"response_json" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pms"."leases" (
	"id" serial PRIMARY KEY NOT NULL,
	"unit_id" integer NOT NULL,
	"resident_id" integer NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"rent_cents" integer NOT NULL,
	"due_day" integer NOT NULL,
	"grace_days" integer NOT NULL,
	"late_fee_cents" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pms"."ledger_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"resident_id" integer NOT NULL,
	"type" "pms"."ledger_type" NOT NULL,
	"amount_cents" integer NOT NULL,
	"description" text NOT NULL,
	"posted_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pms"."properties" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"city" text NOT NULL,
	"timezone" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pms"."resident_notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"resident_id" integer NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pms"."residents" (
	"id" serial PRIMARY KEY NOT NULL,
	"unit_id" integer NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"phone_e164" text NOT NULL,
	"email" text,
	"status" "pms"."resident_status" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pms"."units" (
	"id" serial PRIMARY KEY NOT NULL,
	"property_id" integer NOT NULL,
	"unit_number" text NOT NULL,
	"beds" integer NOT NULL,
	"baths" integer NOT NULL,
	"rent_cents" integer NOT NULL,
	"status" "pms"."unit_status" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pms"."work_orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"unit_id" integer NOT NULL,
	"resident_id" integer,
	"category" text NOT NULL,
	"priority" "pms"."work_order_priority" NOT NULL,
	"description" text NOT NULL,
	"permission_to_enter" boolean NOT NULL,
	"status" "pms"."work_order_status" DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "call_turns" ADD CONSTRAINT "call_turns_call_id_calls_id_fk" FOREIGN KEY ("call_id") REFERENCES "public"."calls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escalations" ADD CONSTRAINT "escalations_call_id_calls_id_fk" FOREIGN KEY ("call_id") REFERENCES "public"."calls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eval_results" ADD CONSTRAINT "eval_results_run_id_eval_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."eval_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promises_to_pay" ADD CONSTRAINT "promises_to_pay_call_id_calls_id_fk" FOREIGN KEY ("call_id") REFERENCES "public"."calls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tool_calls" ADD CONSTRAINT "tool_calls_call_id_calls_id_fk" FOREIGN KEY ("call_id") REFERENCES "public"."calls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."leases" ADD CONSTRAINT "leases_unit_id_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "pms"."units"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."leases" ADD CONSTRAINT "leases_resident_id_residents_id_fk" FOREIGN KEY ("resident_id") REFERENCES "pms"."residents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."ledger_entries" ADD CONSTRAINT "ledger_entries_resident_id_residents_id_fk" FOREIGN KEY ("resident_id") REFERENCES "pms"."residents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."resident_notes" ADD CONSTRAINT "resident_notes_resident_id_residents_id_fk" FOREIGN KEY ("resident_id") REFERENCES "pms"."residents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."residents" ADD CONSTRAINT "residents_unit_id_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "pms"."units"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."units" ADD CONSTRAINT "units_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "pms"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."work_orders" ADD CONSTRAINT "work_orders_unit_id_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "pms"."units"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pms"."work_orders" ADD CONSTRAINT "work_orders_resident_id_residents_id_fk" FOREIGN KEY ("resident_id") REFERENCES "pms"."residents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "call_turns_call_idx" ON "call_turns" USING btree ("call_id");--> statement-breakpoint
CREATE INDEX "calls_started_idx" ON "calls" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "tool_calls_call_idx" ON "tool_calls" USING btree ("call_id");
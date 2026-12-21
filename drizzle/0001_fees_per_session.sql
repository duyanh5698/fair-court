ALTER TABLE "sessions" ADD COLUMN "split_mode" text DEFAULT 'equal' NOT NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "male_fee" integer DEFAULT 40000 NOT NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "female_fee" integer DEFAULT 30000 NOT NULL;--> statement-breakpoint
-- Existing sessions take the fees of their month (the month held them before)
UPDATE "sessions" s SET "male_fee" = m."male_fee", "female_fee" = m."female_fee",
  "split_mode" = CASE WHEN m."fee_mode" = 'gender' THEN 'gender' ELSE 'equal' END
FROM "months" m WHERE s."month_id" = m."id";

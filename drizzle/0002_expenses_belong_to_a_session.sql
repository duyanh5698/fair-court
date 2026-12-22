-- Expenses now always belong to a session. Month-wide expenses move to the month's first session.
UPDATE "expenses" e SET "session_id" = (
  SELECT s."id" FROM "sessions" s WHERE s."month_id" = e."month_id" ORDER BY s."play_date", s."created_at" LIMIT 1
)
WHERE e."session_id" IS NULL
  AND EXISTS (SELECT 1 FROM "sessions" s WHERE s."month_id" = e."month_id");

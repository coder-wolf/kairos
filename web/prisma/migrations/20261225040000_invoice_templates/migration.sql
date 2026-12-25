-- Normalize invoice templates and use Classic as the default.
ALTER TABLE "Invoice" ALTER COLUMN "template" SET DEFAULT 'classic';

UPDATE "Invoice"
SET "template" = 'classic'
WHERE "template" NOT IN ('classic', 'letterhead', 'modern', 'detailed', 'compact');

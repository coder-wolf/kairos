-- Remove auto-filled workspace branding from existing invoices.
UPDATE "Invoice" AS i
SET "businessName" = ''
FROM "Workspace" AS w
WHERE i."workspaceId" = w."id"
  AND lower(trim(i."businessName")) = lower(trim(w."name"));

UPDATE "Invoice" AS i
SET "logo" = NULL
FROM "Workspace" AS w
WHERE i."workspaceId" = w."id"
  AND i."logo" = w."icon";

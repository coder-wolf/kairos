-- AlterTable
ALTER TABLE "Workspace" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'USD',
ADD COLUMN "defaultHourlyRateCents" INTEGER;

-- AlterTable
ALTER TABLE "Item" ADD COLUMN "billable" BOOLEAN,
ADD COLUMN "hourlyRateCents" INTEGER;

-- AlterTable
ALTER TABLE "TimeSession" ADD COLUMN "billable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "hourlyRateCents" INTEGER,
ADD COLUMN "billableAmountCents" INTEGER;

-- AlterTable
ALTER TABLE "TimerState" ADD COLUMN "billable" BOOLEAN,
ADD COLUMN "hourlyRateCents" INTEGER;

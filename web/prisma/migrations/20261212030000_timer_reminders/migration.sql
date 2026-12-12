-- AlterTable
ALTER TABLE "User" ADD COLUMN     "timerReminderEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "timerReminderMinutes" INTEGER NOT NULL DEFAULT 120,
ADD COLUMN     "timerReminderRepeatMinutes" INTEGER NOT NULL DEFAULT 30;

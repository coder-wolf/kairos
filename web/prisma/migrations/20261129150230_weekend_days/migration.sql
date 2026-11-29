-- AlterTable
ALTER TABLE "User" ADD COLUMN     "weekendDays" INTEGER[] DEFAULT ARRAY[0, 6]::INTEGER[];

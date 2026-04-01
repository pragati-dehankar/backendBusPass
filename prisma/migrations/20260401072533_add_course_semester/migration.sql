/*
  Warnings:

  - Added the required column `course` to the `Application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `semester` to the `Application` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Application" ADD COLUMN     "course" TEXT NOT NULL,
ADD COLUMN     "semester" TEXT NOT NULL,
ALTER COLUMN "collegeId" DROP NOT NULL;

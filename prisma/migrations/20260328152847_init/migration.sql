/*
  Warnings:

  - You are about to drop the `Pass` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Pass" DROP CONSTRAINT "Pass_userId_fkey";

-- DropTable
DROP TABLE "Pass";

-- DropTable
DROP TABLE "User";

-- DropEnum
DROP TYPE "Role";

-- DropEnum
DROP TYPE "Status";

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'admin',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "applications" (
    "id" SERIAL NOT NULL,
    "applicationId" VARCHAR(20) NOT NULL,
    "fullName" VARCHAR(100) NOT NULL,
    "collegeId" VARCHAR(50) NOT NULL,
    "mobileNumber" VARCHAR(15) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "source" VARCHAR(100) NOT NULL,
    "destination" VARCHAR(100) NOT NULL DEFAULT 'BIT Campus',
    "routeNumber" VARCHAR(10) NOT NULL,
    "routeId" INTEGER,
    "duration" VARCHAR(20) NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL DEFAULT 'Pending',
    "rejectionReason" TEXT,
    "approvedAt" TIMESTAMP(3),
    "approvedDate" VARCHAR(20),
    "validTill" VARCHAR(20),
    "approvedById" INTEGER,
    "photoPath" VARCHAR(255),
    "idProofPath" VARCHAR(255),
    "passQRCode" TEXT,
    "passNumber" VARCHAR(20),
    "ipAddress" VARCHAR(45),
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "routes" (
    "id" SERIAL NOT NULL,
    "routeNumber" VARCHAR(10) NOT NULL,
    "source" VARCHAR(100) NOT NULL,
    "destination" VARCHAR(100) NOT NULL,
    "distance" DOUBLE PRECISION,
    "fare" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "routes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity_logs" (
    "id" SERIAL NOT NULL,
    "adminId" INTEGER NOT NULL,
    "action" VARCHAR(50) NOT NULL,
    "applicationId" VARCHAR(20) NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "applications_applicationId_key" ON "applications"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "applications_collegeId_key" ON "applications"("collegeId");

-- CreateIndex
CREATE UNIQUE INDEX "applications_passNumber_key" ON "applications"("passNumber");

-- CreateIndex
CREATE INDEX "applications_applicationId_idx" ON "applications"("applicationId");

-- CreateIndex
CREATE INDEX "applications_collegeId_idx" ON "applications"("collegeId");

-- CreateIndex
CREATE INDEX "applications_status_idx" ON "applications"("status");

-- CreateIndex
CREATE UNIQUE INDEX "routes_routeNumber_key" ON "routes"("routeNumber");

-- CreateIndex
CREATE INDEX "activity_logs_adminId_idx" ON "activity_logs"("adminId");

-- CreateIndex
CREATE INDEX "activity_logs_applicationId_idx" ON "activity_logs"("applicationId");

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "routes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "TelegramUser" ADD COLUMN     "deactivatedAt" TIMESTAMP(3),
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "TelegramUser_isActive_updatedAt_idx" ON "TelegramUser"("isActive", "updatedAt");

-- CreateIndex
CREATE INDEX "TelegramUser_status_idx" ON "TelegramUser"("status");

-- AlterTable
ALTER TABLE "TelegramUser" ADD COLUMN     "blockedAt" TIMESTAMP(3),
ADD COLUMN     "blockedReason" TEXT,
ADD COLUMN     "isBlocked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "unblockedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "TelegramUser_isBlocked_idx" ON "TelegramUser"("isBlocked");

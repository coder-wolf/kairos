-- CreateTable
CREATE TABLE "DesktopToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "DesktopToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesktopHandoff" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "challenge" TEXT NOT NULL,
    "deviceName" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DesktopHandoff_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DesktopToken_tokenHash_key" ON "DesktopToken"("tokenHash");

-- CreateIndex
CREATE INDEX "DesktopToken_userId_idx" ON "DesktopToken"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DesktopHandoff_codeHash_key" ON "DesktopHandoff"("codeHash");

-- CreateIndex
CREATE INDEX "DesktopHandoff_userId_idx" ON "DesktopHandoff"("userId");

-- CreateIndex
CREATE INDEX "DesktopHandoff_expiresAt_idx" ON "DesktopHandoff"("expiresAt");

-- AddForeignKey
ALTER TABLE "DesktopToken" ADD CONSTRAINT "DesktopToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesktopHandoff" ADD CONSTRAINT "DesktopHandoff_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "JamMode" AS ENUM ('PRESENTIAL', 'REMOTE');

-- CreateTable
CREATE TABLE "SpotifyImport" (
    "userId" TEXT NOT NULL,
    "timeRange" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SpotifyImport_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "JamLink" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mode" "JamMode" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JamLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "JamLink_roomId_createdAt_idx" ON "JamLink"("roomId", "createdAt");

-- AddForeignKey
ALTER TABLE "SpotifyImport" ADD CONSTRAINT "SpotifyImport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JamLink" ADD CONSTRAINT "JamLink_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JamLink" ADD CONSTRAINT "JamLink_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

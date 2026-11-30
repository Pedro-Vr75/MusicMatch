-- Entrar con Spotify: las cuentas pueden no tener correo ni contraseña.
-- Se elimina el borrador de importación: ahora los datos de Spotify se guardan directamente.
-- DropForeignKey
ALTER TABLE "SpotifyImport" DROP CONSTRAINT "SpotifyImport_userId_fkey";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "spotifyId" TEXT,
ADD COLUMN     "spotifySyncedAt" TIMESTAMP(3),
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "passwordHash" DROP NOT NULL;

-- DropTable
DROP TABLE "SpotifyImport";

-- CreateIndex
CREATE UNIQUE INDEX "User_spotifyId_key" ON "User"("spotifyId");


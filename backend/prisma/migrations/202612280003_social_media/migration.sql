-- CreateEnum
CREATE TYPE "EventKind" AS ENUM ('REQUEST', 'ACCEPT', 'FOLLOW');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "objectKey" TEXT;

-- AlterTable
ALTER TABLE "Wishlist" ADD COLUMN     "objectKey" TEXT;

-- AlterTable
ALTER TABLE "Wish" ADD COLUMN     "objectKey" TEXT;

-- CreateTable
CREATE TABLE "FriendRequest" (
    "senderId" UUID NOT NULL,
    "recipientId" UUID NOT NULL,

    CONSTRAINT "FriendRequest_pkey" PRIMARY KEY ("senderId","recipientId")
);

-- CreateTable
CREATE TABLE "Follow" (
    "followerId" UUID NOT NULL,
    "targetId" UUID NOT NULL,

    CONSTRAINT "Follow_pkey" PRIMARY KEY ("followerId","targetId")
);

-- CreateTable
CREATE TABLE "Notice" (
    "id" UUID NOT NULL,
    "recipientId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "kind" "EventKind" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Notice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ObjectCleanup" (
    "key" TEXT NOT NULL,
    "due" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ObjectCleanup_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "FriendRequest_recipientId_idx" ON "FriendRequest"("recipientId");

-- CreateIndex
CREATE INDEX "Follow_targetId_idx" ON "Follow"("targetId");

-- CreateIndex
CREATE INDEX "Notice_recipientId_createdAt_idx" ON "Notice"("recipientId", "createdAt");

-- CreateIndex
CREATE INDEX "ObjectCleanup_due_idx" ON "ObjectCleanup"("due");

-- CreateIndex
CREATE UNIQUE INDEX "User_objectKey_key" ON "User"("objectKey");

-- CreateIndex
CREATE UNIQUE INDEX "Wishlist_objectKey_key" ON "Wishlist"("objectKey");

-- CreateIndex
CREATE UNIQUE INDEX "Wish_objectKey_key" ON "Wish"("objectKey");

-- AddForeignKey
ALTER TABLE "FriendRequest" ADD CONSTRAINT "FriendRequest_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FriendRequest" ADD CONSTRAINT "FriendRequest_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_followerId_fkey" FOREIGN KEY ("followerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notice" ADD CONSTRAINT "Notice_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notice" ADD CONSTRAINT "Notice_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Preserve previous contacts and explicit list grants. Mirror each existing contact once.
INSERT INTO "Contact" (id, "ownerId", "friendId")
SELECT gen_random_uuid(), "friendId", "ownerId" FROM "Contact"
ON CONFLICT ("ownerId","friendId") DO NOTHING;

-- Track abandoned uploads and detached objects atomically, including cascading deletes.
CREATE FUNCTION track_photo() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='UPDATE' AND NEW."objectKey" IS NOT DISTINCT FROM OLD."objectKey" THEN
   RETURN NEW;
 END IF;
 IF TG_OP <> 'DELETE' AND NEW."objectKey" IS NOT NULL THEN
   DELETE FROM "ObjectCleanup" WHERE key=NEW."objectKey";
 END IF;
 IF TG_OP <> 'INSERT' AND OLD."objectKey" IS NOT NULL THEN
   INSERT INTO "ObjectCleanup" (key) VALUES (OLD."objectKey") ON CONFLICT DO NOTHING;
 END IF;
 RETURN NULL;
END $$;
CREATE TRIGGER user_photo AFTER INSERT OR UPDATE OR DELETE ON "User" FOR EACH ROW EXECUTE FUNCTION track_photo();
CREATE TRIGGER list_photo AFTER INSERT OR UPDATE OR DELETE ON "Wishlist" FOR EACH ROW EXECUTE FUNCTION track_photo();
CREATE TRIGGER wish_photo AFTER INSERT OR UPDATE OR DELETE ON "Wish" FOR EACH ROW EXECUTE FUNCTION track_photo();

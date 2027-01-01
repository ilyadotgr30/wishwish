ALTER TABLE "User" ADD COLUMN "publicId" VARCHAR(15) NOT NULL
  DEFAULT ('WW-' || upper(left(replace(gen_random_uuid()::text, '-', ''), 12)));
CREATE UNIQUE INDEX "User_publicId_key" ON "User"("publicId");
CREATE INDEX "User_username_lower_idx" ON "User"(lower("username"));

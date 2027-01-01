ALTER TABLE "User"
  ADD COLUMN "avatar" BYTEA,
  ADD COLUMN "birthDay" SMALLINT,
  ADD COLUMN "birthMonth" SMALLINT,
  ADD COLUMN "birthYear" SMALLINT,
  ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false,
  ADD CONSTRAINT "User_birthday_check" CHECK (
    ("birthDay" IS NULL AND "birthMonth" IS NULL AND "birthYear" IS NULL)
    OR ("birthDay" IS NOT NULL AND "birthMonth" IS NOT NULL
      AND "birthDay" BETWEEN 1 AND 31 AND "birthMonth" BETWEEN 1 AND 12
      AND ("birthYear" IS NULL OR "birthYear" BETWEEN 1 AND 9999))
  );

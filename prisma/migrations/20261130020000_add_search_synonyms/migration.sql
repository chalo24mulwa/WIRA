-- CreateTable
CREATE TABLE "SearchSynonym" (
    "id" TEXT NOT NULL,
    "phrase" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SearchSynonym_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SearchSynonymTarget" (
    "id" TEXT NOT NULL,
    "synonymId" TEXT NOT NULL,
    "mainCategoryId" TEXT,
    "professionId" TEXT,
    "skillId" TEXT,

    CONSTRAINT "SearchSynonymTarget_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SearchSynonym_phrase_key" ON "SearchSynonym"("phrase");

-- CreateIndex
CREATE INDEX "SearchSynonymTarget_synonymId_idx" ON "SearchSynonymTarget"("synonymId");

-- AddForeignKey
ALTER TABLE "SearchSynonymTarget" ADD CONSTRAINT "SearchSynonymTarget_synonymId_fkey" FOREIGN KEY ("synonymId") REFERENCES "SearchSynonym"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SearchSynonymTarget" ADD CONSTRAINT "SearchSynonymTarget_mainCategoryId_fkey" FOREIGN KEY ("mainCategoryId") REFERENCES "MainCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SearchSynonymTarget" ADD CONSTRAINT "SearchSynonymTarget_professionId_fkey" FOREIGN KEY ("professionId") REFERENCES "ServiceCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SearchSynonymTarget" ADD CONSTRAINT "SearchSynonymTarget_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Specialization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

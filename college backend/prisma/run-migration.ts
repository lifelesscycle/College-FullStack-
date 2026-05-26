// prisma/run-migration.ts
// Runs the full-text search migration without needing psql installed.
// Usage: npm run db:migrate-fts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Running full-text search migration...');

  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
  console.log('✅ pg_trgm extension ready');

  await prisma.$executeRawUnsafe(`
    ALTER TABLE "College"
    ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
      setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
      setweight(to_tsvector('english', coalesce("shortName", '')), 'A') ||
      setweight(to_tsvector('english', coalesce(city, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(state, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(description, '')), 'C')
    ) STORED
  `);
  console.log('✅ search_vector column added');

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS college_search_idx
    ON "College" USING GIN(search_vector)
  `);
  console.log('✅ GIN index created');

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS college_name_trgm_idx
    ON "College" USING GIN(name gin_trgm_ops)
  `);
  console.log('✅ Trigram index on name created');

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS college_city_trgm_idx
    ON "College" USING GIN(city gin_trgm_ops)
  `);
  console.log('✅ Trigram index on city created');

  console.log('\n🎉 Migration complete! Full-text search is ready.');
}

main()
  .catch((e) => {
    console.error('❌ Migration failed:', e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
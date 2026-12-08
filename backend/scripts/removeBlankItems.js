const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
    const all = await prisma.ingredientMasterList.findMany({
        select: { id: true, name: true, _count: { select: { recipeIngredients: true, pantryItem: true } } },
    });
    const blanks = all.filter((i) => !i.name.trim());
    console.table(blanks.map((b) => ({ id: b.id, name: JSON.stringify(b.name), recipes: b._count.recipeIngredients, pantryItems: b._count.pantryItem })));

    if (blanks.some((b) => b._count.recipeIngredients > 0) && !process.argv.includes('--force')) {
        console.log('Some recipes use a blank ingredient. Review them, then re-run with --force.');
        return;
    }
    const result = await prisma.ingredientMasterList.deleteMany({ where: { id: { in: blanks.map((b) => b.id) } } });
    console.log(`Delete ${result.count} blank ingredient(s) (and their pantry rows).`);
})().finally(() => prisma.$disconnect());

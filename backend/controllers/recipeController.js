const asyncHandler = require('express-async-handler');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { cloudinary } = require('../config/cloudinary');
const { recipeCardInclude, toRecipeCard } = require('../helpers/recipeCard');
const { validate } = require('../middleware/middleware');
const { followedAuthorsWhere } = require('../helpers/feed');

exports.new_item = [
    body('title', 'Title must not be empty').trim().isLength({ min: 1, max: 250 }),
    body('description', 'Description must not be empty').trim().isLength({ min: 1, max: 250 }),
    body('servings', 'servings must not be empty and must be higher than 0').trim().isLength({ min: 1, max: 250 }),
    body('cookTime', 'cook time must not be empty and must be higher than 0').trim().isLength({ min: 1, max: 250 }),
    // Checks to see if the ingredient list is an array with at least 1 ingredient
    body('ingredientList').isArray({ min: 1 }).withMessage('At least one ingredient is required'),
    validate,
    // Goes through each object in the array and checks that it isn't empty (other than notes)
    body('ingredientList.*.ingredient').trim().notEmpty().withMessage('Ingredient names must not be empty'),
    body('ingredientList.*.ingredientNote'),
    body('ingredientList.*.unit').notEmpty().withMessage('Ingredient unit is required'),
    body('ingredientList.*.unitAmount').notEmpty().withMessage('Ingredient unit amount is required'),
    body('steps.*').trim().notEmpty().withMessage('Steps must not be empty'),
    validate,
    // body('tags', 'tags must not be empty').trim().isLength({ min: 1, max: 250 }),
    body('tags').isArray({ min: 1 }).withMessage('At least one tag is required'),
    validate,

    async (req, res, next) => {
        const tokenUserId = req.user.id;
        const recipeData = req.body;

        try {
            const newRecipe = await prisma.recipe.create({
                data: {
                    title: recipeData.title,
                    description: recipeData.description,
                    userId: tokenUserId,
                    image: recipeData.imageUrl || null,
                    // parseInt to make it a number and not a string
                    servings: parseInt(recipeData.servings),
                    cookTime: parseInt(recipeData.cookTime),
                    steps: {
                        // Create each Step
                        create: recipeData.steps.map((step, index) => ({
                            step: step,
                            order: index + 1,
                        })),
                    },
                    ingredients: {
                        // Create or update all ingredients
                        create: await Promise.all(
                            recipeData.ingredientList.map(async (item) => {
                                // Find or create each ingredient in the master list
                                const ingredient = await prisma.ingredientMasterList.upsert({
                                    where: {
                                        name: item.ingredient.toLowerCase(),
                                    },
                                    update: {},
                                    create: {
                                        name: item.ingredient.toLowerCase(),
                                    },
                                });

                                return {
                                    ingredientId: ingredient.id,
                                    // quantity: parseInt(item.unitAmount),
                                    quantity: parseFloat(item.unitAmount),
                                    measurement: item.unit,
                                    preparationNotes: item.ingredientNote || '',
                                };
                            })
                        ),
                    },
                    recipeTags: {
                        create: await Promise.all(
                            recipeData.tags.map(async (tagName) => {
                                const tag = await prisma.tagMasterList.upsert({
                                    where: { name: tagName.toLowerCase() },
                                    update: {},
                                    create: { name: tagName.toLowerCase() },
                                });

                                return {
                                    tagId: tag.id,
                                };
                            })
                        ),
                    },
                },
                include: {
                    steps: {
                        orderBy: {
                            order: 'asc',
                        },
                    },
                    ingredients: {
                        include: {
                            ingredient: true,
                        },
                    },
                    recipeTags: {
                        include: {
                            tag: true,
                        },
                    },
                },
            });

            res.json({ message: 'Recipe created successfully.', recipe: newRecipe });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Failed to create recipe.' });
        }
    },
];

exports.upload_image = asyncHandler(async (req, res) => {
    const currentUser = req.user;
    const tokenUserId = req.user.id;

    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
    }

    try {
        // Upload buffer directly to cloudinary
        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: 'pantry',
                    transformation: [{ width: 1200, height: 800, crop: 'limit' }],
                    public_id: `recipe-${Date.now()}`,
                },
                (error, result) => {
                    if (error) {
                        console.error('Cloudinary stream error full object:', JSON.stringify(error, null, 2));
                        reject(error);
                    } else resolve(result);
                }
            );
            uploadStream.end(req.file.buffer);
        });

        // Optionally attach to a recipe immediately
        const { recipeId } = req.body;

        if (recipeId) {
            const recipe = await prisma.recipe.findUnique({
                where: { id: recipeId },
                select: { userId: true, image: true },
            });

            if (!recipe) {
                return res.status(404).json({ error: 'Recipe not found.' });
            }

            if (recipe.userId !== req.user.id) {
                return res.status(403).json({ error: 'Unauthorized.' });
            }

            // Delete old image from cloudinary if it exists
            if (recipe.image) {
                const publicId = recipe.image.split('/').pop().split('.')[0];
                await cloudinary.uploader.destroy(`pantry/recipes/${publicId}`);
            }

            const updated = await prisma.recipe.update({
                where: { id: recipeId },
                data: { image: result.secure_url },
            });

            return res.json({
                message: 'Image uploaded successfully.',
                imageUrl: result.secure_url,
                recipe: updated,
            });
        }

        // Or just return the URL to use later on recipe creation
        res.json({
            message: 'Image uploaded succesfully.',
            imageUrl: result.secure_url,
        });
    } catch (error) {
        console.error('Error uploading image:', error);
        res.status(500).json({ error: 'Failed to upload image.' });
    }
});

exports.get_recipe = asyncHandler(async (req, res, next) => {
    try {
        const currentUser = req.user;
        const recipeToFind = req.body.recipeToFind;
        const recipeData = await prisma.recipe.findFirst({
            where: {
                id: {
                    equals: recipeToFind,
                    mode: 'insensitive',
                },
            },
            include: {
                user: {
                    select: {
                        username: true,
                    },
                },
                steps: {
                    orderBy: {
                        order: 'asc',
                    },
                },
                ingredients: {
                    select: {
                        id: true,
                        quantity: true,
                        measurement: true,
                        preparationNotes: true,
                        ingredient: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                recipeTags: {
                    select: {
                        id: true,
                        tag: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
                comments: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true,
                                name: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                _count: {
                    select: {
                        favorites: true,
                        comments: true,
                    },
                },
                favorites: currentUser
                    ? {
                          where: {
                              userId: currentUser.id,
                          },
                      }
                    : false,
            },
        });
        if (!recipeData) {
            return res.status(404).json({ error: 'Recipe not found.' });
        } else {
            // res.json({ recipeData: recipeData, user: authorizedUser });
            res.json({
                recipeData,
                ...(currentUser && {
                    currentUser: {
                        id: currentUser.id,
                        username: currentUser.username,
                    },
                    isAuthor: recipeData.userId === currentUser.id,
                    isFavorited: recipeData.favorites?.length > 0,
                }),
            });
        }
    } catch (error) {
        console.error('Error fetching recipe:', error);
        res.status(500).json({ error: 'An error occured while fetching the recipe.' });
    }
});

exports.delete_recipe = asyncHandler(async (req, res, next) => {
    const recipeId = req.body.recipeToDelete;

    try {
        // verify that the recipe exists
        const recipe = await prisma.recipe.findUnique({
            where: {
                id: recipeId,
            },
            select: {
                id: true,
                userId: true,
                title: true,
            },
        });

        // if the recipe doesn't exist, send a 404 error
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found.' });
        }

        // if the recipe exists but the author isn't the one attempting to delete (shouldn't happen)
        if (recipe.userId !== req.user.id) {
            return res.status(403).json({ message: 'You do not have permission to delete this recipe.' });
        }

        // delete the recipe, cascading on schema should delete related records
        await prisma.recipe.delete({
            where: {
                id: recipeId,
            },
        });

        res.status(200).json({ message: `Recipe: ${recipe.title} deleted successfully.` });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: 'An error occured while attempting to delete the recipe. Please try again another time.',
        });
    }
});

exports.toggle_favorite = asyncHandler(async (req, res) => {
    const currentUser = req.user;
    const tokenUserId = req.user.id;

    const { recipeId } = req.params;

    try {
        // Check if recipe exists
        const recipe = await prisma.recipe.findUnique({
            where: { id: recipeId },
            select: { id: true, title: true, userId: true },
        });

        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found.' });
        }

        // Check to see if trying to favorite own recipe
        if (currentUser.id === recipe.userId) {
            return res.status(400).json({
                message: 'You cannot favorite your own recipes.',
            });
        }

        // Check if already favorited
        const existingFavorite = await prisma.recipeFavorite.findFirst({
            where: {
                userId: req.user.id,
                recipeId: recipeId,
            },
        });

        if (existingFavorite) {
            // Unfavorite
            await prisma.recipeFavorite.delete({
                where: {
                    id: existingFavorite.id,
                },
            });

            return res.status(200).json({
                message: `You have removed "${recipe.title}" from your favorites.`,
                isFavorited: false,
            });
        } else {
            // Favorite
            const favorite = await prisma.recipeFavorite.create({
                data: {
                    userId: req.user.id,
                    recipeId: recipeId,
                },
            });

            return res.status(201).json({
                message: `You have favorited "${recipe.title}".`,
                isFavorited: true,
                favoriteId: favorite.id,
            });
        }
    } catch (error) {
        console.error('Error toggling favorite:', error);
        res.status(500).json({ error: 'An error occured.' });
    }
});

exports.get_recipes_by_pantry = asyncHandler(async (req, res) => {
    const currentUser = req.user;
    const limit = parseInt(req.query.limit) || 5;
    const minMatchPercent = parseInt(req.query.minMatch) || 0; // Minimum match percentage, considering 5-10

    try {
        // Get user's pantry items
        const userPantry = await prisma.pantryUsers.findMany({
            where: {
                userId: req.user.id,
            },
            select: {
                pantryItem: {
                    select: {
                        ingredientId: true,
                    },
                },
            },
        });

        if (userPantry.length === 0) {
            return res.json({
                message: 'Your pantry is empty. Add some items to your pantry to get recommendations.',
                recipes: [],
            });
        }

        // Get ingredient IDs from user's pantry
        const userIngredientIds = userPantry.map((p) => p.pantryItem.ingredientId);
        const pantryIds = new Set(userIngredientIds);

        // Only partial matches: at least one ingredient in the pantry AND at least one missing

        const candidateRecipes = await prisma.recipe.findMany({
            where: {
                AND: [
                    {
                        ingredients: {
                            some: {
                                ingredientId: {
                                    in: userIngredientIds,
                                },
                            },
                        },
                    },
                    {
                        ingredients: {
                            some: {
                                ingredientId: {
                                    notIn: userIngredientIds,
                                },
                            },
                        },
                    },
                ],
            },
            include: {
                ...recipeCardInclude(currentUser),
                ingredients: {
                    include: {
                        ingredient: true,
                    },
                },
            },
        });

        const toIngredientDetail = (ing) => ({
            id: ing.ingredient.id,
            name: ing.ingredient.name,
            quantity: ing.quantity,
            measurement: ing.measurement,
        });

        // Match percentage for each recipe
        const recipesWithMatch = candidateRecipes.map((recipe) => {
            const matchingIngredients = [];
            const missingIngredients = [];
            for (const ing of recipe.ingredients) {
                (pantryIds.has(ing.ingredientId) ? matchingIngredients : missingIngredients).push(toIngredientDetail(ing));
            }

            const totalIngredients = recipe.ingredients.length;
            const matchCount = matchingIngredients.length;
            const matchPercentage = Math.round((matchCount / totalIngredients) * 100);

            return {
                id: recipe.id,
                title: recipe.title,
                description: recipe.description,
                user: recipe.user,
                cookTime: recipe.cookTime,
                recipeTags: recipe.recipeTags.map((rt) => rt.tag),
                totalIngredients,
                matchCount,
                matchPercentage,
                matchingIngredients,
                missingIngredients,
                isFavorited: recipe.favorites?.length > 0,
                _count: recipe._count,
            };
        });

        const filteredRecipes = recipesWithMatch
            .filter((recipe) => recipe.matchPercentage >= minMatchPercent && recipe.matchPercentage < 100)
            .sort((a, b) => b.matchPercentage - a.matchPercentage || a.missingIngredients.length - b.missingIngredients.length)
            .slice(0, limit);

        res.json({
            pantryItemCount: userPantry.length,
            recipeCount: filteredRecipes.length,
            recipes: filteredRecipes,
        });
    } catch (error) {
        console.error('Error finding recipes by pantry:', error);
        res.status(500).json({ error: 'An error occured' });
    }
});

exports.get_makeable_recipes = asyncHandler(async (req, res) => {
    const currentUser = req.user;
    const limit = parseInt(req.query.limit) || 5;

    try {
        // get user's pantry ingredient IDs
        const userPantry = await prisma.pantryUsers.findMany({
            where: {
                userId: req.user.id,
            },
            include: {
                pantryItem: true,
            },
        });

        if (userPantry.length === 0) {
            return res.json({
                message: 'Your pantry is empty, add items to get makeable recipes.',
                recipes: [],
            });
        }

        const userIngredientIds = userPantry.map((p) => p.pantryItem.ingredientId);

        // Find recipes where ALL ingredients are in user's pantry
        const recipes = await prisma.recipe.findMany({
            where: {
                ingredients: {
                    some: {},
                    every: {
                        ingredientId: {
                            in: userIngredientIds,
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: limit,
            include: {
                ...recipeCardInclude(currentUser),
                ingredients: {
                    include: {
                        ingredient: true,
                    },
                },
            },
        });

        const makeableRecipes = recipes.map((recipe) => ({
            id: recipe.id,
            description: recipe.description,
            user: recipe.user,
            title: recipe.title,
            image: recipe.image,
            cookTime: recipe.cookTime,
            recipeTags: recipe.recipeTags.map((rt) => rt.tag),
            totalIngredients: recipe.ingredients.length,
            matchPercentage: 100,
            ingredients: recipe.ingredients.map((ing) => ({
                id: ing.ingredient.id,
                name: ing.ingredient.name,
                quantity: ing.quantity,
                measurement: ing.measurement,
            })),
            isFavorited: recipe.favorites?.length > 0,
            _count: recipe._count,
        }));

        res.json({
            pantryItemCount: userPantry.length,
            recipeCount: makeableRecipes.length,
            recipes: makeableRecipes,
        });
    } catch (error) {
        console.error('Error finding makeable recipes:', error);
        res.status(500).json({ error: 'An error occured.' });
    }
});

exports.get_trending_recipes = asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 5;
    const currentUser = req.user;

    const recipes = await prisma.recipe.findMany({
        orderBy: {
            favorites: {
                _count: 'desc',
            },
        },
        include: recipeCardInclude(currentUser),
        take: limit,
    });

    res.json({ recipes: recipes.map(toRecipeCard) });
});

exports.get_recent_recipes = asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 5;
    const currentUser = req.user;

    const recipes = await prisma.recipe.findMany({
        orderBy: {
            createdAt: 'desc',
        },
        include: recipeCardInclude(currentUser),
        take: limit,
    });
    res.json({ recipes: recipes.map(toRecipeCard) });
});

exports.get_recipes_by_user = asyncHandler(async (req, res) => {
    const currentUser = req.user;
    const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), 100000);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 24);

    const author = await prisma.user.findFirst({
        where: {
            username: {
                equals: req.params.username,
                mode: 'insensitive',
            },
        },
        select: {
            id: true,
            username: true,
            name: true,
        },
    });
    if (!author) return res.status(404).json({ error: 'User not found.' });

    const where = { userId: author.id };

    const [recipes, total] = await Promise.all([
        prisma.recipe.findMany({
            where,
            orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
            skip: (page - 1) * limit,
            take: limit,
            include: recipeCardInclude(currentUser),
        }),
        prisma.recipe.count({ where }),
    ]);

    res.json({
        user: author,
        // recipes: recipes.map((recipe) => ({
        //     ...recipe,
        //     isFavorited: recipe.favorites?.length > 0,
        //     favorites: undefined,
        // })),
        recipes: recipes.map(toRecipeCard),
        total,
        page,
        totalPages: Math.ceil(total / limit),
    });
});

exports.get_feed = asyncHandler(async (req, res) => {
    const currentUser = req.user;
    const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), 100000);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 24);

    const me = await prisma.user.findUnique({
        where: { id: currentUser.id },
        select: { feedLastSeenAt: true },
    });
    if (!me) return res.status(401).json({ error: 'Account not found.' });

    // the page may pin the cutoff for the length of a visit
    const since = new Date(req.query.since);
    const lastSeenAt = req.query.since && !Number.isNaN(since.getTime()) && since <= new Date() ? since : me.feedLastSeenAt;

    // lets the page tell "not following anyone" apart from "nothing posted yet"
    const followingCount = await prisma.follows.count({
        where: { followedById: currentUser.id },
    });
    if (followingCount === 0) {
        return res.json({ recipes: [], total: 0, page: 1, totalPages: 0, followingCount: 0, newCount: 0, lastSeenAt, latestAt: null });
    }

    const where = followedAuthorsWhere(currentUser.id);

    const [recipes, total, newCount, latest] = await Promise.all([
        prisma.recipe.findMany({
            where,
            orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
            skip: (page - 1) * limit,
            take: limit,
            include: recipeCardInclude(currentUser),
        }),
        prisma.recipe.count({ where }),
        prisma.recipe.count({ where: { ...where, createdAt: { gt: lastSeenAt } } }),
        prisma.recipe.findFirst({ where, orderBy: { createdAt: 'desc' }, select: { createdAt: 'desc' }, select: { createdAt: true } }),
    ]);

    res.json({
        recipes: recipes.map((recipe) => ({ ...toRecipeCard(recipe), isNew: recipe.createdAt > lastSeenAt })),
        total,
        page,
        totalPages: Math.ceil(total / limit),
        followingCount,
        newCount,
        lastSeenAt,
        latestAt: latest?.createdAt ?? null,
    });
});

exports.mark_feed_seen = asyncHandler(async (req, res) => {
    const upTo = new Date(req.body.upTo);
    if (Number.isNaN(upTo.getTime())) {
        return res.status(400).json({ message: 'A valid "upTo" date is required.' });
    }
    const capped = upTo > new Date() ? new Date() : upTo;

    await prisma.user.updateMany({
        where: { id: req.user.id, feedLastSeenAt: { lt: capped } },
        data: { feedLastSeenAt: capped },
    });
    res.status(204).end();
});

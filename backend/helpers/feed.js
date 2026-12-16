// recipes written by people this user follows
const followedAuthorsWhere = (userId) => ({
    user: { followedBy: { some: { followedById: userId } } },
});

module.exports = { followedAuthorsWhere };

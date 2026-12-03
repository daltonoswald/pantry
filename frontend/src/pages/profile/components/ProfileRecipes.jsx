import { Link } from 'react-router-dom';
import ProfileRecipeCard from './ProfileRecipeCard';
import { MdArrowRightAlt } from 'react-icons/md';

export default function ProfileRecipes({ profileData, isOwnProfile }) {
    return (
        <>
            <div className='profile-recipes-container'>
                <div className='profile-recipes-header'>
                    <h3>{isOwnProfile ? 'My Recipes' : `${profileData.username}'s Recipes`}</h3>
                    <Link to={`/user/${profileData.username}/all-recipes`}>
                        View All ({profileData._count.recipes}) <MdArrowRightAlt />
                    </Link>
                </div>
                {profileData.recipes.length > 0 && (
                    <div className='profile-recipes-list'>
                        {profileData.recipes.map((item) => (
                            <ProfileRecipeCard key={item.id} item={item} isOwnProfile={isOwnProfile} />
                        ))}
                    </div>
                )}
                {profileData.recipes.length <= 0 && <h4>No recipes found...</h4>}
            </div>
        </>
    );
}

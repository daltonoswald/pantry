import useFavoriteRecipe from '../../../utils/useFavoriteRecipe';
import useLoginRedirect from '../../../utils/useLoginRedirect';
import { Link } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';
import { GoHeart, GoHeartFill } from 'react-icons/go';
import kitchenImg from '../../../assets/temp-stock-photos/kitchen.webp';
import { useAuth } from '../../../context/AuthContext';

export default function ProfileRecipeCard({ item, isOwnProfile }) {
    const goToLogin = useLoginRedirect();
    const { isFavorited, favoriteCount, isPending, toggle } = useFavoriteRecipe(item);
    const { isLoggedIn } = useAuth();

    return (
        <div className='profile-recipe-card'>
            <div className='profile-recipe-image-container'>
                <Link to={`/recipe/${item.id}`}>
                    <img src={item.image || kitchenImg} className='profile-recipe-image' alt='recipe image' />
                </Link>
            </div>
            <div className='profile-recipe-about'>
                <div className='profile-recipe-about-favorites-time'>
                    <div className='profile-recipe-favorites'>
                        {isLoggedIn ? (
                            isFavorited ? (
                                <GoHeartFill
                                    className='favorited'
                                    onClick={isOwnProfile ? undefined : toggle}
                                    disabled={isPending}
                                />
                            ) : (
                                <GoHeart
                                    className='not-favorited'
                                    onClick={isOwnProfile ? undefined : toggle}
                                    disabled={isPending}
                                />
                            )
                        ) : (
                            <GoHeart className='not-favorited' onClick={goToLogin} />
                        )}
                        <p>{favoriteCount}</p>
                    </div>
                    <div className='profile-recipe-time'>
                        <FiClock />
                        <p>{item.cookTime} mins</p>
                    </div>
                </div>
                <h4 className='profile-recipe-title'>
                    <Link to={`/recipe/${item.id}`}>{item.title}</Link>
                </h4>
                <p>{item.description}</p>
            </div>
        </div>
    );
}

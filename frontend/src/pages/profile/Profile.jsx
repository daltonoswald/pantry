import Header from '../../components/header/Header';
import { Link, useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ErrorModal from '../../components/errorPage/ErrorPage.jsx';
import ProfilePantry from './components/ProfilePantry';
import ProfileRecipes from './components/ProfileRecipes';
import EditProfile from '../../components/modals/EditProfile';
import { LuChefHat } from 'react-icons/lu';
import './profile.styles.css';
import { useAuth } from '../../context/AuthContext';
import PageTitle from '../../components/PageTitle';
import { API_URL, apiFetch } from '../../utils/api.js';
import IsLoadingPage from '../../components/modals/IsLoadingPage.jsx';
import ErrorPage from '../../components/errorPage/ErrorPage.jsx';

export default function Profile() {
    const navigate = useNavigate();
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);
    const [retryKey, setRetryKey] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [profileData, setProfileData] = useState();
    const [isOwnProfile, setIsOwnProfile] = useState(false);
    const [isFollowing, setIsFollowing] = useState(null);
    const [followedBy, setFollowedBy] = useState(null);
    const [openEditProfile, setOpenEditProfile] = useState(false);
    const params = useParams();
    const { token } = useAuth();

    const closeModal = () => setOpenEditProfile(false);

    useEffect(() => {
        const controller = new AbortController();

        const getProfile = async () => {
            setIsLoading(true);
            try {
                const { ok, status, data } = await apiFetch(`/user/profile/${params.username}`, {
                    method: 'POST',
                    token,
                    body: { userToFind: params.username },
                    signal: controller.signal,
                });
                if (!ok) {
                    setError({ status, message: data.error || data.message });
                } else {
                    setProfileData(data.userProfile);
                    setIsOwnProfile(!!data.isOwnProfile);
                    setIsFollowing(data.isFollowing);
                    setFollowedBy(data.followsYou);
                    setError(null);
                }
            } catch (err) {
                if (err.name !== 'AbortError') console.error(err);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        getProfile();
        return () => controller.abort();
    }, [params.username, token, retryKey]);

    const handleFollow = async (e) => {
        e.preventDefault();
        const userToFollow = {
            userToFollow: profileData.username,
        };
        try {
            const response = await fetch(`${API_URL}/user/follow-user`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(userToFollow),
                mode: 'cors',
            });
            const data = await response.json();
            if (response.ok) {
                window.location.reload();
            }
            if (!response.ok) {
                setMessage(data.message);
            }
        } catch (error) {
            console.error(`Error Requesting authentication:`, error);
        }
    };

    const handleUnfollow = async (e) => {
        e.preventDefault();
        const userToUnfollow = {
            userToFollow: profileData.username,
        };
        try {
            const response = await fetch(`${API_URL}/user/unfollow-user`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(userToUnfollow),
                mode: 'cors',
            });
            const data = await response.json();
            if (response.ok) {
                window.location.reload();
            }
            if (!response.ok) {
                setMessage(data.message);
            }
        } catch (error) {
            console.error(`Error Requesting authentication:`, error);
        }
    };

    function handleOpenEditProfile() {
        setOpenEditProfile(!openEditProfile);
    }

    if (isLoading) return <IsLoadingPage />;

    if (error) {
        const notFound = error.status === 404;
        return <ErrorPage status={error.status} title={notFound ? 'User not found.' : undefined} message={notFound ? `We couldn't find a user name "${params.username}".` : undefined} onRetry={notFound ? undefined : () => setRetryKey((key) => key + 1)} />;
    }

    if (!isLoading && !message) {
        return (
            <div className='app'>
                <PageTitle title={`${params.username}'s profile`} />
                <Header />
                <div className='profile-container'>
                    <div className='profile-heading'>
                        <div className='profile-picture-container'>
                            {profileData.image != null ? <img src={profileData.image} className='profile-picture' /> : <LuChefHat className='profile-picture' />}
                            <h2>{profileData.username}</h2>
                        </div>
                        <div className='profile-heading-info'>
                            <h1 className='profile-name'>{profileData.name}</h1>
                            <p className='profile-bio'>{profileData.bio}</p>
                            <div className='profile-heading-stats'>
                                <div className='profile-heading-followers'>
                                    <h4>{profileData._count.followedBy}</h4>
                                    <p>Followers</p>
                                </div>
                                <div className='profile-heading-following'>
                                    <h4>{profileData._count.following}</h4>
                                    <p>Following</p>
                                </div>
                                <div className='profile-heading-recipe-count'>
                                    <h4>{profileData._count.recipes}</h4>
                                    <p>Recipes</p>
                                </div>
                            </div>
                            <div className='profile-heading-follow'>
                                {isFollowing && !isOwnProfile ? (
                                    <button className='button-unfollow' onClick={handleUnfollow}>
                                        Unfollow
                                    </button>
                                ) : !isFollowing && !isOwnProfile ? (
                                    <button className='button-follow' onClick={handleFollow}>
                                        Follow
                                    </button>
                                ) : (
                                    isOwnProfile && (
                                        <button className='button-edit-profile' onClick={handleOpenEditProfile}>
                                            Edit Profile
                                        </button>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                    <div className='profile-body'>
                        <ProfileRecipes profileData={profileData} isOwnProfile={isOwnProfile} />
                        <ProfilePantry profileData={profileData} isOwnProfile={isOwnProfile} />
                    </div>
                </div>
                <EditProfile profileData={profileData} openEditProfile={openEditProfile} setOpenEditProfile={setOpenEditProfile} onClose={closeModal} />
            </div>
        );
    }
}

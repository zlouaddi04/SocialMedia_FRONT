import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserProfile } from '../api/users';
import { getUserPosts } from '../api/posts';
import type { UserProfile, Post } from '../api/types';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import './Profile.css';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const [profileData, userPosts] = await Promise.all([
        getUserProfile(user.id, user.id),
        getUserPosts(user.id, user.id),
      ]);
      setProfile(profileData);
      setPosts(userPosts);

      // Update user context with full data if needed
      if (user.id === 0 || !user.fullName) {
        setUser({
          ...user,
          id: profileData.id,
          fullName: profileData.fullName,
          profilePicture: profileData.profilePicture,
          position: profileData.position,
          department: profileData.department,
        });
      }
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [user, setUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading profile...</div>
      </Layout>
    );
  }

  if (error || !profile) {
    return (
      <Layout>
        <div className="error-message">{error || 'Profile not found'}</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.profilePicture ? (
              <img src={profile.profilePicture} alt={profile.username} />
            ) : (
              <div className="avatar-placeholder">
                {profile.fullName?.charAt(0) || profile.username.charAt(0)}
              </div>
            )}
          </div>
          <div className="profile-info">
            <h1>{profile.fullName}</h1>
            <p className="username">@{profile.username}</p>
            <p className="role">
              {profile.position} • {profile.department}
            </p>
          </div>
        </div>

        <div className="profile-stats">
          <Link to="/followers" className="stat-item">
            <span className="stat-number">{profile.followerCount}</span>
            <span className="stat-label">Followers</span>
          </Link>
          <Link to="/following" className="stat-item">
            <span className="stat-number">{profile.followingCount}</span>
            <span className="stat-label">Following</span>
          </Link>
          <div className="stat-item">
            <span className="stat-number">{posts.length}</span>
            <span className="stat-label">Posts</span>
          </div>
        </div>

        <div className="profile-posts">
          <h2>Posts</h2>
          {posts.length === 0 ? (
            <div className="no-posts">No posts yet</div>
          ) : (
            <div className="posts-list">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;


import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserFollowers, followUser, unfollowUser } from '../api/users';
import type { FollowerItem } from '../api/types';
import Layout from '../components/Layout';
import UserCard from '../components/UserCard';
import './Connections.css';

const FollowersPage = () => {
  const { user } = useAuth();
  const [followers, setFollowers] = useState<FollowerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFollowers = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await getUserFollowers(user.id);
      setFollowers(data);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to load followers');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadFollowers();
  }, [loadFollowers]);

  const handleFollowToggle = async (targetUserId: number, isFollowing: boolean) => {
    if (!user?.id) return;

    try {
      if (isFollowing) {
        await unfollowUser(user.id, targetUserId);
      } else {
        await followUser(user.id, targetUserId);
      }
      // Update local state
      setFollowers(followers.map(f =>
        f.user.id === targetUserId
          ? { ...f, isFollowingBack: !isFollowing }
          : f
      ));
    } catch (err) {
      console.error('Failed to toggle follow', err);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading followers...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="connections-container">
        <h1>Followers</h1>

        {error && <div className="error-message">{error}</div>}

        {followers.length === 0 ? (
          <div className="no-connections">
            <p>No followers yet</p>
          </div>
        ) : (
          <div className="connections-list">
            {followers.map((follower) => (
              <UserCard
                key={follower.user.id}
                user={follower.user}
                isFollowing={follower.isFollowingBack}
                subtitle={`Followed you on ${new Date(follower.followedAt).toLocaleDateString()}`}
                onFollowToggle={() => handleFollowToggle(follower.user.id, follower.isFollowingBack)}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FollowersPage;


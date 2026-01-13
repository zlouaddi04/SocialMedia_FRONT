import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserFollowing, unfollowUser } from '../api/users';
import type { FollowingItem } from '../api/types';
import Layout from '../components/Layout';
import UserCard from '../components/UserCard';
import './Connections.css';

const FollowingPage = () => {
  const { user } = useAuth();
  const [following, setFollowing] = useState<FollowingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFollowing = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await getUserFollowing(user.id);
      setFollowing(data);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to load following');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadFollowing();
  }, [loadFollowing]);

  const handleUnfollow = async (targetUserId: number) => {
    if (!user?.id) return;

    try {
      await unfollowUser(user.id, targetUserId);
      // Remove from list
      setFollowing(following.filter(f => f.user.id !== targetUserId));
    } catch (err) {
      console.error('Failed to unfollow', err);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading following...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="connections-container">
        <h1>Following</h1>

        {error && <div className="error-message">{error}</div>}

        {following.length === 0 ? (
          <div className="no-connections">
            <p>You are not following anyone yet</p>
          </div>
        ) : (
          <div className="connections-list">
            {following.map((item) => (
              <UserCard
                key={item.user.id}
                user={item.user}
                isFollowing={true}
                subtitle={`Following since ${new Date(item.followingSince).toLocaleDateString()}`}
                onFollowToggle={() => handleUnfollow(item.user.id)}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FollowingPage;


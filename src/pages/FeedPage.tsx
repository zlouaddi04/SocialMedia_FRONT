import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getFeed, likePost, unlikePost, createPost } from '../api/posts';
import type { Post } from '../api/types';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import './Feed.css';

const FeedPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newPostContent, setNewPostContent] = useState('');
  const [posting, setPosting] = useState(false);

  const loadFeed = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const feedPosts = await getFeed(user.id);
      setPosts(feedPosts);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleLike = async (postId: number, isLiked: boolean) => {
    if (!user?.id) return;

    try {
      if (isLiked) {
        await unlikePost(postId, user.id);
      } else {
        await likePost(postId, user.id);
      }
      // Update local state
      setPosts(posts.map(post =>
        post.id === postId
          ? {
              ...post,
              isLikedByCurrentUser: !isLiked,
              likeCount: isLiked ? post.likeCount - 1 : post.likeCount + 1
            }
          : post
      ));
    } catch (err) {
      console.error('Failed to toggle like', err);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !newPostContent.trim()) return;

    try {
      setPosting(true);
      const newPost = await createPost(newPostContent, user.id);
      setPosts([newPost, ...posts]);
      setNewPostContent('');
    } catch (err: unknown) {
      const error = err as { message?: string };
      setError(error.message || 'Failed to create post');
    } finally {
      setPosting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading feed...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="feed-container">
        <div className="create-post-card">
          <h3>Create Post</h3>
          <form onSubmit={handleCreatePost}>
            <textarea
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder="What's on your mind?"
              rows={3}
            />
            <button type="submit" disabled={posting || !newPostContent.trim()}>
              {posting ? 'Posting...' : 'Post'}
            </button>
          </form>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="posts-list">
          {posts.length === 0 ? (
            <div className="no-posts">
              <p>No posts in your feed yet.</p>
              <p>Follow some users to see their posts!</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={() => handleLike(post.id, post.isLikedByCurrentUser)}
              />
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default FeedPage;


import React, {useState, useEffect, useCallback} from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, TextInput, KeyboardAvoidingView, Platform,
  ActivityIndicator, Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRoute, useNavigation, RouteProp} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppSelector, useAppDispatch} from '../store';
import {toggleLikePost, incrementCommentCount} from '../store/slices/feedSlice';
import {MainStackParamList} from '../navigation/types';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';
import {backendApi} from '../api/backend';

type RouteType = RouteProp<MainStackParamList, 'PostDetail'>;

interface Comment {
  id: string;
  userId: string;
  name: string;
  initials: string;
  color: string;
  text: string;
  time: string;
  createdAt: string;
}

const PostDetailScreen: React.FC = () => {
  const route = useRoute<RouteType>();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const postId = route.params.postId;

  const post = useAppSelector(s => s.feed.posts.find(p => p.id === postId));
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const data = await backendApi.getComments(postId);
      setComments(data);
    } catch (err: any) {
      console.error('[PostDetail] Failed to load comments:', err.message);
    } finally {
      setLoadingComments(false);
    }
  }, [postId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmitComment = async () => {
    if (!commentText.trim() || isSubmitting) {return;}
    setIsSubmitting(true);
    try {
      const newComment = await backendApi.addComment(postId, commentText.trim());
      setComments(prev => [...prev, newComment]);
      setCommentText('');
      // Sync comment count back to home feed immediately
      dispatch(incrementCommentCount(postId));
    } catch (err: any) {
      console.error('[PostDetail] Failed to add comment:', err.message);
      Alert.alert('Error', err.message || 'Could not post comment. Try again.', [{text: 'OK'}]);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!post) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={{padding: 20, color: Colors.textMuted}}>Post not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Post</Text>
        <View style={{width: 40}} />
      </View>

      <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Main Post */}
          <View style={styles.postSection}>
            <View style={styles.postAuthor}>
              <View style={[styles.postAvatar, {backgroundColor: post.color + '18'}]}>
                <Text style={[styles.postAvatarText, {color: post.color}]}>{post.initials}</Text>
              </View>
              <View style={styles.postAuthorInfo}>
                <Text style={styles.postAuthorName}>{post.userName}</Text>
                <Text style={styles.postTime}>{post.userRole} · {post.timestamp}</Text>
              </View>
              <TouchableOpacity style={styles.moreBtn}>
                <Ionicons name="ellipsis-horizontal" size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.postContent}>{post.content}</Text>

            {post.tags.length > 0 && (
              <View style={styles.tagsRow}>
                {post.tags.map(tag => (
                  <TouchableOpacity key={tag} style={styles.tagChip}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.postDivider} />
            <View style={styles.postActions}>
              <TouchableOpacity
                style={styles.action}
                onPress={() => dispatch(toggleLikePost(post.id))}>
                <Ionicons
                  name={post.liked ? 'heart' : 'heart-outline'}
                  size={20}
                  color={post.liked ? Colors.error : Colors.textSecondary}
                />
                <Text style={[styles.actionText, post.liked && {color: Colors.error}]}>{post.likes}</Text>
              </TouchableOpacity>
              <View style={styles.action}>
                <Ionicons name="chatbubble-outline" size={19} color={Colors.textSecondary} />
                <Text style={styles.actionText}>{comments.length}</Text>
              </View>
              <TouchableOpacity style={styles.action}>
                <Ionicons name="repeat-outline" size={21} color={Colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.action}>
                <Ionicons name="share-social-outline" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.commentsDivider} />

          {/* Comments Header */}
          <View style={styles.commentsHeader}>
            <Text style={styles.commentsTitle}>
              {comments.length > 0 ? `${comments.length} Comment${comments.length > 1 ? 's' : ''}` : 'Comments'}
            </Text>
          </View>

          {/* Loading state */}
          {loadingComments && (
            <View style={styles.commentLoading}>
              <ActivityIndicator size="small" color={Colors.primary} />
            </View>
          )}

          {/* Empty state */}
          {!loadingComments && comments.length === 0 && (
            <View style={styles.commentEmpty}>
              <Ionicons name="chatbubbles-outline" size={28} color={Colors.textMuted} />
              <Text style={styles.commentEmptyText}>No comments yet. Start the conversation!</Text>
            </View>
          )}

          {/* Comments List */}
          {comments.map(c => (
            <View key={c.id} style={styles.commentRow}>
              <View style={[styles.commentAvatar, {backgroundColor: c.color + '18'}]}>
                <Text style={[styles.commentAvatarText, {color: c.color}]}>{c.initials}</Text>
              </View>
              <View style={styles.commentContent}>
                <View style={styles.commentHeader2}>
                  <Text style={styles.commentName}>{c.name}</Text>
                  <Text style={styles.commentTime}>{c.time}</Text>
                </View>
                <Text style={styles.commentText}>{c.text}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Comment Input */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Add a comment..."
            placeholderTextColor={Colors.textMuted}
            value={commentText}
            onChangeText={setCommentText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, commentText.trim() && !isSubmitting && styles.sendBtnActive]}
            disabled={!commentText.trim() || isSubmitting}
            onPress={handleSubmitComment}>
            {isSubmitting
              ? <ActivityIndicator size="small" color={Colors.white} />
              : <Ionicons name="send" size={18} color={commentText.trim() ? Colors.white : Colors.textMuted} />
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.divider,
  },
  backBtn: {width: 40, height: 40, alignItems: 'center', justifyContent: 'center'},
  title: {fontSize: FontSize.lg, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  scroll: {flexGrow: 1, paddingBottom: Spacing['3xl']},
  postSection: {padding: Spacing.xl},
  postAuthor: {flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg, gap: Spacing.md},
  postAvatar: {width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  postAvatarText: {fontSize: FontSize.lg, fontWeight: FontWeight.bold as any},
  postAuthorInfo: {flex: 1},
  postAuthorName: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  postTime: {fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2},
  moreBtn: {padding: Spacing.xs},
  postContent: {fontSize: FontSize.md, color: Colors.textPrimary, lineHeight: FontSize.md * 1.6, marginBottom: Spacing.lg},
  tagsRow: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg},
  tagChip: {backgroundColor: Colors.primaryLight, borderRadius: BorderRadius.full, paddingHorizontal: 10, paddingVertical: 4},
  tagText: {fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium as any},
  postDivider: {height: 1, backgroundColor: Colors.divider, marginBottom: Spacing.md},
  postActions: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md},
  action: {flexDirection: 'row', alignItems: 'center', gap: 6},
  actionText: {fontSize: FontSize.base, color: Colors.textMuted},
  commentsDivider: {height: 6, backgroundColor: Colors.surfaceBorder},
  commentsHeader: {paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.divider},
  commentsTitle: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  commentLoading: {alignItems: 'center', paddingVertical: Spacing['3xl']},
  commentEmpty: {alignItems: 'center', paddingVertical: Spacing['3xl'], gap: Spacing.sm},
  commentEmptyText: {fontSize: FontSize.sm, color: Colors.textMuted},
  commentRow: {flexDirection: 'row', padding: Spacing.xl, borderBottomWidth: 1, borderBottomColor: Colors.divider, gap: Spacing.md},
  commentAvatar: {width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center'},
  commentAvatarText: {fontSize: FontSize.sm, fontWeight: FontWeight.bold as any},
  commentContent: {flex: 1},
  commentHeader2: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4},
  commentName: {fontSize: FontSize.sm, fontWeight: FontWeight.bold as any, color: Colors.textPrimary},
  commentTime: {fontSize: FontSize.xs, color: Colors.textMuted},
  commentText: {fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: FontSize.sm * 1.5},
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderTopWidth: 1, borderTopColor: Colors.divider,
    backgroundColor: Colors.white, gap: Spacing.sm,
  },
  input: {
    flex: 1, backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.sm, color: Colors.textPrimary, maxHeight: 100,
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: Colors.backgroundCard, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  sendBtnActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
});

export default PostDetailScreen;

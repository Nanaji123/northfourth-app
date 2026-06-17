import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../store';
import {createPost} from '../store/slices/feedSlice';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';
import {UserRole} from '../navigation/types';

const AVAILABLE_TAGS = [
  '#react', '#reactnative', '#javascript', '#typescript', '#nodejs',
  '#python', '#ai', '#ml', '#startup', '#founder', '#product',
  '#design', '#ux', '#mobile', '#web', '#devops', '#career', '#idea',
];

const CreatePostScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);

  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isPosting, setIsPosting] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag],
    );
  };

  const handlePost = async () => {
    if (!content.trim() || isPosting) {return;}

    setIsPosting(true);
    try {
      await dispatch(
        createPost({
          content: content.trim(),
          tags: selectedTags,
        }),
      ).unwrap();

      navigation.goBack();
    } catch (error: any) {
      console.error('Failed to create post:', error);
      Alert.alert(
        'Post Failed',
        error?.message || 'Could not create post. Please check your connection and try again.',
        [{text: 'OK'}],
      );
    } finally {
      setIsPosting(false);
    }
  };

  const charLimit = 500;
  const remaining = charLimit - content.length;
  const isOverLimit = remaining < 0;
  const canPost = content.trim().length > 0 && !isOverLimit;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>New Post</Text>
        <TouchableOpacity
          style={[styles.postBtn, canPost && !isPosting && styles.postBtnActive]}
          onPress={handlePost}
          disabled={!canPost || isPosting}
          activeOpacity={0.85}>
          {isPosting
            ? <ActivityIndicator size="small" color={Colors.white} />
            : <Text style={[styles.postBtnText, canPost && styles.postBtnTextActive]}>Post</Text>
          }
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Author row */}
          <View style={styles.authorRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0) ?? 'U'}</Text>
            </View>
            <View>
              <Text style={styles.authorName}>{user?.name ?? 'You'}</Text>
              <TouchableOpacity style={styles.audiencePill}>
                <Ionicons name="globe-outline" size={12} color={Colors.primary} />
                <Text style={styles.audienceText}>Public</Text>
                <Ionicons name="chevron-down" size={12} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Text area */}
          <TextInput
            style={styles.textArea}
            placeholder="What's on your mind? Share a thought, idea, or project..."
            placeholderTextColor={Colors.textMuted}
            multiline
            value={content}
            onChangeText={setContent}
            maxLength={charLimit + 10}
            autoFocus
          />

          {/* Char count */}
          <View style={styles.charRow}>
            <Text style={[styles.charCount, isOverLimit && styles.charOver]}>
              {remaining} characters remaining
            </Text>
          </View>

          {/* Tag section */}
          <View style={styles.tagSection}>
            <Text style={styles.tagLabel}>
              <Ionicons name="pricetag-outline" size={14} color={Colors.textSecondary} />
              {'  '}Add tags
            </Text>
            <View style={styles.tagsWrap}>
              {AVAILABLE_TAGS.map(tag => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.tagChip, selectedTags.includes(tag) && styles.tagChipActive]}
                  onPress={() => toggleTag(tag)}>
                  <Text style={[styles.tagChipText, selectedTags.includes(tag) && styles.tagChipTextActive]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Toolbar */}
          <View style={styles.toolbar}>
            {[
              {icon: 'image-outline', label: 'Photo'},
              {icon: 'link-outline', label: 'Link'},
              {icon: 'code-slash-outline', label: 'Code'},
              {icon: 'happy-outline', label: 'Emoji'},
            ].map(t => (
              <TouchableOpacity key={t.label} style={styles.toolBtn}>
                <Ionicons name={t.icon} size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  flex: {flex: 1},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  cancelBtn: {paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm},
  cancelText: {color: Colors.textSecondary, fontSize: FontSize.base},
  title: {fontSize: FontSize.base, fontWeight: FontWeight.semibold as any, color: Colors.textPrimary},
  postBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundElevated,
  },
  postBtnActive: {backgroundColor: Colors.primary},
  postBtnText: {fontSize: FontSize.sm, fontWeight: FontWeight.bold as any, color: Colors.textMuted},
  postBtnTextActive: {color: Colors.white},
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.base,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 15,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: {color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold as any},
  authorName: {fontSize: FontSize.base, fontWeight: FontWeight.semibold as any, color: Colors.textPrimary},
  audiencePill: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: Colors.primaryLight, borderRadius: 4,
    paddingHorizontal: 6, paddingVertical: 2, marginTop: 3,
  },
  audienceText: {color: Colors.primary, fontSize: 11, fontWeight: FontWeight.medium as any},
  textArea: {
    paddingHorizontal: Spacing.xl,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    lineHeight: FontSize.md * 1.6,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charRow: {
    paddingHorizontal: Spacing.xl,
    alignItems: 'flex-end',
    marginBottom: Spacing.xl,
  },
  charCount: {fontSize: FontSize.xs, color: Colors.textMuted},
  charOver: {color: Colors.error},
  tagSection: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  tagLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold as any,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  tagsWrap: {flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm},
  tagChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm - 1,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  tagChipActive: {backgroundColor: Colors.primary, borderColor: Colors.primary},
  tagChipText: {fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium as any},
  tagChipTextActive: {color: Colors.white},
  toolbar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    gap: Spacing.xl,
  },
  toolBtn: {padding: Spacing.sm},
});

export default CreatePostScreen;

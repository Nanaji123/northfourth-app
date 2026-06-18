import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRoute, useNavigation, RouteProp} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppSelector, useAppDispatch} from '../store';
import {fetchMessages, sendNewMessage, addOptimisticMessage} from '../store/slices/chatSlice';
import {MainStackParamList} from '../navigation/types';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';

type RouteType = RouteProp<MainStackParamList, 'ChatDetail'>;

const ChatDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteType>();
  const dispatch = useAppDispatch();
  const {chatId, userName, userRole, initials, color} = route.params;

  const messages = useAppSelector(s => s.chat.messages[chatId] ?? []);
  const [text, setText] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    dispatch(fetchMessages(chatId));
  }, [chatId, dispatch]);

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({animated: true}), 100);
  }, [messages.length]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) {return;}
    
    // Optimsitic UI update
    dispatch(addOptimisticMessage({chatId, text: trimmed}));
    // Background actual API call
    dispatch(sendNewMessage({chatId, text: trimmed}));
    
    setText('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={[styles.headerAvatar, {backgroundColor: color + '18'}]}>
          <Text style={[styles.headerAvatarText, {color}]}>{initials}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{userName}</Text>
          <View style={[styles.rolePill, {backgroundColor: color + '15'}]}>
            <Text style={[styles.roleText, {color}]}>{userRole}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.moreBtn}>
          <Ionicons name="ellipsis-vertical" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}>
        {/* Messages */}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={m => m.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messageList}
          renderItem={({item}) => {
            const isMe = item.senderId === 'me';
            return (
              <View style={[styles.msgRow, isMe && styles.msgRowMe]}>
                {!isMe && (
                  <View style={[styles.msgAvatar, {backgroundColor: color + '18'}]}>
                    <Text style={[styles.msgAvatarText, {color}]}>{initials}</Text>
                  </View>
                )}
                <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
                  <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>
                    {item.text}
                  </Text>
                  <Text style={[styles.timestamp, isMe && styles.timestampMe]}>
                    {item.timestamp}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        {/* Input */}
        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.attachBtn}>
            <Ionicons name="attach-outline" size={22} color={Colors.textMuted} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Type a message…"
            placeholderTextColor={Colors.textMuted}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, text.trim() && styles.sendBtnActive]}
            onPress={handleSend}
            activeOpacity={0.8}>
            <Ionicons
              name="send"
              size={18}
              color={text.trim() ? Colors.white : Colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  flex: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.sm,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  headerAvatar: {
    width: 42, height: 42, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
  },
  headerAvatarText: {fontSize: FontSize.base, fontWeight: FontWeight.bold as any},
  headerInfo: {flex: 1},
  headerName: {fontSize: FontSize.base, fontWeight: FontWeight.semibold as any, color: Colors.textPrimary},
  rolePill: {alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, marginTop: 2},
  roleText: {fontSize: 10, fontWeight: FontWeight.semibold as any},
  moreBtn: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  messageList: {padding: Spacing.base, gap: Spacing.sm},
  msgRow: {flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm, marginBottom: Spacing.sm},
  msgRowMe: {justifyContent: 'flex-end'},
  msgAvatar: {width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center'},
  msgAvatarText: {fontSize: 11, fontWeight: FontWeight.bold as any},
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm + 2,
    borderRadius: 18,
  },
  bubbleThem: {
    backgroundColor: Colors.backgroundCard,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  bubbleMe: {
    backgroundColor: Colors.primary,
    borderTopRightRadius: 4,
  },
  bubbleText: {fontSize: FontSize.sm, color: Colors.textPrimary, lineHeight: FontSize.sm * 1.5},
  bubbleTextMe: {color: Colors.white},
  timestamp: {fontSize: 10, color: Colors.textMuted, marginTop: 3, alignSelf: 'flex-end'},
  timestampMe: {color: 'rgba(255,255,255,0.65)'},
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    gap: Spacing.sm,
    backgroundColor: Colors.white,
  },
  attachBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: Colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.surfaceBorder,
  },
  sendBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});

export default ChatDetailScreen;

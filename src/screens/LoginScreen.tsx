import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../store';
import {loginUser, clearError} from '../store/slices/authSlice';
import {AuthStackParamList} from '../navigation/AuthNavigator';
import {AppButton} from '../components/common/AppButton';
import {AppInput} from '../components/common/AppInput';
import {Colors} from '../theme/colors';
import {FontSize, FontWeight} from '../theme/typography';
import {BorderRadius, Spacing} from '../theme/spacing';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const dispatch = useAppDispatch();
  const {isLoading, error} = useAppSelector(state => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localErrors, setLocalErrors] = useState<{email?: string; password?: string}>({});

  const validate = () => {
    const errs: {email?: string; password?: string} = {};
    if (!email.trim()) {errs.email = 'Email is required';}
    else if (!/\S+@\S+\.\S+/.test(email)) {errs.email = 'Enter a valid email';}
    if (!password) {errs.password = 'Password is required';}
    else if (password.length < 6) {errs.password = 'Password must be at least 6 characters';}
    setLocalErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) {return;}
    dispatch(clearError());
    dispatch(loginUser({email, password}));
  };

  const SOCIAL = [
    {key: 'google', icon: 'logo-google', label: 'Google'},
    {key: 'apple', icon: 'logo-apple', label: 'Apple'},
    {key: 'facebook', icon: 'logo-facebook', label: 'Facebook'},
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Top Logo */}
          <View style={styles.logoRow}>
            <Image 
              source={require('../assests/logon4.png')} 
              style={styles.logoImage} 
              resizeMode="contain"
            />
          </View>

          {/* Heading */}
          <Text style={styles.heading}>Welcome back 👋</Text>
          <Text style={styles.subheading}>Sign in to continue to nothfouth</Text>

          {/* Error banner */}
          {!!error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          )}

          {/* Form */}
          <View style={styles.form}>
            <AppInput
              label="Email Address"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={localErrors.email}
              leftIcon={<Ionicons name="mail-outline" size={18} color={Colors.textMuted} />}
            />

            <AppInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              error={localErrors.password}
              leftIcon={<Ionicons name="lock-closed-outline" size={18} color={Colors.textMuted} />}
              rightIcon={
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={Colors.textMuted}
                />
              }
              onRightIconPress={() => setShowPassword(v => !v)}
            />

            <TouchableOpacity style={styles.forgotRow} activeOpacity={0.7}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <AppButton
              title="Sign In"
              onPress={handleLogin}
              loading={isLoading}
            />
          </View>

          {/* Hint */}
          <View style={styles.hintBox}>
            <Ionicons name="information-circle-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.hintText}>Demo: test@test.com / 123456</Text>
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social */}
          <View style={styles.socialRow}>
            {SOCIAL.map(s => (
              <TouchableOpacity key={s.key} style={styles.socialBtn} activeOpacity={0.8}>
                <Ionicons name={s.icon} size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Sign up */}
          <View style={styles.signUpRow}>
            <Text style={styles.signUpText}>Don't have an account? </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('SignUp')}>
              <Text style={styles.signUpLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: Colors.background},
  flex: {flex: 1},
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
  },
  logoRow: {alignItems: 'center', marginBottom: Spacing.xl},
  logoImage: {
    width: 64,
    height: 64,
  },
  heading: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold as any,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  subheading: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  errorBannerText: {
    color: Colors.error,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium as any,
    flex: 1,
  },
  form: {gap: 0},
  forgotRow: {alignSelf: 'flex-end', marginTop: -Spacing.sm, marginBottom: Spacing.lg},
  forgotText: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium as any,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: Spacing.md,
    backgroundColor: Colors.backgroundCard,
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.sm,
  },
  hintText: {color: Colors.textMuted, fontSize: FontSize.xs},
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  dividerLine: {flex: 1, height: 1, backgroundColor: Colors.surfaceBorder},
  dividerText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium as any,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  socialBtn: {
    width: 60,
    height: 50,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.backgroundCard,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signUpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signUpText: {color: Colors.textSecondary, fontSize: FontSize.sm},
  signUpLink: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold as any,
  },
});

export default LoginScreen;

import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Colors, Spacing, Typography } from '../../lib/constants';
import { signUp } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { useActivityStore } from '../../store/activityStore';

const schema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Enter a valid email'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function SignupScreen() {
  const [serverError, setServerError] = useState<string | null>(null);
  const { setSession } = useAuthStore();
  const addDemoAuthActivity = useActivityStore((state) => state.addDemoAuthActivity);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`;
    const { data: authData, error } = await signUp(data.email, data.password, fullName);

    if (error) {
      setServerError(error.message);
      return;
    }

    if (authData.session) {
      setSession(authData.session);
    }

    addDemoAuthActivity();

    // Navigate to role selection regardless of email confirmation state
    router.replace('/(auth)/onboarding/role');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.back} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>

          <Text style={styles.logo}>cozy</Text>
          <Text style={[Typography.h1, styles.title]}>Create account</Text>
          <Text style={[Typography.body, styles.subtitle]}>
            Join thousands finding their perfect sublease
          </Text>

          {serverError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </View>
          )}

          <Text style={styles.sectionLabel}>Your name</Text>

          <View style={styles.nameRow}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  placeholder="First"
                  containerStyle={{ flex: 1, marginRight: 8, marginBottom: 0 }}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.firstName?.message}
                  autoComplete="given-name"
                />
              )}
            />
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  placeholder="Last"
                  containerStyle={{ flex: 1, marginBottom: 0 }}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.lastName?.message}
                  autoComplete="family-name"
                />
              )}
            />
          </View>

          <Text style={[styles.sectionLabel, { marginTop: Spacing.md }]}>Contact</Text>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                placeholder="Email address"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                leftIcon="mail-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                placeholder="Phone (optional)"
                keyboardType="phone-pad"
                autoComplete="tel"
                leftIcon="call-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />

          <Text style={[styles.sectionLabel, { marginTop: Spacing.sm }]}>Password</Text>

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                placeholder="Create password"
                isPassword
                leftIcon="lock-closed-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                hint="At least 8 characters"
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, value, onBlur } }) => (
              <Input
                placeholder="Confirm password"
                isPassword
                leftIcon="lock-closed-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <Button
            label="Continue"
            variant="primary"
            fullWidth
            loading={isSubmitting}
            onPress={handleSubmit(onSubmit)}
            style={{ marginTop: Spacing.sm }}
            icon="arrow-forward"
            iconPosition="right"
          />

          <View style={styles.loginRow}>
            <Text style={[Typography.body, { color: Colors.textSecondary }]}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.loginLink}>Log in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  scroll: { flexGrow: 1, padding: Spacing.lg },
  back: { marginBottom: Spacing.lg },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: Spacing.sm,
    letterSpacing: -1,
  },
  title: { marginBottom: 6 },
  subtitle: { color: Colors.textSecondary, marginBottom: Spacing.xl },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  nameRow: { flexDirection: 'row', marginBottom: 0 },
  errorBanner: {
    backgroundColor: Colors.errorFaint,
    borderRadius: 8,
    padding: 12,
    marginBottom: Spacing.md,
  },
  errorBannerText: { color: Colors.error, fontSize: 14, fontWeight: '500' },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  loginLink: { color: Colors.primary, fontWeight: '600', fontSize: 16 },
});

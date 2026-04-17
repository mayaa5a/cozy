import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../../../components/ui/Avatar';
import { Colors, Spacing, Radius, Shadows } from '../../../lib/constants';
import { useAuthStore } from '../../../store/authStore';
import { supabase } from '../../../lib/supabase';

export default function EditProfileScreen() {
  const { user, setUser } = useAuthStore();

  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [university, setUniversity] = useState(user?.university ?? '');
  const [loading, setLoading] = useState(false);

  const hasChanges =
    name !== (user?.name ?? '') ||
    bio !== (user?.bio ?? '') ||
    phone !== (user?.phone ?? '') ||
    university !== (user?.university ?? '');

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }
    setLoading(true);
    try {
      const updates = {
        name: name.trim(),
        bio: bio.trim() || null,
        phone: phone.trim() || null,
        university: university.trim() || null,
        updated_at: new Date().toISOString(),
      };

      if (user?.id) {
        const { error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id);

        if (error) {
          console.warn('Profile update error (DB may not exist yet):', error.message);
        }
      }

      // Always update local state so changes are reflected immediately
      if (user) {
        setUser({ ...user, ...updates, bio: updates.bio, phone: updates.phone, university: updates.university });
      }

      router.back();
    } catch (e) {
      console.error('Edit profile error:', e);
      // Still update local state
      if (user) {
        setUser({
          ...user,
          name: name.trim(),
          bio: bio.trim() || null,
          phone: phone.trim() || null,
          university: university.trim() || null,
        });
      }
      router.back();
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edit profile</Text>
        <TouchableOpacity
          style={[styles.saveBtn, (!hasChanges || loading) && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={!hasChanges || loading}
        >
          <Text
            style={[styles.saveText, (!hasChanges || loading) && styles.saveTextDisabled]}
          >
            {loading ? 'Saving…' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <Avatar uri={user?.avatar_url} name={name || 'You'} size={88} />
            <TouchableOpacity style={styles.changePhotoBtn} activeOpacity={0.7}>
              <Text style={styles.changePhotoText}>Change photo</Text>
            </TouchableOpacity>
          </View>

          {/* Form fields */}
          <View style={styles.form}>
            <Field
              label="Name"
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              autoCapitalize="words"
            />
            <Field
              label="Bio"
              value={bio}
              onChangeText={setBio}
              placeholder="Tell people a bit about yourself..."
              multiline
              maxLength={200}
            />
            <Field
              label="University"
              value={university}
              onChangeText={setUniversity}
              placeholder="e.g. University of Texas at Austin"
              autoCapitalize="words"
            />
            <Field
              label="Phone"
              value={phone}
              onChangeText={setPhone}
              placeholder="e.g. (512) 555-0123"
              keyboardType="phone-pad"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── Field component ───────────────────────────────────────────────────────────

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  maxLength,
  autoCapitalize = 'none',
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
}) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={fieldStyles.label}>{label}</Text>
      <View style={fieldStyles.inputWrap}>
        <TextInput
          style={[fieldStyles.input, multiline && fieldStyles.inputMultiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textTertiary}
          multiline={multiline}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          autoCorrect={!multiline ? false : true}
        />
        {maxLength && multiline && (
          <Text style={fieldStyles.charCount}>
            {value.length}/{maxLength}
          </Text>
        )}
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  cancelBtn: { minWidth: 60 },
  cancelText: { fontSize: 16, color: Colors.textSecondary },
  title: { fontSize: 17, fontWeight: '600', color: Colors.text },
  saveBtn: { minWidth: 60, alignItems: 'flex-end' },
  saveBtnDisabled: {},
  saveText: { fontSize: 16, fontWeight: '600', color: Colors.primary },
  saveTextDisabled: { color: Colors.textTertiary },

  scrollContent: { paddingBottom: 60 },

  avatarSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  changePhotoBtn: { paddingVertical: 4 },
  changePhotoText: { fontSize: 14, color: Colors.primary, fontWeight: '500' },

  form: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
});

const fieldStyles = StyleSheet.create({
  wrap: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingTop: 14,
    paddingBottom: 14,
    ...Shadows.subtle,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  inputWrap: {},
  input: {
    fontSize: 16,
    color: Colors.text,
    padding: 0,
    minHeight: 24,
  },
  inputMultiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 11,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: 4,
  },
});

import { View, Text, StyleSheet, ImageBackground, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/ui/Button';
import { Colors, Spacing, Typography, Radius } from '../../lib/constants';
import { useAuthStore } from '../../store/authStore';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800';

export default function WelcomeScreen() {
  const { setGuest } = useAuthStore();

  const handleGuest = () => {
    setGuest(true);
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: HERO_IMAGE }}
        style={styles.image}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.6)']}
          style={StyleSheet.absoluteFill}
          locations={[0, 0.4, 1]}
        />

        <SafeAreaView style={styles.safeArea} edges={['bottom']}>
          <View style={styles.sheet}>
            <Text style={styles.logo}>cozy</Text>

            <Text style={styles.tagline}>
              Find your next home{'\n'}away from home.
            </Text>

            <View style={styles.actions}>
              <Button
                label="Get started"
                variant="primary"
                fullWidth
                onPress={() => router.push('/(auth)/signup')}
              />
              <View style={{ height: Spacing.sm }} />
              <Button
                label="Log in"
                variant="secondary"
                fullWidth
                onPress={() => router.push('/(auth)/login')}
              />
            </View>

            {/* Guest link */}
            <TouchableOpacity onPress={handleGuest} activeOpacity={0.6} style={styles.guestRow}>
              <Text style={styles.guestText}>Continue as guest</Text>
            </TouchableOpacity>

            <Text style={styles.legal}>
              By continuing you agree to our Terms of Service & Privacy Policy
            </Text>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.text,
  },
  image: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  safeArea: {
    width: '100%',
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius['2xl'],
    borderTopRightRadius: Radius['2xl'],
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  logo: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    letterSpacing: -1,
  },
  tagline: {
    ...Typography.h2,
    textAlign: 'center',
    color: Colors.text,
    marginBottom: Spacing.xl,
    lineHeight: 30,
  },
  actions: {
    marginBottom: Spacing.sm,
  },
  guestRow: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  guestText: {
    fontSize: 14,
    color: Colors.textTertiary,
    textDecorationLine: 'underline',
  },
  legal: {
    ...Typography.caption,
    textAlign: 'center',
    color: Colors.textTertiary,
    lineHeight: 17,
    marginTop: Spacing.xs,
  },
});

import { View, Text, StyleSheet, ImageBackground, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/ui/Button';
import { Colors, Spacing, Typography, Radius } from '../../lib/constants';

const { height } = Dimensions.get('window');

// Placeholder image — replace with a real apartment photo URL or local asset
const HERO_IMAGE = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800';

export default function WelcomeScreen() {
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
            {/* Logo */}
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
    marginBottom: Spacing.md,
  },
  legal: {
    ...Typography.caption,
    textAlign: 'center',
    color: Colors.textTertiary,
    lineHeight: 17,
  },
});

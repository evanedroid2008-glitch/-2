import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/Button';
import { InputField } from '@/components/InputField';
import { getErrorMessage } from '@/api/client';
import { colors, spacing, typography } from '@/constants/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setError("Заповніть усі обов'язкові поля");
      return;
    }
    if (password.length < 8) {
      setError('Пароль має містити щонайменше 8 символів');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ fullName: fullName.trim(), email: email.trim().toLowerCase(), password });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Створити акаунт</Text>
          <Text style={[typography.body, styles.subtitle]}>
            Реєстрація займе менше хвилини
          </Text>

          <InputField label="Ім'я" placeholder="Ваше імʼя" value={fullName} onChangeText={setFullName} />
          <InputField
            label="Електронна пошта"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <InputField
            label="Пароль"
            placeholder="Щонайменше 8 символів"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <Button title="Зареєструватися" onPress={handleSubmit} loading={isSubmitting} />

          <View style={styles.loginRow}>
            <Text style={typography.caption}>Вже є акаунт? </Text>
            <Text style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
              Увійти
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  loginLink: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: 13,
  },
});

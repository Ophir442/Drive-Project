import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword } from '../utils/validation';

const LoginScreen = ({ navigation }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const validate = () => {
        const newErrors = {};
        const emailError = validateEmail(email);
        const passwordError = validatePassword(password);

        if (emailError) newErrors.email = emailError;
        if (passwordError) newErrors.password = passwordError;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        setTouched({ email: true, password: true });

        if (!validate()) return;

        setLoading(true);
        try {
            await login(email, password);
        } catch (error) {
            Alert.alert(
                'Login Failed',
                error.message || 'Invalid email or password. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleBlur = (field) => {
        setTouched({ ...touched, [field]: true });
        validate();
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.logoContainer}>
                    <MaterialIcons name="cloud" size={80} color="#4285F4" />
                    <Text style={styles.title}>Drive</Text>
                    <Text style={styles.subtitle}>Sign in to continue</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <MaterialIcons name="email" size={24} color="#5F6368" style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, touched.email && errors.email && styles.inputError]}
                            placeholder="Email"
                            placeholderTextColor="#9AA0A6"
                            value={email}
                            onChangeText={setEmail}
                            onBlur={() => handleBlur('email')}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>
                    {touched.email && errors.email && (
                        <Text style={styles.errorText}>{errors.email}</Text>
                    )}

                    <View style={styles.inputContainer}>
                        <MaterialIcons name="lock" size={24} color="#5F6368" style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, touched.password && errors.password && styles.inputError]}
                            placeholder="Password"
                            placeholderTextColor="#9AA0A6"
                            value={password}
                            onChangeText={setPassword}
                            onBlur={() => handleBlur('password')}
                            secureTextEntry={!showPassword}
                        />
                        <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                            style={styles.eyeIcon}
                        >
                            <MaterialIcons
                                name={showPassword ? 'visibility' : 'visibility-off'}
                                size={24}
                                color="#5F6368"
                            />
                        </TouchableOpacity>
                    </View>
                    {touched.password && errors.password && (
                        <Text style={styles.errorText}>{errors.password}</Text>
                    )}

                    <View style={styles.passwordHint}>
                        <MaterialIcons name="info-outline" size={16} color="#5F6368" />
                        <Text style={styles.hintText}>
                            Password: 8+ characters with letters and numbers
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.loginButtonText}>Sign In</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                            <Text style={styles.registerLink}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 48,
    },
    title: {
        fontSize: 32,
        fontWeight: '500',
        color: '#202124',
        marginTop: 16,
    },
    subtitle: {
        fontSize: 16,
        color: '#5F6368',
        marginTop: 8,
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F3F4',
        borderRadius: 8,
        marginBottom: 8,
        paddingHorizontal: 12,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        height: 56,
        fontSize: 16,
        color: '#202124',
    },
    inputError: {
        borderColor: '#D93025',
        borderWidth: 1,
    },
    eyeIcon: {
        padding: 8,
    },
    errorText: {
        color: '#D93025',
        fontSize: 12,
        marginBottom: 8,
        marginLeft: 4,
    },
    passwordHint: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 4,
    },
    hintText: {
        fontSize: 12,
        color: '#5F6368',
        marginLeft: 8,
    },
    loginButton: {
        backgroundColor: '#1A73E8',
        borderRadius: 8,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    loginButtonDisabled: {
        backgroundColor: '#A8C7FA',
    },
    loginButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    registerText: {
        color: '#5F6368',
        fontSize: 14,
    },
    registerLink: {
        color: '#1A73E8',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default LoginScreen;

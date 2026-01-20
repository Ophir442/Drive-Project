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
    Alert,
    Image
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../contexts/AuthContext';
import {
    validateEmail,
    validatePassword,
    validateConfirmPassword,
    validateName
} from '../utils/validation';

const RegisterScreen = ({ navigation }) => {
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [image, setImage] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const validate = () => {
        const newErrors = {};

        const nameError = validateName(name);
        const emailError = validateEmail(email);
        const passwordError = validatePassword(password);
        const confirmPasswordError = validateConfirmPassword(password, confirmPassword);

        if (nameError) newErrors.name = nameError;
        if (emailError) newErrors.email = emailError;
        if (passwordError) newErrors.password = passwordError;
        if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Required', 'Please allow access to your photo library');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled && result.assets[0]) {
            setImage(result.assets[0]);
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Required', 'Please allow access to your camera');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled && result.assets[0]) {
            setImage(result.assets[0]);
        }
    };

    const showImageOptions = () => {
        Alert.alert(
            'Select Profile Picture',
            'Choose an option',
            [
                { text: 'Take Photo', onPress: takePhoto },
                { text: 'Choose from Library', onPress: pickImage },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const handleRegister = async () => {
        setTouched({
            name: true,
            email: true,
            password: true,
            confirmPassword: true
        });

        if (!validate()) return;

        setLoading(true);
        try {
            const userData = {
                name,
                gmail: email,
                password,
                image: image?.base64 ? `data:image/jpeg;base64,${image.base64}` : ''
            };

            await register(userData);
        } catch (error) {
            Alert.alert(
                'Registration Failed',
                error.message || 'Could not create account. Please try again.'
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
                <View style={styles.header}>
                    <MaterialIcons name="cloud" size={48} color="#4285F4" />
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Sign up to get started</Text>
                </View>

                <TouchableOpacity style={styles.imageContainer} onPress={showImageOptions}>
                    {image ? (
                        <Image source={{ uri: image.uri }} style={styles.profileImage} />
                    ) : (
                        <View style={styles.imagePlaceholder}>
                            <MaterialIcons name="add-a-photo" size={40} color="#5F6368" />
                            <Text style={styles.imagePlaceholderText}>Add Photo</Text>
                        </View>
                    )}
                </TouchableOpacity>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <MaterialIcons name="person" size={24} color="#5F6368" style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, touched.name && errors.name && styles.inputError]}
                            placeholder="Full Name"
                            placeholderTextColor="#9AA0A6"
                            value={name}
                            onChangeText={setName}
                            onBlur={() => handleBlur('name')}
                            autoCapitalize="words"
                        />
                    </View>
                    {touched.name && errors.name && (
                        <Text style={styles.errorText}>{errors.name}</Text>
                    )}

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

                    <View style={styles.inputContainer}>
                        <MaterialIcons name="lock-outline" size={24} color="#5F6368" style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, touched.confirmPassword && errors.confirmPassword && styles.inputError]}
                            placeholder="Confirm Password"
                            placeholderTextColor="#9AA0A6"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            onBlur={() => handleBlur('confirmPassword')}
                            secureTextEntry={!showConfirmPassword}
                        />
                        <TouchableOpacity
                            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                            style={styles.eyeIcon}
                        >
                            <MaterialIcons
                                name={showConfirmPassword ? 'visibility' : 'visibility-off'}
                                size={24}
                                color="#5F6368"
                            />
                        </TouchableOpacity>
                    </View>
                    {touched.confirmPassword && errors.confirmPassword && (
                        <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                    )}

                    <View style={styles.passwordRequirements}>
                        <Text style={styles.requirementsTitle}>Password must contain:</Text>
                        <View style={styles.requirementRow}>
                            <MaterialIcons
                                name={password.length >= 8 ? 'check-circle' : 'radio-button-unchecked'}
                                size={16}
                                color={password.length >= 8 ? '#34A853' : '#9AA0A6'}
                            />
                            <Text style={[
                                styles.requirementText,
                                password.length >= 8 && styles.requirementMet
                            ]}>
                                At least 8 characters
                            </Text>
                        </View>
                        <View style={styles.requirementRow}>
                            <MaterialIcons
                                name={/[a-zA-Z]/.test(password) ? 'check-circle' : 'radio-button-unchecked'}
                                size={16}
                                color={/[a-zA-Z]/.test(password) ? '#34A853' : '#9AA0A6'}
                            />
                            <Text style={[
                                styles.requirementText,
                                /[a-zA-Z]/.test(password) && styles.requirementMet
                            ]}>
                                At least one letter
                            </Text>
                        </View>
                        <View style={styles.requirementRow}>
                            <MaterialIcons
                                name={/[0-9]/.test(password) ? 'check-circle' : 'radio-button-unchecked'}
                                size={16}
                                color={/[0-9]/.test(password) ? '#34A853' : '#9AA0A6'}
                            />
                            <Text style={[
                                styles.requirementText,
                                /[0-9]/.test(password) && styles.requirementMet
                            ]}>
                                At least one number
                            </Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.registerButton, loading && styles.registerButtonDisabled]}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.registerButtonText}>Create Account</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.loginLink}>Sign In</Text>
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
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: '500',
        color: '#202124',
        marginTop: 12,
    },
    subtitle: {
        fontSize: 16,
        color: '#5F6368',
        marginTop: 4,
    },
    imageContainer: {
        alignSelf: 'center',
        marginBottom: 24,
    },
    profileImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    imagePlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#F1F3F4',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#E8EAED',
        borderStyle: 'dashed',
    },
    imagePlaceholderText: {
        color: '#5F6368',
        fontSize: 12,
        marginTop: 4,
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
    passwordRequirements: {
        backgroundColor: '#F8F9FA',
        padding: 16,
        borderRadius: 8,
        marginBottom: 24,
        marginTop: 8,
    },
    requirementsTitle: {
        fontSize: 14,
        fontWeight: '500',
        color: '#202124',
        marginBottom: 8,
    },
    requirementRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    requirementText: {
        fontSize: 13,
        color: '#9AA0A6',
        marginLeft: 8,
    },
    requirementMet: {
        color: '#34A853',
    },
    registerButton: {
        backgroundColor: '#1A73E8',
        borderRadius: 8,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    registerButtonDisabled: {
        backgroundColor: '#A8C7FA',
    },
    registerButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 24,
    },
    loginText: {
        color: '#5F6368',
        fontSize: 14,
    },
    loginLink: {
        color: '#1A73E8',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default RegisterScreen;

import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from './api';
import { AuthContext } from './App';

export default function Register() {
    // State for form fields
    const [formData, setFormData] = useState({
        gmail: '',           
        name: '',            
        password: '',
        confirmPassword: '', 
        picture: ''          // Will store the Base64 string of the image
    });
    const [preview, setPreview] = useState(null);   // To show the selected image on screen
    const [error, setError] = useState('');         // For error messages
    
    const { setUser } = useContext(AuthContext);    // To update global auth state
    const navigate = useNavigate();

    // Helper: Convert file to Base64 so the server can save it
    const handleImageChange = (e) => { // e is the event
        const file = e.target.files[0]; // Get the selected file
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {      // When file is read - do this
                setFormData({ ...formData, picture: reader.result }); // Save Base64 string to formData. formData will be sent to server
                setPreview(reader.result); // Show preview
            };
            reader.readAsDataURL(file);     // Start reading the file
        }
    };

    const validate = () => {
        // Basic validation checks
        if (!formData.gmail.includes('@') || !formData.gmail.includes('.')) return "Please enter a valid email address";
        
        if (!formData.name.trim()) return "Name is required";

        if (formData.password.length < 5) return "Password must be at least 5 characters";
        if (!/[a-z]/.test(formData.password)) return "Password must contain at least one lowercase letter";
        if (!/[0-9]/.test(formData.password)) return "Password must contain at least one number";
        
        if (!/[!@#$%^&*]/.test(formData.password)) return "Password must contain at least one special character (!@#$%^&*)";
        
        if (formData.password !== formData.confirmPassword) return "Passwords do not match";
        
        if (!formData.picture) return "Please select a profile picture";

        return null;
    };

    const handleSubmit = async (e) => { // e is the event
        e.preventDefault();             // Prevent default form submission

        setError('');                   // Clear previous errors

        // Validate inputs
        const err = validate();
        if (err) return setError(err);

        try {
            // Register
            // The object keys match what your User Controller expects:
            // { gmail, name, password, image }
            await api.register({
                gmail: formData.gmail,
                name: formData.name,
                password: formData.password,
                image: formData.picture 
            });

            // Auto-Login
            const token = await api.login(formData.gmail, formData.password);
            
            // Save & Navigate to home
            localStorage.setItem('token', token);                   // save token
            localStorage.setItem('username', formData.gmail);       // save username
            localStorage.setItem('displayName', formData.name);     // save display name
            localStorage.setItem('profilePic', formData.picture);   // save profile picture
            setUser({                   // update state
                username: formData.gmail,
                displayName: formData.name,
                profilePic: formData.picture 
            });
            navigate('/');

        } catch (err) {
            console.error(err);
            setError("Registration failed. User may exist or image is too large.");
        }
    };

    // JSX for rendering the registration form
    return (
        <div className="container mt-4" style={{ maxWidth: '450px' }}>
            <div className="card shadow-sm p-4">
                <h2 className="text-center mb-4">Register</h2>
                
                {error && <div className="alert alert-danger">{error}</div>}
                
                <form onSubmit={handleSubmit}>
                    {/* Gmail Field */}
                    <div className="mb-3">
                        <label className="form-label">Gmail Address</label>
                        <input 
                            type="email" 
                            className="form-control" 
                            placeholder="user@gmail.com"
                            value={formData.gmail}
                            onChange={e => setFormData({...formData, gmail: e.target.value})} 
                            required 
                        />
                    </div>

                    {/* Name Field */}
                    <div className="mb-3">
                        <label className="form-label">Full Name</label>
                        <input 
                            type="text" 
                            className="form-control" 
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})} 
                            required 
                        />
                    </div>

                    {/* Password Field */}
                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input 
                            type="password" 
                            className="form-control" 
                            value={formData.password}
                            onChange={e => setFormData({...formData, password: e.target.value})} 
                            required 
                        />
                    </div>

                    {/* Confirm Password Field */}
                    <div className="mb-3">
                        <label className="form-label">Confirm Password</label>
                        <input 
                            type="password" 
                            className="form-control" 
                            value={formData.confirmPassword}
                            onChange={e => setFormData({...formData, confirmPassword: e.target.value})} 
                            required 
                        />
                    </div>

                    {/* Profile Picture Field */}
                    <div className="mb-4">
                        <label className="form-label">Profile Picture</label>
                        <input 
                            type="file" 
                            className="form-control" 
                            accept="image/*"
                            onChange={handleImageChange}
                            required 
                        />
                        {/* Image Preview */}
                        {preview && (
                            <div className="mt-2 text-center">
                                <img src={preview} alt="Preview" 
                                     style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '50%' }} />
                            </div>
                        )}
                    </div>

                    <button type="submit" className="btn btn-primary w-100">Register</button>
                </form>

                <p className="mt-3 text-center">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}
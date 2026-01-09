import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from './api';

export default function Register() {
    const [formData, setFormData] = useState({
        username: '', password: '', verifyPassword: '', displayName: '', picture: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const validate = () => {
        if (formData.password.length < 4) return "Password must be at least 4 chars"; // Basic validation
        if (formData.password !== formData.verifyPassword) return "Passwords do not match";
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validate();
        if (err) return setError(err);

        try {
            await api.register({
                // MAP THE FIELDS TO MATCH YOUR SERVER CODE:
                gmail: formData.username,      // "username" input -> "gmail" key
                name: formData.displayName,    // "displayName" input -> "name" key
                password: formData.password,   // "password" input -> "password" key
                image: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=" // "image" key (with dummy base64)
            });
            navigate('/login');
        } catch (err) {
            setError("Registration failed (User might already exist or server error)");
        }
    };

    return (
        <div className="container mt-5" style={{ maxWidth: '400px' }}>
            <h2 className="text-center mb-4">Register</h2>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleSubmit}>
                <div className="mb-2">
                    <label className="form-label">Username</label>
                    <input type="text" className="form-control" 
                        onChange={e => setFormData({...formData, username: e.target.value})} required />
                </div>
                <div className="mb-2">
                    <label className="form-label">Display Name</label>
                    <input type="text" className="form-control" 
                        onChange={e => setFormData({...formData, displayName: e.target.value})} required />
                </div>
                <div className="mb-2">
                    <label className="form-label">Password</label>
                    <input type="password" className="form-control" 
                        onChange={e => setFormData({...formData, password: e.target.value})} required />
                </div>
                <div className="mb-2">
                    <label className="form-label">Verify Password</label>
                    <input type="password" className="form-control" 
                        onChange={e => setFormData({...formData, verifyPassword: e.target.value})} required />
                </div>
                <button type="submit" className="btn btn-success w-100 mt-3">Register</button>
            </form>
            <p className="mt-3 text-center">
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </div>
    );
}
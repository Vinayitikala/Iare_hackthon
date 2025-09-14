import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import SparklesIcon from './icons/SparklesIcon';

const Register: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        pronouns: '',
        gender: '',
        age: '',
        occupation: ''
    });
    const { registerUser } = useAppContext();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const canSubmit = Object.values(formData).every(field => field.trim() !== '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (canSubmit) {
            registerUser(formData);
            alert('Registration successful! Please log in.');
            navigate('/auth', { replace: true });
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
            <SparklesIcon className="w-16 h-16 text-theme-lavender-primary mb-4" />
            <h1 className="text-3xl font-bold">Create your Profile</h1>
            <p className="mt-2 mb-8 opacity-70">Let's get you set up.</p>
            
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3">
                <input name="name" type="text" value={formData.name} onChange={handleChange} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" placeholder="Name" required />
                <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" placeholder="Email Address" required />
                <input name="password" type="password" value={formData.password} onChange={handleChange} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" placeholder="Password" required />
                <input name="pronouns" type="text" value={formData.pronouns} onChange={handleChange} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" placeholder="Pronouns (e.g., she/her)" required />
                <input name="gender" type="text" value={formData.gender} onChange={handleChange} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" placeholder="Gender" required />
                <input name="age" type="text" value={formData.age} onChange={handleChange} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" placeholder="Age" required />
                <input name="occupation" type="text" value={formData.occupation} onChange={handleChange} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" placeholder="Occupation / School Level" required />
                
                <button 
                    type="submit" 
                    disabled={!canSubmit} 
                    className="w-full mt-4 px-6 py-4 rounded-lg bg-theme-lavender-primary text-white font-semibold text-lg disabled:bg-gray-400 transition-colors"
                >
                    Register
                </button>
            </form>
        </div>
    );
};

export default Register;
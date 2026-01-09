import React, { useEffect, useState, useContext } from 'react';
import { ThemeContext, AuthContext } from './App';
import { api } from './api';

export default function Home() {
    const { theme, toggleTheme } = useContext(ThemeContext);
    const { logout, user } = useContext(AuthContext);
    const [files, setFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [newFileName, setNewFileName] = useState('');

    useEffect(() => {
        loadFiles();
    }, []);

    const loadFiles = async () => {
        try {
            const data = await api.getFiles();
            // Ensure data is an array (server might return {files: [...]})
            setFiles(Array.isArray(data) ? data : []); 
        } catch (e) {
            console.error("Failed to load files", e);
        }
    };

    const handleCreateFile = async () => {
        if (!newFileName) return;
        await api.createFile({ 
            fileName: newFileName, 
            content: "New empty file", 
            type: "text/plain" 
        });
        setNewFileName('');
        loadFiles();
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation(); // Prevent opening the file
        await api.deleteFile(id);
        loadFiles();
    };

    return (
        <div className="d-flex" style={{ height: '100vh' }}>
            {/* Sidebar */}
            <div className={`p-3 border-end ${theme === 'dark' ? 'border-secondary' : ''}`} style={{ width: '250px' }}>
                <h4>My Drive</h4>
                <ul className="nav flex-column mt-4">
                    <li className="nav-item mb-2"><a href="#" className="nav-link active">My Drive</a></li>
                    <li className="nav-item mb-2"><a href="#" className="nav-link disabled">Recent</a></li>
                    <li className="nav-item mb-2"><a href="#" className="nav-link disabled">Shared with me</a></li>
                    <li className="nav-item mb-2"><a href="#" className="nav-link disabled">Trash</a></li>
                </ul>
            </div>

            {/* Main Content */}
            <div className="flex-grow-1 d-flex flex-column">
                {/* Top Bar */}
                <div className={`d-flex justify-content-between align-items-center p-3 border-bottom ${theme === 'dark' ? 'border-secondary' : ''}`}>
                    <input type="text" className="form-control w-50" placeholder="Search in Drive..." />
                    
                    <div className="d-flex align-items-center gap-3">
                        {/* Profile Picture */}
                        {user?.profilePic && (
                            <img 
                                src={user.profilePic} 
                                alt="Profile" 
                                className="rounded-circle border"
                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                            />
                        )}

                        {/* display name*/}
                        <span><b>{user?.displayName}</b></span>
                        
                        <button onClick={toggleTheme} className="btn btn-sm btn-outline-secondary">
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>
                        <button onClick={logout} className="btn btn-sm btn-danger">Logout</button>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="p-3 d-flex gap-2">
                    <input 
                        type="text" 
                        className="form-control w-25" 
                        placeholder="New File Name..." 
                        value={newFileName} 
                        onChange={e => setNewFileName(e.target.value)} 
                    />
                    <button onClick={handleCreateFile} className="btn btn-primary">+ New File</button>
                </div>

                {/* File Grid */}
                <div className="p-3 flex-grow-1 overflow-auto">
                    <div className="row g-3">
                        {files.map(file => (
                            <div key={file.id || file._id} className="col-md-3">
                                <div 
                                    className={`card h-100 p-3 text-center ${theme === 'dark' ? 'bg-secondary text-white' : ''}`}
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => setSelectedFile(file)}
                                >
                                    <div className="display-4 mb-2">📄</div>
                                    <h6 className="text-truncate">{file.fileName}</h6>
                                    <button 
                                        className="btn btn-sm btn-danger mt-2"
                                        onClick={(e) => handleDelete(e, file.id || file._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* File Viewer Modal (Simple Overlay) */}
            {selectedFile && (
                <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex justify-content-center align-items-center" style={{zIndex: 1000}}>
                    <div className={`card w-75 h-75 ${theme === 'dark' ? 'bg-dark text-white border-secondary' : 'bg-white'}`}>
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5>{selectedFile.fileName}</h5>
                            <button className="btn-close" onClick={() => setSelectedFile(null)}></button>
                        </div>
                        <div className="card-body overflow-auto">
                            {/* In a real app, you would fetch content here. Displaying mockup content for now. */}
                            <pre>{selectedFile.content || "Loading content..."}</pre>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
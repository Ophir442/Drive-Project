import React, { useEffect, useState, useContext, useCallback } from 'react';
import { ThemeContext, AuthContext } from './App';
import { api } from './api';

export default function Home() {
    const { theme, toggleTheme } = useContext(ThemeContext);
    const { logout, user } = useContext(AuthContext);
    
    // State
    const [files, setFiles] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null); // For the modal viewer
    const [newFileName, setNewFileName] = useState('');
    const [currentView, setCurrentView] = useState('myDrive');
    
    // Context Menu State
    const [contextMenu, setContextMenu] = useState(null); // { x, y, file }

    const loadFiles = useCallback(async () => {
        try {
            let data;
            if (currentView === 'myDrive') {
                data = await api.getFiles();
            } else if (currentView === 'shared') {
                data = await api.getSharedFiles();
            }
            setFiles(Array.isArray(data) ? data : []); 
        } catch (e) {
            console.error("Failed to load files", e);
        }
    }, [currentView]);

    useEffect(() => {
        loadFiles();
    }, [loadFiles]);

    // Close context menu on any global click
    useEffect(() => {
        const handleClick = () => setContextMenu(null);
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, []);

    const handleCreateFile = async () => {
        if (!newFileName) return;
        try {
            await api.createFile({ 
                nameOfFile: newFileName, 
                isDir: false, 
                content: "New empty file", 
                parentID: "" 
            });
            setNewFileName('');
            loadFiles();
        } catch (e) {
            console.error(e);
            alert("Failed to create file");
        }
    };

    const handleDelete = async (file) => {
        try {
            await api.deleteFile(file.id || file._id || file.FID);
            loadFiles();
        } catch (e) {
            console.error(e);
            alert("Failed to delete");
        }
    };

    const handleShare = async (file) => {
        const email = prompt("Enter email to share with:");
        if (!email) return;

        try {
            await api.addPermission(file.id || file._id || file.FID, email);
            alert("File shared successfully!");
        } catch (e) {
            alert("Failed to share: " + e.message);
        }
    };

    // Right Click Handler
    const handleContextMenu = (e, file) => {
        e.preventDefault(); // Prevent default browser menu
        setContextMenu({
            x: e.pageX,
            y: e.pageY,
            file: file
        });
    };

    return (
        <div className="d-flex" style={{ height: '100vh' }}>
            {/* Sidebar */}
            <div className={`p-3 border-end ${theme === 'dark' ? 'border-secondary' : ''}`} style={{ width: '250px' }}>
                <h4>My Drive</h4>
                <ul className="nav flex-column mt-4">
                    <li className="nav-item mb-2">
                        <button 
                            className={`nav-link btn btn-link text-start ${currentView === 'myDrive' ? 'active' : ''}`}
                            onClick={() => setCurrentView('myDrive')}
                            style={{ textDecoration: 'none', boxShadow: 'none' }}
                        >
                            My Drive
                        </button>
                    </li>
                    <li className="nav-item mb-2">
                        <button 
                            className={`nav-link btn btn-link text-start ${currentView === 'shared' ? 'active' : ''}`}
                            onClick={() => setCurrentView('shared')}
                            style={{ textDecoration: 'none', boxShadow: 'none' }}
                        >
                            Shared with me
                        </button>
                    </li>
                </ul>
            </div>

            {/* Main Content */}
            <div className="flex-grow-1 d-flex flex-column">
                {/* Top Bar */}
                <div className={`d-flex justify-content-between align-items-center p-3 border-bottom ${theme === 'dark' ? 'border-secondary' : ''}`}>
                    <input type="text" className="form-control w-50" placeholder="Search in Drive..." />
                    <div className="d-flex align-items-center gap-3">
                        {user?.profilePic && (
                            <img src={user.profilePic} alt="Profile" className="rounded-circle border" style={{ width: '40px', height: '40px' }} />
                        )}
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
                    {files.length === 0 && (
                        <div className="text-center mt-5 text-muted">
                            <h3>📭</h3>
                            <p>No files found in {currentView === 'myDrive' ? 'My Drive' : 'Shared with me'}</p>
                        </div>
                    )}
                    <div className="row g-3">
                        {files.map(file => (
                            <div key={file.id || file._id || file.FID} className="col-md-3">
                                <div 
                                    className={`card h-100 p-3 text-center ${theme === 'dark' ? 'bg-secondary text-white' : ''}`}
                                    style={{ 
                                        cursor: 'pointer', 
                                        transition: 'transform 0.2s',
                                        boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                    onClick={() => setSelectedFile(file)}
                                    onContextMenu={(e) => handleContextMenu(e, file)} // Right Click Trigger
                                >
                                    <div className="display-4 mb-2">📄</div>
                                    <h6 className="text-truncate">{file.fileName || file.name}</h6>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Custom Context Menu */}
            {contextMenu && (
                <div 
                    className={`card shadow-lg ${theme === 'dark' ? 'bg-dark text-white border-secondary' : 'bg-white'}`}
                    style={{
                        position: 'fixed',
                        top: contextMenu.y,
                        left: contextMenu.x,
                        zIndex: 2000,
                        width: '150px'
                    }}
                >
                    <ul className="list-group list-group-flush">
                        <li 
                            className={`list-group-item list-group-item-action ${theme === 'dark' ? 'bg-dark text-white' : ''}`} 
                            style={{cursor: 'pointer'}}
                            onClick={() => setSelectedFile(contextMenu.file)}
                        >
                            Open
                        </li>
                        
                        {currentView === 'myDrive' && (
                            <li 
                                className={`list-group-item list-group-item-action ${theme === 'dark' ? 'bg-dark text-white' : ''}`} 
                                style={{cursor: 'pointer'}}
                                onClick={() => handleShare(contextMenu.file)}
                            >
                                Share
                            </li>
                        )}
                        
                        <li 
                            className={`list-group-item list-group-item-action text-danger ${theme === 'dark' ? 'bg-dark' : ''}`} 
                            style={{cursor: 'pointer'}}
                            onClick={() => handleDelete(contextMenu.file)}
                        >
                            Delete
                        </li>
                    </ul>
                </div>
            )}

            {/* File Viewer Modal */}
            {selectedFile && (
                <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex justify-content-center align-items-center" style={{zIndex: 1000}}>
                    <div className={`card w-75 h-75 ${theme === 'dark' ? 'bg-dark text-white border-secondary' : 'bg-white'}`}>
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <h5>{selectedFile.fileName || selectedFile.name}</h5>
                            <button className="btn-close" onClick={() => setSelectedFile(null)}></button>
                        </div>
                        <div className="card-body overflow-auto">
                            <pre>{selectedFile.content || "Loading content..."}</pre>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
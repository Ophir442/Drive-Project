import { useState, useEffect } from 'react';
import Modal from './Modal';
import { Icon } from '../Icon';
import { api } from '../../api';

export default function ShareModal({ show, file, onClose, onShared }) {
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [permission, setPermission] = useState('view');
    const [error, setError] = useState('');
    const [adding, setAdding] = useState(false);

    // Fetch permissions when modal opens
    useEffect(() => {
        if (show && file) {
            fetchPermissions();
        } else {
            setPermissions([]);
            setEmail('');
            setPermission('view');
            setError('');
        }
    }, [show, file]);

    const fetchPermissions = async () => {
        setLoading(true);
        try {
            const perms = await api.getPermissions(file.FID || file._id);
            setPermissions(perms || []);
        } catch (e) {
            console.error('Failed to load permissions:', e);
            setPermissions([]);
        }
        setLoading(false);
    };

    const handleShare = async () => {
        if (!email.trim()) return;

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            setError('Please enter a valid email address');
            return;
        }

        setAdding(true);
        setError('');
        try {
            await api.addPermission(file.FID || file._id, email.trim(), permission);
            setEmail('');
            await fetchPermissions();
            if (onShared) onShared();
        } catch (e) {
            setError(e.message || 'Failed to share file');
        }
        setAdding(false);
    };

    const handleUpdatePermission = async (perm, newRole) => {
        try {
            await api.updatePermission(file.FID || file._id, perm.pid || perm._id, newRole);
            await fetchPermissions();
        } catch (e) {
            setError('Failed to update permission');
        }
    };

    const handleRemovePermission = async (perm) => {
        if (!window.confirm(`Remove access for ${perm.userName || perm.userEmail || 'this user'}?`)) return;
        try {
            await api.deletePermission(file.FID || file._id, perm.pid || perm._id);
            await fetchPermissions();
        } catch (e) {
            setError('Failed to remove permission');
        }
    };

    if (!file) return null;

    const footer = (
        <button className="btn btn-secondary" onClick={onClose}>
            Done
        </button>
    );

    // Filter out owner from permissions list (owner is not editable)
    const sharedPermissions = permissions.filter(p =>
        String(p.userID) !== String(file.ownerID)
    );

    return (
        <Modal
            show={show}
            onClose={onClose}
            title={`Share "${file.name || file.fileName}"`}
            width={500}
            footer={footer}
        >
            {/* Add new person section */}
            <div className="mb-4">
                <label className="form-label small text-muted fw-bold">Add people</label>
                <div className="flex gap-2 mb-2">
                    <input
                        type="email"
                        className="form-control"
                        placeholder="Enter email address"
                        value={email}
                        onChange={e => { setEmail(e.target.value); setError(''); }}
                        onKeyDown={e => e.key === 'Enter' && handleShare()}
                    />
                    <select
                        className="form-select"
                        style={{ width: 120 }}
                        value={permission}
                        onChange={e => setPermission(e.target.value)}
                    >
                        <option value="view">Viewer</option>
                        <option value="edit">Editor</option>
                    </select>
                    <button
                        className="btn btn-primary"
                        onClick={handleShare}
                        disabled={!email.trim() || adding}
                    >
                        {adding ? '...' : 'Add'}
                    </button>
                </div>
                {error && <small className="text-danger">{error}</small>}
            </div>

            {/* People with access section */}
            <div>
                <label className="form-label small text-muted fw-bold">People with access</label>

                {loading ? (
                    <div className="text-center py-3">
                        <div className="spinner-border spinner-border-sm text-primary"></div>
                    </div>
                ) : (
                    <div className="list-group">
                        {/* Owner - always shown first */}
                        <div className="list-group-item flex center between">
                            <div className="flex center gap-2">
                                <div
                                    className="rounded-circle bg-primary text-white flex center"
                                    style={{ width: 36, height: 36, fontSize: 14 }}
                                >
                                    {(file.ownerName || 'O').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="fw-medium">{file.ownerName || 'Owner'}</div>
                                    <small className="text-muted">Owner</small>
                                </div>
                            </div>
                            <span className="badge bg-secondary">Owner</span>
                        </div>

                        {/* Shared users */}
                        {sharedPermissions.length === 0 && (
                            <div className="list-group-item text-muted text-center py-3">
                                Not shared with anyone yet
                            </div>
                        )}

                        {sharedPermissions.map(perm => (
                            <div key={perm.pid || perm._id} className="list-group-item flex center between">
                                <div className="flex center gap-2">
                                    <div
                                        className="rounded-circle bg-secondary text-white flex center"
                                        style={{ width: 36, height: 36, fontSize: 14 }}
                                    >
                                        {(perm.userName || perm.userEmail || 'U').charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="fw-medium">{perm.userName || perm.userEmail || 'User'}</div>
                                        <small className="text-muted">{perm.userEmail || ''}</small>
                                    </div>
                                </div>
                                <div className="flex center gap-2">
                                    <select
                                        className="form-select form-select-sm"
                                        style={{ width: 100 }}
                                        value={perm.role}
                                        onChange={e => handleUpdatePermission(perm, e.target.value)}
                                    >
                                        <option value="view">Viewer</option>
                                        <option value="edit">Editor</option>
                                    </select>
                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => handleRemovePermission(perm)}
                                        title="Remove access"
                                    >
                                        <Icon name="close" size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
}

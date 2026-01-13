import { Icon } from '../Icon';

export default function FileModal({
    file,
    content,
    setContent,
    isEditing,
    setIsEditing,
    isLoading,
    isOwner,
    theme,
    onClose,
    onSave,
    onToggleStar
}) {
    if (!file) return null;

    const dark = theme === 'dark';

    return (
        <div className="overlay" onClick={onClose}>
            <div
                className={`modal-card shadow ${dark ? 'bg-dark text-white' : ''}`}
                style={{ width: '80%', height: '80%', maxWidth: 900 }}
                onClick={e => e.stopPropagation()}
            >
                <div
                    className="flex center between p-3"
                    style={{ borderBottom: '1px solid lightgray' }}
                >
                    <div className="flex center gap">
                        <button className="btn btn-sm p-0" onClick={(e) => onToggleStar(e, file)}>
                            <Icon
                                name={file.starred ? 'star' : 'star_border'}
                                size={22}
                                color={file.starred ? 'gold' : 'gray'}
                            />
                        </button>
                        <Icon
                            name={file.isDir ? 'folder' : 'description'}
                            size={22}
                            color="gray"
                        />
                        <h5 className="m-0">{file.fileName || file.name}</h5>
                    </div>

                    <div className="flex gap">
                        {isOwner && (
                            isEditing ? (
                                <>
                                    <button
                                        className="btn btn-sm btn-primary"
                                        onClick={onSave}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Saving...' : 'Save'}
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => setIsEditing(false)}
                                    >
                                        Cancel
                                    </button>
                                </>
                            ) : (
                                <button
                                    className="btn btn-sm btn-outline-primary flex center gap-sm"
                                    onClick={() => setIsEditing(true)}
                                >
                                    <Icon name="edit" size={14} color="dodgerblue" />
                                    Edit
                                </button>
                            )
                        )}
                        <button className="btn btn-sm" onClick={onClose}>
                            <Icon name="close" size={18} color="gray" />
                        </button>
                    </div>
                </div>

                <div className="scroll p-0" style={{ height: 'calc(100% - 60px)' }}>
                    {isLoading ? (
                        <div className="flex center" style={{ justifyContent: 'center', height: '100%' }}>
                            <div className="spinner-border text-primary"></div>
                        </div>
                    ) : isEditing ? (
                        <textarea
                            className={`form-control h-100 border-0 ${dark ? 'bg-dark text-white' : ''}`}
                            style={{ resize: 'none', padding: 16 }}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            autoFocus
                        />
                    ) : (
                        <pre
                            className="p-4 m-0 h-100"
                            style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                        >
                            {content || '(Empty file)'}
                        </pre>
                    )}
                </div>
            </div>
        </div>
    );
}

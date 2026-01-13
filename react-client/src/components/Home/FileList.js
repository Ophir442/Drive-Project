import { Icon } from './Icon';

function FileRow({
    file,
    index,
    theme,
    currentView,
    focusedIndex,
    dragOverFolder,
    isOwner,
    onToggleStar,
    onClick,
    onContextMenu,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
    getOwnerDisplay,
    formatDate
}) {
    const id = file.FID || file.id || file._id;
    const focused = focusedIndex === index;
    const dragOver = dragOverFolder === id;
    const inTrash = currentView === 'trash';
    const dark = theme === 'dark';

    return (
        <tr
            className="row-hover pointer"
            style={{
                background: focused ? 'lightblue' : dragOver ? 'lightcyan' : undefined,
                outline: focused ? '2px solid dodgerblue' : undefined
            }}
            onClick={onClick}
            onContextMenu={onContextMenu}
            draggable={isOwner && !inTrash}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onDragEnd={onDragEnd}
        >
            {!inTrash && (
                <td style={{ border: 'none', verticalAlign: 'middle' }} onClick={e => e.stopPropagation()}>
                    <button className="btn btn-sm p-0" onClick={onToggleStar}>
                        <Icon
                            name={file.starred ? 'star' : 'star_border'}
                            size={20}
                            color={file.starred ? 'gold' : 'gray'}
                        />
                    </button>
                </td>
            )}
            <td style={{ border: 'none', verticalAlign: 'middle' }}>
                <Icon name={file.isDir ? 'folder' : 'description'} size={20} color="gray" className="me-2" />
                {file.fileName || file.name}
            </td>
            <td style={{ border: 'none', verticalAlign: 'middle', color: 'gray', fontSize: 13 }}>
                {inTrash
                    ? formatDate(file.trashedAt)
                    : currentView === 'recent'
                        ? formatDate(file.lastAccessed)
                        : getOwnerDisplay(file)
                }
            </td>
            <td style={{ border: 'none', verticalAlign: 'middle', color: 'gray', fontSize: 13 }}>
                {file.isDir ? 'Folder' : 'Document'}
            </td>
            <td style={{ border: 'none', verticalAlign: 'middle' }}>
                <button className="btn btn-sm p-1" onClick={e => { e.stopPropagation(); onContextMenu(e); }}>
                    <Icon name="more_vert" size={20} color={dark ? 'white' : 'gray'} />
                </button>
            </td>
        </tr>
    );
}

function FileCard({
    file,
    index,
    theme,
    currentView,
    focusedIndex,
    dragOverFolder,
    isOwner,
    onToggleStar,
    onClick,
    onContextMenu,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
    getOwnerDisplay
}) {
    const id = file.FID || file.id || file._id;
    const focused = focusedIndex === index;
    const dragOver = dragOverFolder === id;
    const dark = theme === 'dark';
    const inTrash = currentView === 'trash';

    return (
        <div className="col-6 col-md-4 col-lg-2">
            <div
                className={`card h-100 p-3 text-center position-relative card-hover pointer ${dark ? 'text-white' : ''}`}
                style={{
                    borderRadius: 8,
                    border: focused ? '2px solid dodgerblue' : 'none',
                    background: dragOver ? 'lightcyan' : (dark ? '#2d2d2d' : undefined)
                }}
                onClick={onClick}
                onContextMenu={onContextMenu}
                draggable={isOwner && !inTrash}
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onDragEnd={onDragEnd}
            >
                {!inTrash && (
                    <>
                        <button
                            className="btn btn-sm p-0 position-absolute"
                            style={{ top: 8, left: 8, zIndex: 10 }}
                            onClick={e => { e.stopPropagation(); onToggleStar(e); }}
                        >
                            <Icon
                                name={file.starred ? 'star' : 'star_border'}
                                size={18}
                                color={file.starred ? 'gold' : 'gray'}
                            />
                        </button>
                        <button
                            className="btn btn-sm p-0 position-absolute"
                            style={{ top: 8, right: 8, zIndex: 10 }}
                            onClick={e => { e.stopPropagation(); onContextMenu(e); }}
                        >
                            <Icon name="more_vert" size={18} color={dark ? 'white' : 'gray'} />
                        </button>
                    </>
                )}
                <div className="flex" style={{ justifyContent: 'center' }}>
                    <Icon name={file.isDir ? 'folder' : 'description'} size={48} color="gray" />
                </div>
                <small className="truncate d-block mt-2">{file.fileName || file.name}</small>
                {getOwnerDisplay && (
                    <small style={{ fontSize: 11, color: 'gray' }}>
                        {getOwnerDisplay(file)}
                    </small>
                )}
            </div>
        </div>
    );
}

export function ViewToggle({ viewMode, setViewMode, theme }) {
    const dark = theme === 'dark';
    return (
        <div className="flex" style={{ border: `1px solid ${dark ? 'gray' : 'lightgray'}`, borderRadius: 20, overflow: 'hidden' }}>
            <button
                className={`view-btn btn btn-sm ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                style={{ borderRadius: '20px 0 0 20px', background: viewMode === 'list' ? (dark ? '#4a4a4a' : 'lightblue') : 'transparent' }}
            >
                {viewMode === 'list' && <Icon name="check" size={12} color="dodgerblue" />}
                <Icon name="menu" size={18} color={viewMode === 'list' ? 'dodgerblue' : (dark ? 'white' : 'gray')} />
            </button>
            <button
                className={`view-btn btn btn-sm ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                style={{ borderRadius: '0 20px 20px 0', background: viewMode === 'grid' ? (dark ? '#4a4a4a' : 'lightblue') : 'transparent' }}
            >
                {viewMode === 'grid' && <Icon name="check" size={12} color="dodgerblue" />}
                <Icon name="grid_view" size={18} color={viewMode === 'grid' ? 'dodgerblue' : (dark ? 'white' : 'gray')} />
            </button>
        </div>
    );
}

export function EmptyState({ currentView, isSearching }) {
    const states = {
        myDrive: { icon: 'folder', msg: 'No files here' },
        shared: { icon: 'people', msg: 'No shared files' },
        starred: { icon: 'star', msg: 'No starred files' },
        recent: { icon: 'schedule', msg: 'No recent files' },
        search: { icon: 'search', msg: isSearching ? 'Searching...' : 'No results' },
        trash: { icon: 'delete', msg: 'Trash is empty' }
    };
    const s = states[currentView] || states.myDrive;

    return (
        <div className="text-center mt-5 text-muted">
            <Icon name={s.icon} size={64} color="lightgray" />
            <p className="mt-2" style={{ color: 'gray' }}>{s.msg}</p>
        </div>
    );
}

export default function FileList({
    files,
    viewMode,
    theme,
    currentView,
    focusedIndex,
    setFocusedIndex,
    dragOverFolder,
    isOwner,
    onToggleStar,
    onOpenFile,
    onContextMenu,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
    getOwnerDisplay,
    formatDate
}) {
    const inTrash = currentView === 'trash';

    const rowProps = (file, i) => ({
        file,
        index: i,
        theme,
        currentView,
        focusedIndex,
        dragOverFolder,
        isOwner: isOwner(file),
        onToggleStar: (e) => onToggleStar(e, file),
        onClick: () => { setFocusedIndex(i); !inTrash && onOpenFile(file); },
        onContextMenu: (e) => onContextMenu(e, file),
        onDragStart: (e) => onDragStart(e, file),
        onDragOver: (e) => onDragOver(e, file),
        onDragLeave,
        onDrop: (e) => onDrop(e, file),
        onDragEnd,
        getOwnerDisplay,
        formatDate
    });

    if (viewMode === 'list') {
        return (
            <table className={`table ${theme === 'dark' ? 'table-dark' : ''}`} style={{ '--bs-table-bg': theme === 'dark' ? '#2d2d2d' : undefined }}>
                <thead>
                    <tr style={{ color: 'gray', fontSize: 12 }}>
                        {!inTrash && <th style={{ width: 40, border: 'none' }} />}
                        <th style={{ width: inTrash ? '60%' : '50%', border: 'none' }}>Name</th>
                        <th style={{ border: 'none' }}>
                            {inTrash ? 'Trashed' : currentView === 'recent' ? 'Opened' : 'Owner'}
                        </th>
                        <th style={{ border: 'none' }}>Type</th>
                        <th style={{ border: 'none' }} />
                    </tr>
                </thead>
                <tbody>
                    {files.map((file, i) => (
                        <FileRow key={file.id || file._id || file.FID} {...rowProps(file, i)} />
                    ))}
                </tbody>
            </table>
        );
    }

    return (
        <div className="row g-3">
            {files.map((file, i) => (
                <FileCard key={file.id || file._id || file.FID} {...rowProps(file, i)} />
            ))}
        </div>
    );
}

import { Icon } from './Icon';

export default function DetailsPanel({
    file,
    onClose,
    getOwnerDisplay,
    getFolderName,
    formatDate,
    theme
}) {
    if (!file) return null;

    const dark = theme === 'dark';
    const icon = file.isDir ? 'folder' : 'description';
    const name = file.name || file.fileName;

    return (
        <div className="panel flex col" style={{ background: dark ? '#2d2d2d' : 'white', color: dark ? 'white' : 'black' }}>
            <div className="flex center between p-3" style={{ borderBottom: `1px solid ${dark ? 'gray' : 'lightgray'}` }}>
                <h6 className="m-0">Details</h6>
                <button className="btn btn-sm" onClick={onClose}>
                    <Icon name="close" size={18} color={dark ? 'white' : 'gray'} />
                </button>
            </div>

            <div className="grow scroll">
                <div className="p-3 text-center" style={{ borderBottom: `1px solid ${dark ? 'gray' : 'lightgray'}` }}>
                    <Icon name={icon} size={64} color="gray" />
                    <h6 className="mt-2 m-0" style={{ wordBreak: 'break-word' }}>
                        {name}
                    </h6>
                </div>

                <div className="p-3">
                    <h6 style={{ fontSize: 12, color: 'gray' }}>File details</h6>
                    <Info label="Type" value={file.isDir ? 'Folder' : 'Document'} dark={dark} />
                    <Info label="Owner" value={getOwnerDisplay(file)} dark={dark} />
                    {file.lastAccessed && (
                        <Info label="Last opened" value={formatDate(file.lastAccessed)} dark={dark} />
                    )}
                    <Info label="Location" value={getFolderName(file.parentID)} dark={dark} />
                    <Info label="Starred" value={file.starred ? 'Yes' : 'No'} dark={dark} />
                </div>
            </div>

            <div
                className="p-2 small"
                style={{ fontSize: 9, background: dark ? '#3d3d3d' : 'whitesmoke', color: 'gray', borderTop: `1px solid ${dark ? 'gray' : 'lightgray'}` }}
            >
                <b>Keys:</b> Arrows | Enter | Del | F2 | Esc
            </div>
        </div>
    );
}

function Info({ label, value, dark }) {
    return (
        <div className="mb-2">
            <div style={{ fontSize: 11, color: 'gray' }}>{label}</div>
            <div style={{ fontSize: 13, color: dark ? 'white' : 'black' }}>{value}</div>
        </div>
    );
}

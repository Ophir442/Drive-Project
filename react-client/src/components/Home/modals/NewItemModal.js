import Modal from './Modal';

export default function NewItemModal({
    show,
    type,
    name,
    setName,
    onClose,
    onCreate
}) {
    const isFolder = type === 'folder';

    const footer = (
        <>
            <button className="btn btn-outline-secondary" onClick={onClose}>
                Cancel
            </button>
            <button className="btn btn-primary" onClick={onCreate}>
                Create
            </button>
        </>
    );

    return (
        <Modal
            show={show}
            onClose={onClose}
            title={isFolder ? 'New folder' : 'New file'}
            footer={footer}
        >
            <input
                type="text"
                className="form-control"
                placeholder={isFolder ? 'Untitled folder' : 'Untitled file'}
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && onCreate()}
                autoFocus
            />
        </Modal>
    );
}

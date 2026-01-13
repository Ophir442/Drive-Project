import { Icon, DriveLogo } from './Icon';

export default function Header({
    theme,
    toggleTheme,
    user,
    logout,
    searchQuery,
    setSearchQuery,
    onSearch,
    onClearSearch,
    currentView,
    onGoHome
}) {
    const dark = theme === 'dark';

    return (
        <div className="header flex center">
            <div
                className="flex center gap pointer"
                style={{ width: 220 }}
                onClick={onGoHome}
            >
                <DriveLogo size={40} />
                <span style={{ fontSize: 22, color: dark ? 'white' : 'gray' }}>Drive</span>
            </div>

            <div
                className="search-box grow mx-4 px-4"
                style={{
                    maxWidth: 720,
                    background: dark ? 'dimgray' : 'whitesmoke',
                    border: '1px solid lightgray'
                }}
            >
                <Icon name="search" size={22} color="gray" />
                <input
                    type="text" 
                    className={`form-control border-0 bg-transparent ms-3 ${dark ? 'text-white' : ''}`}
                    placeholder="Search in Drive"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={onSearch}
                />
                {(currentView === 'search' || searchQuery) && (
                    <button className="btn btn-sm p-0 ms-2" onClick={onClearSearch}>
                        <Icon name="close" size={20} color="gray" />
                    </button>
                )}
            </div>

            <div className="flex center gap" style={{ marginLeft: 70 }}>
                <button
                    onClick={toggleTheme}
                    className="btn btn-sm rounded-circle p-2"
                    style={{ width: 40, height: 40 }}
                >
                    <Icon
                        name={dark ? 'light_mode' : 'dark_mode'}
                        size={20}
                        color={dark ? 'gold' : 'gray'}
                    />
                </button>

                {user?.profilePic && (
                    <img
                        src={user.profilePic}
                        alt=""
                        className="rounded-circle"
                        style={{ width: 36, height: 36, objectFit: 'cover' }}
                    />
                )}

                <b style={{ color: dark ? 'white' : 'black' }}>{user?.displayName}</b>

                <button onClick={logout} className="btn btn-sm btn-outline-danger rounded-pill px-3">
                    Logout
                </button>
            </div>
        </div>
    );
}

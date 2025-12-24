/* 
    for part 3 of the project, we just need to notice what actions do need a logged-in user
    and wich dont. 
    later we will make it impossible to do actions like patch if you are not a logged-in user.
*/


const authorizer = (req, res, next) => {
    // we check if there is a logged-in user by checking the http header like Hemi told us
    // "x-user-id" is a costum header of the request that contains the user ID of the logged-in user
    const userId = req.headers['x-user-id']; 

    // if there isnt a user ID in the url for an action that needs a logged-in user, we return an unauthorized error
    if (!userId) {
        // if the url is for get user info, login or signup - we allow it without a user ID
        if (req.path.includes('/users') || req.path.includes('/tokens')) {
            return next();
        }
        /*
        for part 3 of the project, we will allow actions without a logged-in user
        for part 4, we will uncomment the following line to enforce authorization
        + we will check the user exists in the database
        */
        //return res.status(401).json({ error: "Unauthorized: Missing User ID" });
    }

    // save user id to request object for further use in controllers
    req.userId = userId;
    next();
};

module.exports = authorizer;
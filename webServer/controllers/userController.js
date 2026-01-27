const User = require('../models/user');

const usersController = {

    /**
     * Expects: { name, gmail, password, image } (from the REQUEST BODY)
     * Return: JSON: { message }
     */
    register: (req, res) => {
        const { name, gmail, password, image } = req.body;

        // DEBUG:
        console.log("DEBUG: Registering user with data:", { name, gmail, password, image });

        if (!name || !gmail || !password || !image) {
            // DEBUG:
            console.log("DEBUG: Missing required fields");

            return res.status(400).json({ error: "400 Bad Request" });
        }

        // Password validation: minimum 8 characters
        if (password.length < 8) {
            // DEBUG:
            console.log("DEBUG: Password too short");

            return res.status(400).json({ error: "Password must be at least 8 characters long" });
        }

        if (User.findByGmail(gmail)) {
            // DEBUG:
            console.log("DEBUG: Gmail already exists");
            
            return res.status(404).json({ error: "404 Not Found" });
        }

        User.create({ name, gmail, password, image });
        res.status(201).json({ message: "201 Created" });
    },

    /**
     * Expects: param: gmail (from the URL PARAMETERS)
     * Return: JSON: name, gmail, image
     */
    getUserInfo: (req, res) => {
        const userID = req.params.id;
        
        const user = User.findByID(userID);

        if (!user) {
            return res.status(404).json({ error: "404 Not Found" });
        }

        res.status(200).json({
            name: user.name,
            ID: userID,
            gmail: user.gmail,
            image: user.image
        });
    },

    /**
     * Expects: { gmail, password } (from the REQUEST BODY)
     * Return: JSON: { gmail }
     */
    login: (req, res) => {
        const { gmail, password } = req.body;

        // DEBUG:
        console.log("DEBUG: Logging in user with data:", { gmail, password });

        if (!gmail || !password) {
            // DEBUG:
            console.log("DEBUG: Missing gmail or password");

            return res.status(400).json({ error: "400 Bad Request" });
        }

        const user = User.findByGmail(gmail);

        if (!user || !user.verifyPassword(password)) {
            // DEBUG:
            console.log("DEBUG: Invalid gmail or password");


            return res.status(404).json({ error: "404 Not Found" });
        }

        // Return the userID as plain text (to be used as token in authorization)
        const userID = Array.from(require('../models/DataBase').users.entries()).find(([id, u]) => u.gmail === gmail)[0];
        res.status(200).send(String(userID));
    }
};

module.exports = usersController;
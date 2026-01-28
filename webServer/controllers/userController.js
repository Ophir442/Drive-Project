const User = require('../models/user');

const usersController = {
    register: async (req, res) => {
        try {
            const { name, gmail, password, image } = req.body;

            if (!name || !gmail || !password || !image) {
                return res.status(400).json({ error: "400 Bad Request" });
            }
            if (password.length < 8) {
                return res.status(400).json({ error: "Password must be at least 8 characters long" });
            }

            const existingUser = await User.findByGmail(gmail);
            if (existingUser) {
                return res.status(409).json({ error: "409 Conflict" });
            }

            await User.createUser({ name, gmail, password, image });
            res.status(201).json({ message: "201 Created" });
        } catch (error) {
            res.status(500).json({ error: "Internal Server Error" });
        }
    },

    getUserInfo: async (req, res) => {
        try {
            const userID = req.params.id;
            const user = await User.findByID(userID);

            if (!user) {
                return res.status(404).json({ error: "404 Not Found" });
            }

            res.status(200).json({
                name: user.name,
                ID: user._id,
                gmail: user.gmail,
                image: user.image
            });
        } catch (error) {
            res.status(500).json({ error: "Internal Server Error" });
        }
    },

    login: async (req, res) => {
        try {
            const { gmail, password } = req.body;
            if (!gmail || !password) {
                return res.status(400).json({ error: "400 Bad Request" });
            }

            const user = await User.findByGmail(gmail);

            if (!user || !user.verifyPassword(password)) {
                return res.status(404).json({ error: "404 Not Found" });
            }

            res.status(200).send(String(user._id));
        } catch (error) {
            res.status(500).json({ error: "Internal Server Error" });
        }
    }
};

module.exports = usersController;
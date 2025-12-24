const User = require('../models/User');

const usersController = {

    /**
     * Expects: { name, id, password, image } (from the REQUEST BODY)
     * Return: JSON: { id, message }
     */
    register: (req, res) => {
        const { name, id, password, image } = req.body;

        if (!name || !id || !password) {
            return res.status(400).json({ error: "400 Bad Request" });
        }

        if (User.findById(id)) {
            return res.status(404).json({ error: "404 Not Found" });
        }

        User.create({ name, id, password, image });

        res.status(201).json({ id: id, message: "201 Created" });
    },

    /**
     * Expects: param: id (from the URL PARAMETERS)
     * Return: JSON: name, id, image
     */
    getUserInfo: (req, res) => {
        const userId = req.params.id;
        
        const user = User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: "404 Not Found" });
        }

        res.status(200).json({
            name: user.name,
            id: user.uid,
            image: user.image
        });
    },

    /**
     * Expects: { id, password } (from the REQUEST BODY)
     * Return: JSON: { token }
     */
    login: (req, res) => {
        const { id, password } = req.body;

        if (!id || !password) {
            return res.status(400).json({ error: "400 Bad Request" });
        }

        const user = User.findById(id);

        if (!user || !user.verifyPassword(password)) {
            return res.status(404).json({ error: "404 Not Found" });
        }

        res.status(200).json({ token: user.uid });
    }
};

module.exports = usersController;
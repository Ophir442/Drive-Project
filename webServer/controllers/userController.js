const User = require('../models/User');

const usersController = {

    /**
     * Expects: { name, gmail, password, image } (from the REQUEST BODY)
     * Return: JSON: { message }
     */
    register: (req, res) => {
        const { name, gmail, password, image } = req.body;

        if (!name || !gmail || !password) {
            return res.status(400).json({ error: "400 Bad Request" });
        }

        if (User.findByGmail(gmail)) {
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
        const userGmail = req.params.gmail;
        
        const user = User.findByGmail(userGmail);

        if (!user) {
            return res.status(404).json({ error: "404 Not Found" });
        }

        res.status(200).json({
            name: user.name,
            gmail: user.gmail,
            image: user.image
        });
    },

    /**
     * Expects: { gmail, password } (from the REQUEST BODY)
     * Return: JSON: { token }
     */
    login: (req, res) => {
        const { gmail, password } = req.body;

        if (!gmail || !password) {
            return res.status(400).json({ error: "400 Bad Request" });
        }

        const user = User.findBygmail(gmail);

        if (!user || !user.verifyPassword(password)) {
            return res.status(404).json({ error: "404 Not Found" });
        }

        res.status(200).json({ token: user.gmail });
    }
};

module.exports = usersController;
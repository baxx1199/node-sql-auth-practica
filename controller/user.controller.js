import { validateUser, validateUserPartial } from '../scheme/user.scheme.js'
import jwt from 'jsonwebtoken'
import { SECRET_KEY } from '../config.js'

import 'dotenv/config'

export class UserController {
    constructor({ userModel }) {
        this.userModel = userModel
    }

    home = async (req, res) => {
        const { user } = req.session
        res.render('index', user)
    }

    login = async (req, res) => {
        const { email, password } = req.body

        let user = null
        let token = null

        try {
            user = await this.userModel.login({ email, password })
            token = await jwt.sign({
                id: user.id,
                email: user.email,
                name: user.name,
                username: user.username
            }, SECRET_KEY,
                {
                    expiresIn: '1h'
                })

        } catch (e) {
            return res.status(404).send(`<p>Error al obtener el usuario ${e}</p>`)
        }

        if (!user) return res.status(400).send('user not found')

        return res.cookie('access_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 1000 * 60 * 60
        }).send({ user, token })
    }

    logout = async (req, res) => {
        res
            .clearCookie('access_token')
            .render('index')
    }

    register = async (req, res) => {
        console.log(" este es el cuerpo_: " + req.body)
        const result = validateUser(req.body)

        if (result.error) return res.status(422).json({ error: JSON.parse(result.error.message) })

        try {
            this.userModel.register({ input: result.data })
        } catch (e) {
            console.error(e)
            res.status(401).send('No se pudo registrar el usuario')
        }

        res.status(201).send('Registrado')
    }

    protected = async (req, res) => {
        const { user } = req.session
        if (!user) return res.status(403).send('Access not authorized')
        res.render('protected', user)

    }
}
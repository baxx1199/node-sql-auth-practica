import { getConnection } from '../utils/db.js'
import { SALT_ROUNDS } from '../config.js'
import bcrypt from 'bcrypt'


export class UserModel {
    static async login({ email, password }) {
        const connection = await getConnection()

        console.log(email)
        console.log(password)

        const [users] = await connection.query(`SELECT BIN_TO_UUID(id) id, email, name, username, password 
            FROM user 
            WHERE email = (?);`, [email])

        if (users.length === 0) return null

        const user = users[0]

        const isValid = await bcrypt.compare(password, user.password)

        if (!isValid) return null

        delete user.password

        //const { password: _, ...publicUser } = user

        return user
    }

    static async register({ input }) {
        const connection = await getConnection()

        const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS)

        console.log(hashedPassword)

        const {
            email, name, username
        } = input

        const [users] = await connection.query(`SELECT 
            name, 
            username 
            FROM user WHERE username = ?`
            , [username])

        if (users.length > 0) throw new Error('Ya existe un usuario con este nombre de usuario')

        const [uuidResult] = await connection.query('SELECT UUID() uuid;')

        const [{ uuid }] = uuidResult

        try {
            await connection.query(`
                    INSERT INTO user (id, email, name, username, password ) 
                    VALUES (UUID_TO_BIN("${uuid}"), ?,?,?,?);
                `, [email, name, username, hashedPassword])
        } catch (error) {
            throw new Error('Error: ' + error)

        }
    }

    static logout() { }

    static protected() { }

}
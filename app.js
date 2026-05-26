import express, { json } from 'express'
import { middlewareCors } from './middleware/cors.js'
import { PORT, SECRET_KEY } from './config.js'
import { createUserRouter } from './routes/user.routes.js'
import jwt from 'jsonwebtoken'

import 'dotenv/config'

import path from 'path'
import { fileURLToPath } from 'url'
import cookieParser from 'cookie-parser'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const createApp = ({ userModel }) => {
  const app = express()

  app.set('view engine', 'ejs')
  app.use(express.json())
  app.use(cookieParser())
  app.use(middlewareCors())

  app.use((req, res, next) => {
    const token = req.cookies.access_token
    req.session = { user: null }
    try {
      const data = jwt.verify(token, SECRET_KEY)
      req.session.user = data
    } catch { }
    next()
  })

  app.use('/', createUserRouter({ userModel }))

  app.use((req, res) => {
    try {
      res.sendFile(path.join(__dirname, '404.html'))
    } catch (e) {
      res.render('505', { name: 'baxx' })
    }
  })

  app.listen(PORT, () => {
    console.log(`Server running on port: http://localhost:${PORT}`);
  })
}

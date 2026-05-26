import { Router } from 'express'

import { UserController } from '../controller/user.controller.js'

export const createUserRouter = ({ userModel }) => {
    const userRouter = Router()

    const userController = new UserController({ userModel })

    userRouter.get('/', userController.home)

    userRouter.post('/login', userController.login)

    userRouter.post('/register', userController.register)

    userRouter.post('/logout', userController.logout)

    userRouter.get('/protected', userController.protected)

    return userRouter
}
